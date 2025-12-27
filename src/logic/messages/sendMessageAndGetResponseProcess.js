import { formatMessages, messageToGlobalTextStructure } from "./formatMessages";
import { getResponse, getResponseGemini } from "../api/aiRequest";
import { store } from "../redux/store";
import { postImageFrame, getFrameSignedUrl } from "../api/apiAsyncServer";
import { createIaMessage } from "./formatContext";
import wsManager from "../api/webSocketManager";

const onSendMessage = async (history, keyId, dispatch) => {
    
    console.log("Current messages:", JSON.stringify(history));
    
    dispatch({ type: "chat/setTyping", payload: true });

    const state = store.getState();
    const modelEmbedder = state.systemSettings?.modelEmbedder;
    const isGemini = modelEmbedder === 'google';
    const responseFn = isGemini ? getResponseGemini : getResponse;

    try {
        // Clean history of internal properties like full_process or flag before sending to AI
        const cleanHistory = history.map(({ role, content }) => ({ role, content }));
        const aiResponse = await responseFn(cleanHistory);
        const aiContent = aiResponse.output_text;
        const botMsg = {
            role: "assistant",
            content: aiContent
        };
        
        history = [...history, botMsg];
        
        const messagesWithStructure = history.map((message) => {
            const flag = message.flag || (message.role === "assistant" ? "botResponse" : "userMessage");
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
            blob: frame.blob,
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

/**
 * requestAndWaitForUI - Solicita UI del dispositivo y espera a que se guarde en el estado
 * @param {string} keyId - id de la key del dispositivo
 * @param {Function} dispatch - función dispatch de Redux
 * @returns {Promise<void>}
 */
const requestAndWaitForUI = async (keyId, dispatch) => {
    try {
        console.log(`Solicitando UI para dispositivo ${keyId}...`);
        await wsManager.getUI(keyId, dispatch, 10000);
        console.log(`UI obtenida y guardada en estado para ${keyId}`);
    } catch (error) {
        console.error(`Error al obtener UI para ${keyId}:`, error);
    }
};

const getActualUI = async (keyId) => {
    const state = store.getState();
    const uiState = state.connections.ui?.[keyId];
    
    if (!uiState) {
        console.warn(`No hay estado UI disponible para keyId: ${keyId}`);
        console.log('Estado completo de connections.ui:', state.connections.ui);
        return null;
    }
    
    console.log(`UI recuperada exitosamente para ${keyId}:`, {
        hasHierarchy: !!uiState.hierarchy,
        timestamp: uiState.timestamp || 'N/A'
    });
    
    return uiState;
};

/**
 * waitForNextFrame - Espera a que llegue un frame más nuevo que el timestamp dado
 * @param {string} keyId 
 * @param {number} minTimestamp - Timestamp de referencia (antes de ejecutar el comando)
 * @param {number} timeout - Tiempo máximo de espera en ms
 */
const waitForNextFrame = async (keyId, minTimestamp, timeout = 5000) => {
    // TODO: [PLAN] Enhanced Wait for Interaction Feedback
    // Instead of just waiting for a frame timestamp update, we might want to wait for a specific
    // "interaction_completed" event from the backend that contains:
    // 1. The new frame.
    // 2. The element that was touched.
    // Logic:
    // const feedback = await waitForBackendInteractionFeedback(keyId, timeout);
    // return feedback; // { frame: ..., touchedElement: ... }

    console.log(`⏳ Esperando frame posterior a: ${minTimestamp}`);
    const start = Date.now();
    
    while (Date.now() - start < timeout) {
        const state = store.getState();
        const lastUpdate = state.connections.frameStatus?.[keyId]?.lastUpdate || 0;
        
        if (lastUpdate > minTimestamp) {
            console.log(`✅ Nuevo frame detectado! (Diff: ${lastUpdate - minTimestamp}ms)`);
            // Pequeña espera adicional para asegurar renderizado completo si es necesario
            await new Promise(resolve => setTimeout(resolve, 200));
            return true;
        }
        
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.warn("⚠️ Timeout esperando nuevo frame, continuando con el actual...");
    return false;
};

const sendResponseFromHistory = async (history, dispatch) => {
    dispatch({ type: "chat/setTyping", payload: true });

    const state = store.getState();
    const modelEmbedder = state.systemSettings?.modelEmbedder;
    const isGemini = modelEmbedder === 'google';
    const responseFn = isGemini ? getResponseGemini : getResponse;

    try {
        // Clean history of internal properties like full_process or flag before sending to AI
        const cleanHistory = history.map(({ role, content }) => ({ role, content }));
        const aiResponse = await responseFn(cleanHistory);
        const aiContent = aiResponse.output_text;
        const botMsg = {
            role: "assistant",
            content: aiContent
        };
        
        const newHistory = [...history, botMsg];
        
        const messagesWithStructure = newHistory.map((message) => {
            const flag = message.flag || (message.role === "assistant" ? "botResponse" : "userMessage");
            return messageToGlobalTextStructure(message, flag);
        });

        dispatch({ type: "chat/setMessages", payload: messagesWithStructure });
        dispatch({ type: "chat/setTyping", payload: false });

    } catch (error) {
        dispatch({ type: "chat/setTyping", payload: false });
        console.error("Error al obtener la respuesta desde historial:", error);
    }
};

export default onSendMessage;
export { getActualFrame, getActualUI, requestAndWaitForUI, sendResponseFromHistory, waitForNextFrame };