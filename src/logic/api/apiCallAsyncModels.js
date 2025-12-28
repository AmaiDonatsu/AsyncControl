import axios from "axios";
import { logRequest } from "../utils/requestLogger";

const VITE_CALL_MODELS = import.meta.env.VITE_CALL_MODELS || 'http://127.0.0.1:8000';

const apiClient = axios.create({
    baseURL: VITE_CALL_MODELS,
    timeout: 10000,//
});

const requestInference = async (imageBlob, texts) => {
    return logRequest("Inferencia SigLIP (Match)", "ModelRequest", "POST", { texts }, async () => {
        try {
            const formData = new FormData();
            formData.append("image", imageBlob, "image.png");
            formData.append("texts", JSON.stringify(texts));
            
            const response = await apiClient.post("/img-text-match", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            return response.data;
        } catch (error) {
            console.error("Error requesting inference:", error);
            throw error;
        }
    });
};

const requestTextReRanking = async (question, descriptions) => {
    return logRequest("Re-rank Texts", "ModelRequest", "POST", { question, descriptions }, async () => {
        try {
            const body = { question, descriptions };
            const response = await apiClient.post("/text-re-rank", body, {
                headers: {
                    "Content-Type": "application/json",
                },
            });
            return response.data;
        } catch (error) {
            console.error("Error requesting text re-ranking:", error);
            throw error;
        }
    });
}


export { requestInference, requestTextReRanking };