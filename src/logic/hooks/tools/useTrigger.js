import { useDispatch, useSelector } from "react-redux";
import { validateGeminiKey } from "../../utils/verify";
import { simpleRequests } from "../../api/aiRequest";
import { toast } from 'react-hot-toast';
import { getActualFrame, requestAndWaitForUI, getActualUI } from "../../messages/sendMessageAndGetResponseProcess";
import { addChat } from "../../redux/chatSlicer";
import { toolToDo } from "../../redux/toolsSlicer";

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
            // Lógica del trigger aquí

            const promptFormatMatchModel = `Convierte la siguiente instrucción del usuario en una lista de elementos visuales, objetos o estados específicos que se deben buscar en la pantalla para activar un trigger.
            Responde ÚNICAMENTE con un array de strings en formato JSON (ejemplo: ["elemento1", "elemento2"]). 
            No incluyas bloques de código markdown, ni la palabra 'json', ni explicaciones adicionales. Solo el array.

            Instrucción del usuario: "${input}"`;

            const keywordsResponse = await simpleRequests(promptFormatMatchModel);
            let keywords = [];
            try {
                // Limpiamos posibles etiquetas de markdown por si el modelo las incluye
                const cleanJson = keywordsResponse.output_text.replace(/```json|```/g, "").trim();
                keywords = JSON.parse(cleanJson);
                console.log("useTrigger: Keywords generadas:", keywords);
            } catch (e) {
                console.error("❌ useTrigger: Error al parsear las keywords del trigger:", e);
                toast.error("Error al procesar la instrucción del trigger.");
                return;
            }

            const actualFrame = await getActualFrame(keyId);
            const signedImageUrl = actualFrame?.signedUrl;
            
            console.log("useTrigger: Frame actual obtenido:", signedImageUrl);

            // obtener la ui actual del dispositivo
            await requestAndWaitForUI(keyId, dispatch);
            const actualUI = await getActualUI(keyId);
            
            console.log("useTrigger: UI actual obtenida:", actualUI);

            const promptForDescription = "crea una breve descripción de la UI que vez, hazlo en 10 palabras o menos.";
            // se llama al modelo de chat para obtener una breve descripción del estado actual del dispositivo
            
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

