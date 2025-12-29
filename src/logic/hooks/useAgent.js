import { useDispatch, useSelector } from 'react-redux';
// DEPRECATED: agentLogic ya no se usa, la lógica se movió al servidor
// import agent from '../AgentLogic/agentLogic';
import wsManager from '../api/webSocketManager';
import { toast } from 'react-hot-toast';

export const useAgent = () => {
    const dispatch = useDispatch();

    const keyId = useSelector((/** @type {any} */ state) => state.chat.devicesMonitoring);
    const isTyping = useSelector((/** @type {any} */ state) => state.chat.typing);

    /**
     * Envía el mensaje del usuario al servidor para ser procesado por el agente
     * @param {string} input - Mensaje del usuario
     */
    const runAgent = async (input) => {
        if (!keyId) {
            console.error("❌ useAgent: No hay un dispositivo seleccionado (keyId is null).");
            toast.error("No hay un dispositivo seleccionado.");
            return;
        }

        console.log(`📤 Enviando mensaje al servidor para dispositivo: ${keyId}`);

        // Agregar mensaje del usuario al chat
        dispatch({
            type: 'chat/addChat',
            payload: {
                structure: {
                    role: 'user',
                    content: input
                },
                flag: 'userMessage'
            }
        });

        // Enviar mensaje al servidor vía WebSocket
        wsManager.sendAgentMessage(keyId, input, dispatch);
    };

    return {
        runAgent,
        isTyping,
        hasDeviceSelected: !!keyId
    };
};
