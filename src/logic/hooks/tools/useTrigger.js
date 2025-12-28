import { useDispatch, useSelector } from "react-redux";
import { validateGeminiKey } from "../../utils/verify";
import { simpleRequests } from "../../api/aiRequest";
import { toast } from 'react-hot-toast';
import { getActualFrame, requestAndWaitForUI, getActualUI } from "../../messages/sendMessageAndGetResponseProcess";
import { addChat } from "../../redux/chatSlicer";
import { toolToDo, toolInProgress, finishTool, putInTriggerWorking } from "../../redux/toolsSlicer";
import { requestInference, requestTextReRanking } from "../../api/apiCallAsyncModels";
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

        const toastId = toast.loading("Configurando trigger...");

        try {

            const promptFormatMatchModel = `Acts as a visual trigger configurator. It analyzes the user request and generates a JSON object with three properties:
            1. "Triggers": An array of brief, precise visual descriptions (3-8 words). These phrases will be used by a vision model (CLIP/SigLIP) to detect objects or states on the screen. Include relevant visual synonyms.
            2. "Instruction": The action or command to be executed when one of the triggers is detected.
            3. "Question": A clear and concise question based on what the trigger expects to see on the screen.

            Response format: ONLY the valid JSON object. No markdown, no extra explanations.

            Example:
            Input: "Si aparece una ventana de error o falla la conexión, reinicia el proceso."
            Output: {
                "instruction": "reload the process or restart the application to recover from the error.",
                "triggers": ["error popup window", "connection failure message", "red alert icon", "error text on screen"],
                "question": "is there any element on the screen indicating an error or connection failure?"
            }

            User instruction: "${input}"`;

            const keywordsResponse = await simpleRequests(promptFormatMatchModel);
            let keywords = [];
            let instruction = "";
            let question = "";
            try {
                const cleanJson = keywordsResponse.output_text.replace(/```json|```/g, "").trim();
                const parsed = JSON.parse(cleanJson);
                keywords = parsed.triggers;
                instruction = parsed.instruction;
                question = parsed.question;
                console.log("useTrigger: Keywords generadas:", keywords);
                console.log("useTrigger: Instrucción generada:", instruction);

            } catch (e) {
                console.error("❌ useTrigger: Error al parsear las keywords del trigger:", e);
                toast.error("Error al procesar la instrucción del trigger.", { id: toastId });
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

            toast.success("Trigger activado y monitoreando...", { id: toastId });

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
            toast.error("Error al ejecutar el trigger.", { id: toastId });
        }
    };

    return { runTrigger };
};

const toolLoop = async (inputsProcessed, dispatch) => {
    const {keyId, id, toolId, triggers, descriptionCurrentInfo, instruction, question } = inputsProcessed;
    
    const inputArray = [...triggers, descriptionCurrentInfo];
    let currentEnviroment = [descriptionCurrentInfo];
    let reRank = false;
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

                if (question) {
                    const reRankingResponse = await requestTextReRanking(question, currentEnviroment);
                    
                    if (reRankingResponse && Array.isArray(reRankingResponse.results)) {
                        const sortedResults = reRankingResponse.results.sort((a, b) => b.score - a.score);
                        
                        if (sortedResults.length > 0) {
                            const topResult = sortedResults[0];
                            console.log(`📊 MsMarco Top Score: ${topResult.score}`);
                            
                            if (topResult.score > 1) {
                                reRank = true;
                            }
                        }
                    }
                }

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

            const inferenceResponse = await requestInference(imageBlob, allDescriptions);
            console.log("🔍 Respuesta de inferencia:", inferenceResponse);

            // Enviar respuesta a matchFound
            const matchResult = matchFound(inferenceResponse?.results || inferenceResponse, triggers);
            
            if (matchResult) {
                console.log(`✅ Match encontrado: "${matchResult}"`);
                
                toast.success(`Trigger detectado: ${matchResult}`, { duration: 5000 });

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

                dispatch(finishTool({ tool: 'trigger', keyId, id: toolId }));
                isRunning = false;
                break;
            }

            await addRandomlyToCurrentEnviroment();

            if (reRank) {
                console.log("✅ Re-ranking positivo. Ejecutando agente...");
                toast.success("Contexto validado por MsMarco", { duration: 4000 });

                dispatch(toolInProgress({ tool: 'trigger', keyId, id: toolId }));

                const messages = state.chat.messages;
                try {
                    await agent(instruction, messages, keyId, dispatch);
                    console.log("🤖 Instrucción ejecutada por el agente (Re-rank).");
                } catch (agentError) {
                    console.error("❌ Error ejecutando el agente:", agentError);
                }

                dispatch(finishTool({ tool: 'trigger', keyId, id: toolId }));
                isRunning = false;
                break;
            }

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
    const threshold = 0.40;

    console.log(`📊 Score más alto: ${highestScore.score} para "${highestScore.text}"`);

    if (highestScore.score >= threshold && triggers.includes(highestScore.text)) {
        return highestScore.text;
    }

    return null;
};
