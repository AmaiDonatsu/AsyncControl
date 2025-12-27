import { useDispatch, useSelector } from "react-redux";
import { validateGeminiKey } from "../../utils/verify";
import { simpleRequests } from "../../api/aiRequest";
import { toast } from 'react-hot-toast';
import { getActualFrame, requestAndWaitForUI, getActualUI } from "../../messages/sendMessageAndGetResponseProcess";
import { addChat } from "../../redux/chatSlicer";
import { toolToDo, toolInProgress, finishTool, putInTriggerWorking } from "../../redux/toolsSlicer";
import { requestInference } from "../../api/apiCallAsyncModels";
import agent from "../../AgentLogic/agentLogic";
import { store } from "../../redux/store";


export const useTrigger = () => {   
    const dispatch = useDispatch();
    const apiKeyEmbedder = useSelector((/** @type {any} */ state) => state.systemSettings.apikeyEmbedder);

    const keyId = useSelector((/** @type {any} */ state) => state.chat.devicesMonitoring);
     
    /**
     * @param {string} input
     */
    const runTrigger = async (toolPayload, input) => {
        if (!apiKeyEmbedder) {
            console.error("❌ useTrigger: La API Key del Embedder no está configurada.");
            return;
        };
        const validation = await validateGeminiKey(apiKeyEmbedder);
        if (!validation.isValid) {
            console.error(`❌ useTrigger: La API Key del Embedder no es válida. ${validation.message}`);
            toast.error(`La API Key del Embedder no es válida. ${validation.message}`);
            return;
        };
        if (!keyId) {
            console.error("❌ useTrigger: No hay un dispositivo seleccionado (keyId is null).");
            toast.error("No hay un dispositivo seleccionado.");
            return;
        };

        const triggerId = `trigger-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        dispatch(addChat({
            structure: {
                tool: 'trigger',
                id: triggerId,
                keyId: keyId
            },
            flag: 'tools'
        }));

        dispatch(toolToDo({
            tool: 'trigger',
            keyId: keyId,
            id: triggerId
        }));

        try {

            const promptFormatMatchModel = `Actúa como un configurador de triggers visuales. Analiza la solicitud del usuario y genera un objeto JSON con dos propiedades:
            1. "triggers": Una lista (array) de descripciones visuales breves y precisas (3-8 palabras). Estas frases serán usadas por un modelo de visión (CLIP/SigLIP) para detectar objetos o estados en la pantalla. Incluye sinónimos visuales relevantes.
            2. "instruction": La acción o comando que se debe ejecutar cuando se detecte alguno de los triggers.

            Formato de respuesta: ÚNICAMENTE el objeto JSON válido. Sin markdown, sin explicaciones extra.

            Ejemplo:
            Input: "Si aparece una ventana de error o falla la conexión, reinicia el proceso."
            Output: {
                "instruction": "reinicia el proceso",
                "triggers": ["ventana emergente de error", "mensaje de fallo de conexión", "icono de alerta rojo", "texto de error en pantalla"]
            }

            Instrucción del usuario: "${input}"`;

            const keywordsResponse = await simpleRequests(promptFormatMatchModel);
            let keywords = [];
            let instruction = "";
            try {
                const cleanJson = keywordsResponse.output_text.replace(/```json|```/g, "").trim();
                const parsed = JSON.parse(cleanJson);
                keywords = parsed.triggers;
                instruction = parsed.instruction;
                console.log("useTrigger: Keywords generadas:", keywords);
                console.log("useTrigger: Instrucción generada:", instruction);

            } catch (e) {
                console.error("❌ useTrigger: Error al parsear las keywords del trigger:", e);
                toast.error("Error al procesar la instrucción del trigger.");
                return;
            }

            const actualFrame = await getActualFrame(keyId);
            const signedImageUrl = actualFrame?.signedUrl;
            
            console.log("useTrigger: Frame actual obtenido:", signedImageUrl);

            await requestAndWaitForUI(keyId, dispatch);
            const actualUI = await getActualUI(keyId);
            
            console.log("useTrigger: UI actual obtenida:", actualUI);

            const promptForDescription = "crea una breve descripción de la UI que vez, hazlo en 10 palabras o menos.";
            
            const inputForAI = {
                role: "user",
                content: [
                    { 
                        type: "input_text", 
                        text: `${promptForDescription}\n\nContexto de la UI (Jerarquía): ${JSON.stringify(actualUI)}` 
                    },
                    { 
                        type: "input_image", 
                        image_url: signedImageUrl 
                    }
                ]
            };

            const descriptionResponse = await simpleRequests(inputForAI);
            const description = descriptionResponse.output_text;
            
            console.log("useTrigger: Descripción obtenida:", description);
            console.log("✅ useTrigger: Trigger ejecutado con éxito.");

            // Iniciar el loop de monitoreo (sin await para no bloquear)
            toolLoop({
                keyId,
                id: triggerId,
                toolId: triggerId,
                triggers: keywords,
                descriptionCurrentInfo: description,
                instruction
            }, dispatch);

            return {
                keywords,
                signedImageUrl,
                actualUI,
                description
            };
        } catch (error) {
            console.error("❌ useTrigger: Error al ejecutar el trigger:", error);
            toast.error("Error al ejecutar el trigger.");
        }
    };

    return { runTrigger };
};

const toolLoop = async (inputsProcessed, dispatch) => {
    const {keyId, id, toolId, triggers, descriptionCurrentInfo, instruction } = inputsProcessed;
    
    const inputArray = [...triggers, descriptionCurrentInfo];
    let currentEnviroment = [descriptionCurrentInfo];

    dispatch({type: 'tools/addTriggerWorking', payload: {keyId, id, toolId, triggers, currentEnviroment }});

    const addRandomlyToCurrentEnviroment = async () => {
        const randomNum = Math.floor(Math.random() * 100);

        if (randomNum % 8 === 0) {
            console.log("useTrigger: Random environment update triggered.");
            try {
                const actualFrame = await getActualFrame(keyId);
                const signedImageUrl = actualFrame?.signedUrl;

                await requestAndWaitForUI(keyId, dispatch);
                const actualUI = await getActualUI(keyId);

                const promptForDescription = "Actualización: describe brevemente la UI actual en 10 palabras o menos.";
                
                const inputForAI = {
                    role: "user",
                    content: [
                        { 
                            type: "input_text", 
                            text: `${promptForDescription}\n\nContexto de la UI (Jerarquía): ${JSON.stringify(actualUI)}` 
                        },
                        { 
                            type: "input_image", 
                            image_url: signedImageUrl 
                        }
                    ]
                };

                const descriptionResponse = await simpleRequests(inputForAI);
                const newDescription = descriptionResponse.output_text;
                
                currentEnviroment = [...currentEnviroment, newDescription];

                dispatch(putInTriggerWorking({
                    keyId, 
                    id, 
                    triggers, 
                    currentEnviroment
                }));
                
                console.log("useTrigger: Environment updated with:", newDescription);

            } catch (error) {
                console.error("useTrigger: Error updating environment:", error);
            }
        }
    };

    //loop
    const LOOP_INTERVAL = 3000; // 3 segundos entre cada iteración
    const MAX_ITERATIONS = 1000; // Máximo de iteraciones para evitar loops infinitos
    let iteration = 0;
    let isRunning = true;

    while (isRunning && iteration < MAX_ITERATIONS) {
        iteration++;
        console.log(`🔄 Trigger Loop - Iteración ${iteration}`);

        try {
            // Verificar si el tool sigue activo
            const state = store.getState();
            const currentToolWorking = state.tools.toolWorking.find(t => t.id === toolId);
            if (!currentToolWorking || currentToolWorking.toolState === 'done') {
                console.log("⏹️ Trigger detenido - Tool marcado como 'done' o no encontrado.");
                isRunning = false;
                break;
            }

            // Obtener currentEnviroment actualizado del estado
            const triggerWorkingState = state.tools.triggerWorking.find(tw => tw.id === id && tw.keyId === keyId);
            if (triggerWorkingState) {
                currentEnviroment = triggerWorkingState.currentEnviroment || currentEnviroment;
            }

            // Combinar triggers con currentEnviroment
            const allDescriptions = [...triggers, ...currentEnviroment];
            console.log("📋 Descripciones para inferencia:", allDescriptions);

            // Obtener la UI/Frame actual
            const actualFrame = await getActualFrame(keyId);
            if (!actualFrame || !actualFrame.blob) {
                console.warn("⚠️ No se pudo obtener el frame actual, reintentando...");
                await new Promise(resolve => setTimeout(resolve, LOOP_INTERVAL));
                continue;
            }

            const imageBlob = actualFrame.blob;

            // Llamar a requestInference con la imagen y allDescriptions
            const inferenceResponse = await requestInference(imageBlob, allDescriptions);
            console.log("🔍 Respuesta de inferencia:", inferenceResponse);

            // Enviar respuesta a matchFound
            const matchResult = matchFound(inferenceResponse?.results || inferenceResponse, triggers);
            
            if (matchResult) {
                console.log(`✅ Match encontrado: "${matchResult}"`);
                
                // Cambiar estado a in-progress mientras se ejecuta la instrucción
                dispatch(toolInProgress({ tool: 'trigger', keyId, id: toolId }));

                // Ejecutar la instrucción con el agente
                const messages = state.chat.messages;
                try {
                    await agent(instruction, messages, keyId, dispatch);
                    console.log("🤖 Instrucción ejecutada por el agente.");
                } catch (agentError) {
                    console.error("❌ Error ejecutando el agente:", agentError);
                }

                // Marcar como completado y detener el loop
                dispatch(finishTool({ tool: 'trigger', keyId, id: toolId }));
                isRunning = false;
                break;
            }

            // Llamar a addRandomlyToCurrentEnviroment para posible actualización del entorno
            await addRandomlyToCurrentEnviroment();

            // Esperar antes de la siguiente iteración
            await new Promise(resolve => setTimeout(resolve, LOOP_INTERVAL));

        } catch (loopError) {
            console.error("❌ Error en el loop del trigger:", loopError);
            await new Promise(resolve => setTimeout(resolve, LOOP_INTERVAL));
        }
    }

    if (iteration >= MAX_ITERATIONS) {
        console.warn("⚠️ Trigger alcanzó el máximo de iteraciones.");
        dispatch(finishTool({ tool: 'trigger', keyId, id: toolId }));
    }

    console.log("🏁 Loop del trigger finalizado.");
    // loop end
};

const matchFound = (inferences, triggers) => {
    if (!Array.isArray(inferences) || inferences.length === 0) {
        return null;
    }
    
    const sortedInferences = [...inferences].sort((a, b) => b.score - a.score);
    const highestScore = sortedInferences[0];
    const threshold = 0.75;

    console.log(`📊 Score más alto: ${highestScore.score} para "${highestScore.text}"`);

    if (highestScore.score >= threshold && triggers.includes(highestScore.text)) {
        return highestScore.text;
    }

    return null;
};
