import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { agentClassifierPrompts, agentSummaryzerPrompts, agentVerifierPrompts, agentCommandsGeneratorPrompts, agentChatPrompts } from "../context/prompting";

// openAI
const token = import.meta.env.VITE_OPENAI_API_KEY;
const googleGeminiToken = import.meta.env.VITE_GOOGLE_GEMINI_API_KEY;

const client = new OpenAI({
  apiKey: token,
  dangerouslyAllowBrowser: true,
});

const systemPromts = {
  role: "system",
  content: "",
};

const getResponse = async (Messages, model="gpt-5") => {
  try {
    const systemMessage = systemPromts;
    systemMessage.content = agentChatPrompts;
    
    const response = await client.responses.create({
      model,
      input: [systemMessage, ...Messages],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
}

const agentClassifier = async (message, model="gpt-4o-mini") => {
  try {
     const systemMessage = systemPromts;
    systemMessage.content = agentClassifierPrompts;
    const response = await client.responses.create({
      model,
      input: [systemMessage, message],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
};

const agentSummaryzer = async (input, model="gpt-4o-mini") => {
  try {
    const systemMessage = systemPromts;
    systemMessage.content = agentSummaryzerPrompts;
    const response = await client.responses.create({
      model,
      input: [systemMessage, input],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
};

const comandsWriter = async (input, model="gpt-5") => {
  try {
    const systemMessage = systemPromts;
    systemMessage.content = agentCommandsGeneratorPrompts;

    const response = await client.responses.create({
      model,
      input: [systemMessage, input],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }

  // solo recibe un unput en formato de usuario, que es actualizado en lugar de una lista de mensajes
};

const agentVerifier = async (input, model="gpt-4o-mini") => {
  try {
    const systemMessage = systemPromts;
    systemMessage.content = agentVerifierPrompts;
    const response = await client.responses.create({
      model,
      input: [systemMessage, input],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
};

// GOOGLE GEMINI
const genAI = new GoogleGenerativeAI(googleGeminiToken);

const convertContentToGeminiParts = async (content) => {
    /** @type {import("@google/generative-ai").Part[]} */
    const parts = [];
    if (typeof content === 'string') {
        parts.push({ text: content });
    } else if (Array.isArray(content)) {
        for (const item of content) {
            if (item.type === "input_text") {
                parts.push({ text: item.text });
            } else if (item.type === "input_image") {
                try {
                    const imageResp = await fetch(item.image_url, {
                        headers: {
                            "ngrok-skip-browser-warning": "true"
                        }
                    });
                    const blob = await imageResp.blob();
                    const base64 = await new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            const result = reader.result;
                            if (typeof result === 'string') {
                                resolve(result.split(',')[1]);
                            } else {
                                resolve('');
                            }
                        };
                        reader.readAsDataURL(blob);
                    });
                    
                    if (base64) {
                        parts.push({
                            inlineData: {
                                data: base64,
                                mimeType: blob.type
                            }
                        });
                    }
                } catch (e) {
                    console.error("Error converting image for Gemini:", e);
                }
            }
        }
    }
    return parts;
};

const convertToGeminiHistory = async (messages) => {
    const history = [];
    for (const msg of messages) {
        const parts = await convertContentToGeminiParts(msg.content);
        history.push({
            role: msg.role === "assistant" ? "model" : "user",
            parts: parts
        });
    }
    return history;
};

const getGeminiText = async (result) => {
    const response = await result.response;
    try {
        return response.text();
    } catch (error) {
        if (response.candidates?.[0]?.content?.parts?.[0]?.text) {
            return response.candidates[0].content.parts[0].text;
        }
        return "";
    }
};

const getResponseGemini = async (Messages, modelName = "gemini-3-pro-preview") => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: modelName,
            systemInstruction: agentChatPrompts
        });
        
        const geminiHistory = await convertToGeminiHistory(Messages);
        // El último mensaje es el nuevo input, el resto es historia
        const lastMsg = geminiHistory.pop();
        
        // Gemini requiere que el primer mensaje del historial sea del usuario
        if (geminiHistory.length > 0 && geminiHistory[0].role === "model") {
            // Si el historial empieza con el modelo, eliminamos ese mensaje para cumplir con la API
            geminiHistory.shift();
        }

        const chat = model.startChat({
            history: geminiHistory,
        });

        const result = await chat.sendMessage(lastMsg.parts);
        const text = await getGeminiText(result);
        return { output_text: text };
    } catch (error) {
        console.error("Error Gemini Chat:", error);
        throw error;
    }
};

const agentClassifierGemini = async (message, modelName = "gemini-2.0-flash") => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: modelName,
            systemInstruction: agentClassifierPrompts
        });
        
        const parts = await convertContentToGeminiParts(message.content);
        const result = await model.generateContent(parts);
        const text = await getGeminiText(result);
        return { output_text: text };
    } catch (error) {
        console.error("Error Gemini Classifier:", error);
        throw error;
    }
};

const agentSummaryzerGemini = async (input, modelName = "gemini-2.0-flash") => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: modelName,
            systemInstruction: agentSummaryzerPrompts
        });
        
        const parts = await convertContentToGeminiParts(input.content);
        const result = await model.generateContent(parts);
        const text = await getGeminiText(result);
        return { output_text: text };
    } catch (error) {
        console.error("Error Gemini Summarizer:", error);
        throw error;
    }
};

const comandsWriterGemini = async (input, modelName = "gemini-2.0-flash") => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: modelName,
            systemInstruction: agentCommandsGeneratorPrompts
        });
        
        const parts = await convertContentToGeminiParts(input.content);
        const result = await model.generateContent(parts);
        const text = await getGeminiText(result);
        return { output_text: text };
    } catch (error) {
        console.error("Error Gemini Commands:", error);
        throw error;
    }
};

const agentVerifierGemini = async (input, modelName = "gemini-2.0-flash") => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: modelName,
            systemInstruction: agentVerifierPrompts
        });
        
        const parts = await convertContentToGeminiParts(input.content);
        const result = await model.generateContent(parts);
        const text = await getGeminiText(result);
        return { output_text: text };
    } catch (error) {
        console.error("Error Gemini Verifier:", error);
        throw error;
    }
};

export { 
    getResponse, comandsWriter, agentClassifier, agentSummaryzer, agentVerifier,
    getResponseGemini, comandsWriterGemini, agentClassifierGemini, agentSummaryzerGemini, agentVerifierGemini
};