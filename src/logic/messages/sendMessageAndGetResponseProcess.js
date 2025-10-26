import { formatMessages, messageToGlobalTextStructure } from "./formatMessages";
import { getResponse } from "../api/aiRequest";
import { store } from "../redux/store";
import { postImageFrame } from "../api/apiAsyncServer";

const onSendMessage = async (usrMsg, messages, dispatch) => {
    console.log("Sending message on send:", JSON.stringify(usrMsg));
    console.log("Current messages:", JSON.stringify(messages));
    const userMessage = {
        role: "user",
        content: usrMsg
    };
    let history = [...formatMessages(messages), userMessage];
    dispatch({ type: "chat/setMessages", payload: history.map((message) => 
        messageToGlobalTextStructure(message, message.role === "assistant" ? "botResponse" : "userMessage"))
     });
     
    dispatch({ type: "chat/setTyping", payload: true });

    try {
        const aiResponse = await getResponse(history);
        const aiContent = aiResponse.output_text;
        const botMsg = {
            role: "assistant",
            content: aiContent
        };
        history = [...history, botMsg];
        const messagesWithStructure = history.map((message) => {
            const flag = message.role === "assistant" ? "botResponse" : "userMessage";
            return messageToGlobalTextStructure(message, flag);
        });

        dispatch({ type: "chat/setMessages", payload: messagesWithStructure });
        dispatch({ type: "chat/setTyping", payload: false });

    } catch (error) {
        dispatch({ type: "chat/setTyping", payload: false });
        console.log("history at error time:", JSON.stringify(history));
        console.error("Error al obtener la respuesta:", error);
    }
};

/**
 * Sube una imagen (blob) al backend usando postImageFrame
 * 
 * @param {Blob} imageBlob - El blob de la imagen a subir
 * @returns {Promise<Object>} Respuesta del backend con la información de la imagen subida
 * @throws {Error} Si hay un error al subir la imagen
 */
const uploadImage = async (imageBlob) => {
    try {
        console.log("Subiendo imagen al backend...");
        const response = await postImageFrame(imageBlob);
        console.log("Imagen subida exitosamente:", response);
        return response;
    } catch (error) {
        console.error("Error al subir la imagen:", error);
        throw error;
    }
};

/**
 * Obtiene el frame actual (último frame recibido) para un dispositivo específico
 * y lo sube al backend
 * 
 * @param {string} keyId - ID del dispositivo/key
 * @returns {Promise<Object|null>} Respuesta del backend con la información de la imagen subida o null si no existe frame
 */
const getActualFrame = async (keyId) => {
    const state = store.getState();
    const frame = state.connections.frames?.[keyId];
    const frameStatus = state.connections.frameStatus?.[keyId];
    
    if (!frame) {
        console.warn(`No hay frame disponible para keyId: ${keyId}`);
        return null;
    }
    
    console.log(`Frame actual para ${keyId}:`, frame);
    
    try {
        // Subir la imagen al backend y obtener la respuesta
        const backendResponse = await uploadImage(frame.blob);
        
        // Retornar la respuesta del backend junto con información adicional del frame
        return {
            ...backendResponse,
            localFrameUrl: frame,
            size: frameStatus?.size || 0,
            timestamp: frameStatus?.lastUpdate || Date.now(),
            formattedTime: frameStatus?.lastUpdate 
                ? new Date(frameStatus.lastUpdate).toLocaleTimeString() 
                : 'N/A',
            sizeInKB: frameStatus?.size ? (frameStatus.size / 1024).toFixed(2) : '0'
        };
    } catch (error) {
        console.error("Error al procesar el frame:", error);
        throw error;
    }
};

export default onSendMessage;
export { getActualFrame };