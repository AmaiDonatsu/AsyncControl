import { useDispatch, useSelector } from 'react-redux';
import agent from '../AgentLogic/agentLogic';

export const useAgent = () => {
    const dispatch = useDispatch();
    
    const messages = useSelector((/** @type {any} */ state) => state.chat.messages);
    const keyId = useSelector((/** @type {any} */ state) => state.chat.devicesMonitoring);
    const isTyping = useSelector((/** @type {any} */ state) => state.chat.typing);

    /**
     * @param {string} input
     */
    const runAgent = async (input) => {
        if (!keyId) {
            console.error("❌ useAgent: No hay un dispositivo seleccionado (keyId is null).");
            return;
        }

        console.log(`🤖 Ejecutando Agente para dispositivo: ${keyId}`);
        
        try {
            await agent(input, messages, keyId, dispatch);
        } catch (error) {
            console.error("❌ Error crítico en la ejecución del agente:", error);
        }
    };

    return { 
        runAgent,
        isTyping,
        hasDeviceSelected: !!keyId 
    };
};
