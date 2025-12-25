import { GoogleGenerativeAI } from "@google/generative-ai";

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
};

export { validateGeminiKey };
