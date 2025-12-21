import { useDispatch, useSelector } from 'react-redux';
import agent from '../AgentLogic/agentLogic';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { toast } from 'react-hot-toast';

async function validateGeminiKey(apiKey) {
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
        
        await model.countTokens("Ping")
        
        return { isValid: true, message: "API Key válida y activa. ✅" };
    } catch (error) {
        const status = error.status || error.response?.status;
        
        if (status === 401 || status === 403) {
            return { isValid: false, message: "API Key inválida o sin permisos. ❌" };
        }
        
        return { isValid: false, message: `Error de conexión: ${error.message}` };
    }
}

export const useAgent = () => {
    const dispatch = useDispatch();
    
    const messages = useSelector((/** @type {any} */ state) => state.chat.messages);
    const keyId = useSelector((/** @type {any} */ state) => state.chat.devicesMonitoring);
    const isTyping = useSelector((/** @type {any} */ state) => state.chat.typing);
    const apiKeyEmbedder = useSelector((/** @type {any} */ state) => state.systemSettings.apikeyEmbedder);
    /**
     * @param {string} input
     */
    const runAgent = async (input) => {
        if (!apiKeyEmbedder) {
            console.error("❌ useAgent: La API Key del Embedder no está configurada.");
            toast.error("La API Key del Embedder no está configurada.");
            return;
        };
        const validation = await validateGeminiKey(apiKeyEmbedder);
        if (!validation.isValid) {
            console.error(`❌ useAgent: La API Key del Embedder no es válida. ${validation.message}`);
            toast.error(`La API Key del Embedder no es válida. ${validation.message}`);
            return;
        }

        if (!keyId) {
            console.error("❌ useAgent: No hay un dispositivo seleccionado (keyId is null).");
            toast.error("No hay un dispositivo seleccionado.");
            return;
        }

        console.log(`🤖 Ejecutando Agente para dispositivo: ${keyId}`);
        
        try {
            await agent(input, messages, keyId, dispatch);
        } catch (error) {
            toast.error("Error crítico en la ejecución del agente. Revisa la consola para más detalles.");
            console.error("❌ Error crítico en la ejecución del agente:", error);
        }
    };

    return { 
        runAgent,
        isTyping,
        hasDeviceSelected: !!keyId 
    };
};
