import axios from "axios";
import { auth } from "../../firebase/config";

const API_BACKEND_URL = import.meta.env.VITE_API_BACKEND_URL || "http://127.0.0.1:8000";

const apiClient = axios.create({
    baseURL: API_BACKEND_URL,
    timeout: 10000,
});

// add request interceptor
apiClient.interceptors.request.use(
    async (config) => {
        try {
            const user = auth.currentUser;
            if (user) {
                // Get the Firebase token - automatically refreshes if needed
                const token = await user.getIdToken();
                config.headers.Authorization = `Bearer ${token}`;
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

// add response interceptor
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
    try {
        const response = await apiClient.get("/keys/get_reserved_keys");
        return response.data;
    } catch (error) {
        console.error("Error fetching reserved keys:", error);
        throw error;
    }
};

const postImageFrame = async (frameBlob) => {
    try {
        const formData = new FormData();
        formData.append("file", frameBlob, "frame.jpg");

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
};

export { getReservedKeys, getAuthToken, apiClient, postImageFrame };
