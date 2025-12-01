import axios from "axios";
import { auth } from "../../firebase/config";
import { store } from "../redux/store";
import { addLog, updateLog } from "../redux/NetworkSlicer";

const API_BACKEND_URL = import.meta.env.VITE_API_BACKEND_URL || "http://127.0.0.1:8000";
const DEBUG = import.meta.env.VITE_DEBUG === 'true';

const apiClient = axios.create({
    baseURL: API_BACKEND_URL,
    timeout: 10000,
});

const ngrokSkipBrowserWarning = DEBUG;


// request interceptor
apiClient.interceptors.request.use(
    async (config) => {
        try {
            const user = auth.currentUser;
            if (user) {
                const token = await user.getIdToken();
                config.headers.Authorization = `Bearer ${token}`;
                if (ngrokSkipBrowserWarning) {
                    config.headers["ngrok-skip-browser-warning"] = "true";
                }
            }
        } catch (error) {
            console.error("Error getting auth token:", error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// response interceptor
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token inválido o expirado - podrías redirigir al login aquí
            console.error("Authentication error: Please login again");
        }
        return Promise.reject(error);
    }
);

const logRequest = async (description, type, method, payload, requestFn) => {
    const logId = `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();
    
    store.dispatch(addLog({
        logId,
        method,
        description,
        keyId: null,
        payload: JSON.stringify(payload),
        response: null,
        status: "pending",
        timestamp,
        type
    }));

    try {
        const response = await requestFn();
        store.dispatch(updateLog({
            logId,
            response: JSON.stringify(response),
            status: "completed"
        }));
        return response;
    } catch (error) {
        store.dispatch(updateLog({
            logId,
            response: JSON.stringify({ error: error.message }),
            status: "error"
        }));
        throw error;
    }
};

/**
 * getAuthToken - Get the Firebase authentication token of the current user
 * @returns {Promise<string>} Authentication token
 * @throws {Error} If there is no authenticated user
 */
const getAuthToken = async () => {
    const user = auth.currentUser;
    if (!user) {
        throw new Error("No authenticated user found");
    }
    const token = await user.getIdToken();
    return token;
};

/**
 * getReservedKeys - Get the reserved keys from the backend
 * @returns {Promise<any>} Reserved keys data
 * @throws {Error} If there is an error in the request or no authentication
 */
const getReservedKeys = async () => {
    return logRequest("Obtener Keys Reservadas", "BackendRequest", "GET", {}, async () => {
        try {
            const response = await apiClient.get("/keys/get_reserved_keys");
            return response.data;
        } catch (error) {
            console.error("Error fetching reserved keys:", error);
            throw error;
        }
    });
};

function nombreArchivo() {
  const ahora = new Date();
  
  // Año, mes y día
  const año = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0'); // meses van de 0-11
  const dia = String(ahora.getDate()).padStart(2, '0');

  // Hora, minutos y segundos
  const hora = String(ahora.getHours()).padStart(2, '0');
  const minutos = String(ahora.getMinutes()).padStart(2, '0');
  const segundos = String(ahora.getSeconds()).padStart(2, '0');

  return `${año}-${mes}-${dia}_${hora}-${minutos}-${segundos}.jpg`;
}


const postImageFrame = async (frameBlob) => {
    return logRequest("Subir Frame de Imagen", "BackendRequest", "POST", { size: frameBlob.size }, async () => {
        try {
            const formData = new FormData();
            formData.append("file", frameBlob, nombreArchivo());

            const response = await apiClient.post("/files/upload-image", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            return response.data;
        } catch (error) {
            console.error("Error posting image frame:", error);
            throw error;
        }
    });
};

/**
 * getSignedImageUrl - Obtiene una URL firmada temporal para acceder a una imagen
 * Esta URL no requiere autenticación y expira después de un tiempo
 * @param {string} filename - Nombre del archivo de la imagen
 * @param {number} expiresIn - Tiempo de expiración en segundos (default: 3600 = 1 hora)
 * @returns {Promise<string>} URL firmada que OpenAI puede usar
 * @throws {Error} Si hay un error al obtener la URL
 */
const getSignedImageUrl = async (filename, expiresIn = 3600) => {
    return logRequest("Obtener URL Firmada (Temp)", "BackendRequest", "GET", { filename, expiresIn }, async () => {
        try {
            const response = await apiClient.get(`/files/get-signed-url/${filename}`, {
                params: { expires_in: expiresIn }
            });
            return response.data.signed_url;
        } catch (error) {
            console.error("Error getting signed URL:", error);
            throw error;
        }
    });
};

const getFrameSignedUrl = async (filename) => {
    return logRequest("Obtener URL Firmada de Frame", "BackendRequest", "GET", { filename }, async () => {
        try {
            const response = await apiClient.get(`/files/${filename}/signed-url`);
            return `${API_BACKEND_URL}${response.data.signedUrl}`;
        } catch (error) {
            console.error("Error getting frame signed URL:", error);
            //throw error;
        }
    });
};

// 
const executeCommand = async (route, command) => {
    return logRequest(`Ejecutar Comando: ${route}`, "BackendRequest", "POST", { route, command }, async () => {
        try {
            const response = await apiClient.post(`/device/${route}`, { command });
            return response.data;
        } catch (error) {
            console.error("Error sending command to API:", error);
            throw error;
        }
    });
};

export { getReservedKeys, getAuthToken, apiClient, postImageFrame, getFrameSignedUrl, executeCommand };
