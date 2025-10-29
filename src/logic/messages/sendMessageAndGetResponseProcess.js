import { formatMessages, messageToGlobalTextStructure } from "./formatMessages";
import { getResponse } from "../api/aiRequest";
import { store } from "../redux/store";
import { postImageFrame, getFrameSignedUrl } from "../api/apiAsyncServer";
import { createIaMessage } from "./formatContext";

const onSendMessage = async (usrMsg, messages, keyId, dispatch) => {
    console.log("Sending message on send:", JSON.stringify(usrMsg));
    console.log("Current messages:", JSON.stringify(messages));
    
    const actualFrame = await getActualFrame(keyId);
    const signedImageUrl = actualFrame?.signedUrl;
    console.log("Signed image URL:", signedImageUrl);
    
    // Crear mensaje para OpenAI (puede tener array con imagen)
    const userMessage = createIaMessage(usrMsg, signedImageUrl);

    // Construir historial completo para OpenAI (mantiene formato con imágenes)
    let history = [...formatMessages(messages), userMessage];
    
    // Convertir a formato GlobeText SOLO para mostrar (extrae texto de arrays)
    dispatch({ type: "chat/setMessages", payload: history.map((message) => 
        messageToGlobalTextStructure(message, message.role === "assistant" ? "botResponse" : "userMessage"))
    });
     
    dispatch({ type: "chat/setTyping", payload: true });

    try {
        // Enviar historial completo a OpenAI (con imágenes en formato array)
        const aiResponse = await getResponse(history);
        const aiContent = aiResponse.output_text;
        const botMsg = {
            role: "assistant",
            content: aiContent
        };
        
        // Agregar respuesta al historial completo (para OpenAI)
        history = [...history, botMsg];
        
        // Convertir todo el historial a formato GlobeText (solo texto, sin arrays)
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

const extractFilenameFromResponse = (response) => {
    const filename = response?.filename;
    if (filename && typeof filename === 'string') {
        return filename;
    } else {
        console.warn("Filename no encontrado o inválido en la respuesta del backend:", response);
        return "filename.jpg";
    }
}

/**
 * upload blob image to backend
 * @param {Blob} imageBlob
 * @returns {Promise<Object>}
 * @throws {Error}
 */
const uploadImage = async (imageBlob) => {
    try {
        console.log("Subiendo imagen al backend...");
        if (!imageBlob) {
            throw new Error("El blob de la imagen es nulo o indefinido");
        }
        if(!(imageBlob instanceof Blob)) {
            throw new Error("El parámetro proporcionado no es un Blob válido");
        }
        const response = await postImageFrame(imageBlob);
        console.log("Imagen subida exitosamente:", response);
        return response;
    } catch (error) {
        console.error("Error al subir la imagen:", error);
        throw error;
    }
};

/**
 * getActualFrame
 * @param {string} keyId - id key
 * @returns {Promise<Object|null>} backend response with uploaded image - includes signed URL for OpenAI access
 */
const getActualFrame = async (keyId) => {
    const state = store.getState();
    const frame = state.connections.frames?.[keyId];
    const frameStatus = state.connections.frameStatus?.[keyId];
    
    if (!frame) {
        console.warn(`No hay frame disponible para keyId: ${keyId}`);
        return null;
    }

    if (!frame.blob) {
        console.warn(`El frame para keyId: ${keyId} no contiene un blob válido`);
        console.log('Estructura del frame:', frame);
        return null;
    }
    
    console.log(`Frame actual para ${keyId}:`, frame);
    
    try {
        const backendResponse = await uploadImage(frame.blob);
        const filename = backendResponse.filename;
        
        const signedUrl = await getFrameSignedUrl(filename);
        
        console.log(`URL firmada generada para ${filename}:`, signedUrl);
        
        return {
            ...backendResponse,
            signedUrl,
            localFrameUrl: frame.url,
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