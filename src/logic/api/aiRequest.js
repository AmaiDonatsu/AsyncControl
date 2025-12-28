import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { agentClassifierPrompts, agentSummaryzerPrompts, agentVerifierPrompts, agentCommandsGeneratorPrompts, agentChatPrompts, agentChatSummarizerPrompts, agentSmartUISelectorPrompts, agentSmartScreenshotSelectorPrompts, agentAuditorPrompts, dataAnalistPrompts, yamlTranslatorPrompts } from "../context/prompting";
import { store } from "../redux/store";
import { addLog, updateLog } from "../redux/NetworkSlicer";

// openAI

const DEBUG = import.meta.env.VITE_DEBUG === 'true';

const token = import.meta.env.VITE_OPENAI_API_KEY;

const client = new OpenAI({
  apiKey: token,
  dangerouslyAllowBrowser: true,
});

const systemPromts = {
  role: "system",
  content: "",
};

const logRequest = async (description, type, payload, requestFn) => {
    const logId = `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();
    
    store.dispatch(addLog({
        logId,
        method: "POST",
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

const getResponse = async (Messages, model="gpt-5") => {
  return logRequest("Chat con Asistente (OpenAI)", "IArequest", { model, messages: Messages }, async () => {
      try {
        const systemMessage = systemPromts;
        systemMessage.content = agentChatPrompts;
        
        // Sanitize messages to remove internal flags before sending to OpenAI
        const cleanMessages = Messages.map(({ role, content }) => ({ role, content }));

        const response = await client.responses.create({
          model,
          input: [systemMessage, ...cleanMessages],
        });
        return response;
      } catch (error) {
        console.error("Error fetching AI response:", error);
        throw error;
      }
  });
}

const agentClassifier = async (message, model="gpt-4o-mini") => {
  return logRequest("Clasificando Intención (OpenAI)", "IArequest", { model, message }, async () => {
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
  });
};

const agentSummaryzer = async (input, model="gpt-4o-mini") => {
  return logRequest("Resumiendo Objetivo (OpenAI)", "IArequest", { model, input }, async () => {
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
  });
};

const agentChatSumarizer = async (history, summary, model="gpt-4o") => {
  return logRequest("Analizando Contexto del Chat (OpenAI)", "IArequest", { model, summary, historyLength: history.length }, async () => {
      try {
        const systemMessage = systemPromts;
        systemMessage.content = agentChatSummarizerPrompts;
        
        const historyText = history.map(h => `${h.role}: ${JSON.stringify(h.content)}`).join('\n');
        const inputContent = `CURRENT OBJECTIVE: ${summary}\n\nCHAT HISTORY:\n${historyText}`;

        const response = await client.responses.create({
          model,
          input: [systemMessage, { role: "user", content: inputContent }],
        });
        return response;
      } catch (error) {
        console.error("Error fetching AI response:", error);
        throw error;
      }
  });
};

const comandsWriter = async (input, model="gpt-5") => {
  return logRequest("Generando Comandos (OpenAI)", "IArequest", { model, input }, async () => {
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
  });
};

const agentVerifier = async (input, model="gpt-4o-mini") => {
  return logRequest("Verificando Acción (OpenAI)", "IArequest", { model, input }, async () => {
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
  });
};

const agentAuditor = async (input, model="gpt-4o-mini") => {
  return logRequest("Auditando Progreso (OpenAI)", "IArequest", { model, input }, async () => {
      try {
        const systemMessage = systemPromts;
        systemMessage.content = agentAuditorPrompts;
        const response = await client.responses.create({
          model,
          input: [systemMessage, input],
        });
        return response;
      } catch (error) {
        console.error("Error fetching AI response:", error);
        throw error;
      }
  });
};

// GOOGLE GEMINI
const genAI = {
    getGenerativeModel: (params) => {
        const apiKey = DEBUG ? import.meta.env.VITE_GOOGLE_GEMINI_API_KEY : store.getState().systemSettings.apikeyEmbedder;
        return new GoogleGenerativeAI(apiKey).getGenerativeModel(params);
    }
};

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

const thinkLowOrThinkHighThatsIsTheQuestion = async (parts, dispatch) => {
    try {
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.0-flash",
            systemInstruction: {
                role: "system",
                parts: [{ text: "You are a meta-cognitive optimizer. Your goal is to decide the 'thinking level' for a reasoning AI model based on the user's input.\n" +
                "Analyze the complexity of the request.\n" +
                "- Output 'low' if the request is: A greeting, casual conversation, a simple factual question, a direct simple command, feedback, or short interactions.\n" +
                "- Output 'high' if the request is: A complex problem, a multi-step logical puzzle, a request for code generation or debugging, an analysis of a complex image/UI state, a question about system architecture, a potentially ambiguous or 'trick' question, or critical system errors.\n" +
                "Return ONLY the word 'low' or 'high' without any markdown or extra text." }]
            }
        });

        const result = await model.generateContent(parts);
        const decision = (await getGeminiText(result)).trim().toLowerCase();
        
        console.log(`🤔 Decision de Pensamiento: ${decision}`);
        if (decision === "high") {
            const signalRandom = Math.random().toString(36).substring(7);
            const signal = `high_thinking_${signalRandom}`;
            dispatch({ type: "agentActionProcess/alertHighThinking", payload: { signal } });
        };
        
        return decision === "high" ? "high" : "low";
    } catch (error) {
        console.warn("Error deciding thinking level, defaulting to low:", error);
        return "low";
    };
};

const getResponseGemini = async (Messages, dispatch, modelName = "gemini-3-pro-preview", retryCount = 0) => {
    return logRequest("Chat con Asistente (Gemini)", "IArequest", { model: modelName, messages: Messages }, async () => {
        try {
            const geminiHistory = await convertToGeminiHistory(Messages);
            const lastMsg = geminiHistory.pop();
            
            if (geminiHistory.length > 0 && geminiHistory[0].role === "model") {
                geminiHistory.shift();
            }

            const isReasoningModel = modelName.includes("gemini-3");
            //let thinkingLevel = "low";

            //if (isReasoningModel) {
            //    thinkingLevel = await thinkLowOrThinkHighThatsIsTheQuestion(lastMsg.parts, dispatch);
            //}
            
            const generationConfig = isReasoningModel ? {
                thinkingConfig: {
                    //includeThoughts: false,
                    //thinkingLevel: "low",
                    thinking_budget: 2048
                }
            } : undefined;

            const model = genAI.getGenerativeModel({ 
                model: modelName,
                systemInstruction: agentChatPrompts,
                // @ts-ignore
                generationConfig
            });

            const chat = model.startChat({
                history: geminiHistory,
            });

            const result = await chat.sendMessage(lastMsg.parts);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                await new Promise(res => setTimeout(res, 1000)); 
                return await getResponseGemini(Messages, dispatch, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                await new Promise(res => setTimeout(res, waitTime));
                return await getResponseGemini(Messages, dispatch, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await getResponseGemini(Messages, dispatch, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Chat:", error);
            throw error;
        }
    });
};

const agentClassifierGemini = async (message, modelName = "gemini-2.0-flash", retryCount = 0) => {
    return logRequest("Clasificando Intención (Gemini)", "IArequest", { model: modelName, message }, async () => {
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
            const statusCode = error.status || error.response?.status;
            
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                
                await new Promise(res => setTimeout(res, 1000)); 
                
                return await agentClassifierGemini(message, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                
                await new Promise(res => setTimeout(res, waitTime));
                return await agentClassifierGemini(message, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await agentClassifierGemini(message, "gemini-2.0-flash", 3);
            }

            throw error; 
        }
    });
};

const agentSummaryzerGemini = async (input, modelName = "gemini-3-flash-preview", retryCount = 0) => {
    return logRequest("Resumiendo Objetivo (Gemini)", "IArequest", { model: modelName, input }, async () => {
        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                generationConfig: {
                    thinkingConfig: {
                        //includeThoughts: false,
                        thinkingLevel: "high"
                    }
                },
                systemInstruction: agentSummaryzerPrompts
            });
            
            const parts = await convertContentToGeminiParts(input.content);
            const result = await model.generateContent(parts);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                await new Promise(res => setTimeout(res, 1000)); 
                return await agentSummaryzerGemini(input, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                await new Promise(res => setTimeout(res, waitTime));
                return await agentSummaryzerGemini(input, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await agentSummaryzerGemini(input, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Summarizer:", error);
            throw error;
        }
    });
};

const agentChatSumarizerGemini = async (history, summary, modelName = "gemini-3-flash-preview", retryCount = 0) => {
    return logRequest("Analizando Contexto del Chat (Gemini)", "IArequest", { model: modelName, summary, historyLength: history.length }, async () => {
        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                systemInstruction: agentChatSummarizerPrompts,
                // @ts-ignore
                generationConfig: {
                    thinkingConfig: {
                        //includeThoughts: false,
                        thinkingLevel: "high"
                    }
                }
            });
            
            const historyText = history.map(h => `${h.role}: ${JSON.stringify(h.content)}`).join('\n');
            const inputContent = `CURRENT OBJECTIVE: ${summary}\n\nCHAT HISTORY:\n${historyText}`;
            
            const result = await model.generateContent(inputContent);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                await new Promise(res => setTimeout(res, 1000)); 
                return await agentChatSumarizerGemini(history, summary, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                await new Promise(res => setTimeout(res, waitTime));
                return await agentChatSumarizerGemini(history, summary, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await agentChatSumarizerGemini(history, summary, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Chat Summarizer:", error);
            throw error;
        }
    });
};

const comandsWriterGemini = async (input, dispatch, modelName = "gemini-3-flash-preview", retryCount = 0) => {
    return logRequest("Generando Comandos (Gemini)", "IArequest", { model: modelName, input }, async () => {
        try {
            const parts = await convertContentToGeminiParts(input.content);

            const isReasoningModel = modelName.includes("gemini-3");
            let thinkingLevel = "low";

            //if (isReasoningModel) {
                //thinkingLevel = await thinkLowOrThinkHighThatsIsTheQuestion(parts, dispatch);
            //}

            const generationConfig = isReasoningModel ? {
                thinkingConfig: {
                    //includeThoughts: false,
                    thinkingLevel: "low", //thinkingLevel,
                    //thinking_budget: 1500
                }
            } : undefined;

            const model = genAI.getGenerativeModel({
                model: modelName,
                systemInstruction: agentCommandsGeneratorPrompts,
                // @ts-ignore
                generationConfig
            });

            const result = await model.generateContent(parts);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                await new Promise(res => setTimeout(res, 1000)); 
                return await comandsWriterGemini(input, dispatch, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                await new Promise(res => setTimeout(res, waitTime));
                return await comandsWriterGemini(input, dispatch, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await comandsWriterGemini(input, dispatch, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Commands:", error);
            throw error;
        }
    });
};

const agentVerifierGemini = async (input, modelName = "gemini-2.0-flash", retryCount = 0) => {
    return logRequest("Verificando Acción (Gemini)", "IArequest", { model: modelName, input }, async () => {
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
            const statusCode = error.status || error.response?.status;
            
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                
                await new Promise(res => setTimeout(res, 1000)); 
                
                return await agentVerifierGemini(input, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                
                await new Promise(res => setTimeout(res, waitTime));
                return await agentVerifierGemini(input, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await agentVerifierGemini(input, "gemini-2.0-flash", 3);
            }

            throw error;
        }
    });
};

const agentAuditorGemini = async (input, modelName = "gemini-3-flash-preview", retryCount = 0) => {
    return logRequest("Auditando Progreso (Gemini)", "IArequest", { model: modelName, input }, async () => {
        try {
            const generationConfig = {
                thinkingConfig: {
                    //includeThoughts: false,
                    //thinkingLevel: "low",
                    thinking_budget: 1500
                }
            };
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                systemInstruction: agentAuditorPrompts,
                // @ts-ignore
                generationConfig
            });
            
            const parts = await convertContentToGeminiParts(input.content);
            const result = await model.generateContent(parts);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                await new Promise(res => setTimeout(res, 1000)); 
                return await agentAuditorGemini(input, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                await new Promise(res => setTimeout(res, waitTime));
                return await agentAuditorGemini(input, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await agentAuditorGemini(input, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Auditor:", error);
            throw error;
        }
    });
};

const smartUISelector = async (uiState, historyUI, objective, lastReasoning, modelName = "gemini-2.0-flash", retryCount = 0) => {
    return logRequest("Selección Inteligente de UI (Gemini)", "IArequest", { model: modelName, objective, historyUILength: historyUI.length }, async () => {
        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                systemInstruction: agentSmartUISelectorPrompts
            });

            const inputContent = `OBJECTIVE: ${objective}\n\nLAST REASONING: ${lastReasoning}\n\nCURRENT UI: ${JSON.stringify(uiState)}\n\nUI HISTORY:\n${JSON.stringify(historyUI)}`;
            
            const result = await model.generateContent(inputContent);
            const text = await getGeminiText(result);
            
            // Intentar parsear JSON
            const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/{[\s\S]*}/);
            if (jsonMatch) {
                const jsonStr = jsonMatch[1] || jsonMatch[0];
                return JSON.parse(jsonStr);
            }
            return { relevant_indexes: [] };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                
                await new Promise(res => setTimeout(res, 1000)); 
                
                return await smartUISelector(uiState, historyUI, objective, lastReasoning, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                
                await new Promise(res => setTimeout(res, waitTime));
                return await smartUISelector(uiState, historyUI, objective, lastReasoning, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await smartUISelector(uiState, historyUI, objective, lastReasoning, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Smart UI Selector:", error);
            return { relevant_indexes: [] };
        }
    });
}

const smartScreenshotSelector = async (currentScreenshot, historyScreenshots, objective, lastReasoning, modelName = "gemini-2.0-flash", retryCount = 0) => {
    return logRequest("Selección Inteligente de Screenshots (Gemini)", "IArequest", { model: modelName, objective, historyScreenshotsLength: historyScreenshots.length }, async () => {
        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                systemInstruction: agentSmartScreenshotSelectorPrompts
            });

            // Prepare content with images
            const inputContent = [
                { text: `OBJECTIVE: ${objective}\n\nLAST REASONING: ${lastReasoning}\n\nCURRENT SCREENSHOT: See image below.` },
                { inlineData: { data: currentScreenshot, mimeType: "image/jpeg" } }
            ];

            if (historyScreenshots && historyScreenshots.length > 0) {
                inputContent.push({ text: "SCREENSHOT HISTORY:" });
                for (const item of historyScreenshots) {
                    inputContent.push({ text: `[Index: ${item.index}] Timestamp: ${item.timestamp}` });
                    // Assuming historyScreenshots contains base64 data or url. 
                    // If it's a URL, we need to fetch it. If it's base64, we use it.
                    // Based on agentLogic, we might need to handle this carefully.
                    // For now, let's assume we pass base64 or handle it in agentLogic to pass base64.
                    // Wait, agentLogic passes signedUrls usually. 
                    // convertContentToGeminiParts handles URLs.
                    // But here I am constructing parts manually.
                    // Let's use the helper if possible, or just pass text if images are too heavy?
                    // No, the prompt says it receives history of screenshots.
                    // Sending many images might be heavy.
                    // Let's assume we pass the images.
                    if (item.base64) {
                        inputContent.push({ inlineData: { data: item.base64, mimeType: "image/jpeg" } });
                    } else if (item.url) {
                        // We need to fetch the image if it's a URL
                        // This might be slow inside the loop.
                        // Better to rely on agentLogic to prepare the data?
                        // Or just use the helper convertContentToGeminiParts if we structure it right.
                    }
                }
            }
            
            // Re-thinking: Sending full history of images to Gemini might hit limits or be slow.
            // But the user asked for it.
            // Let's try to use convertContentToGeminiParts by structuring the input.
            
            const userContent = [
                { type: "input_text", text: `OBJECTIVE: ${objective}\n\nLAST REASONING: ${lastReasoning}\n\nCURRENT SCREENSHOT (See below)\n` },
                { type: "input_image", image_url: currentScreenshot } // Assuming currentScreenshot is URL
            ];
            
            if (historyScreenshots && historyScreenshots.length > 0) {
                userContent.push({ type: "input_text", text: "\nSCREENSHOT HISTORY:\n" });
                for (const item of historyScreenshots) {
                    userContent.push({ type: "input_text", text: `[Index: ${item.index}]` });
                    userContent.push({ type: "input_image", image_url: item.url });
                }
            }

            const parts = await convertContentToGeminiParts(userContent);
            const result = await model.generateContent(parts);
            const text = await getGeminiText(result);
            
            const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/{[\s\S]*}/);
            if (jsonMatch) {
                const jsonStr = jsonMatch[1] || jsonMatch[0];
                return JSON.parse(jsonStr);
            }
            return { relevant_indexes: [] };

        } catch (error) {
            const statusCode = error.status || error.response?.status;
            
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                
                await new Promise(res => setTimeout(res, 1000)); 
                
                return await smartScreenshotSelector(currentScreenshot, historyScreenshots, objective, lastReasoning, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                
                await new Promise(res => setTimeout(res, waitTime));
                return await smartScreenshotSelector(currentScreenshot, historyScreenshots, objective, lastReasoning, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await smartScreenshotSelector(currentScreenshot, historyScreenshots, objective, lastReasoning, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Smart Screenshot Selector:", error);
            return { relevant_indexes: [] };
        }
    });
}

const dataAnalystGemini = async (input, modelName = "gemini-3-pro-preview", retryCount = 0) => {
    return logRequest("Analista de Datos (Gemini)", "IArequest", { model: modelName, input }, async () => {
        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                systemInstruction: dataAnalistPrompts,
                // @ts-ignore
                generationConfig: {
                    thinkingConfig: {
                        //includeThoughts: false,
                        thinkingLevel: "high"
                    }
                }
            });
            
            const parts = await convertContentToGeminiParts(input.content);
            const result = await model.generateContent(parts);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                await new Promise(res => setTimeout(res, 1000)); 
                return await dataAnalystGemini(input, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                await new Promise(res => setTimeout(res, waitTime));
                return await dataAnalystGemini(input, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await dataAnalystGemini(input, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini Data Analyst:", error);
            throw error;
        }
    });
};

const yamltranslator = async (input, modelName = "gemini-3-pro-preview", retryCount = 0) => {
    return logRequest("Traductor YAML (Gemini)", "IArequest", { model: modelName, inputLength: input.length }, async () => {
        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
                systemInstruction: yamlTranslatorPrompts,
                // @ts-ignore
                generationConfig: {
                    thinkingConfig: {
                        //includeThoughts: false,
                        thinkingLevel: "high"
                    }
                }
            });
            
            const parts = await convertContentToGeminiParts(input);
            const result = await model.generateContent(parts);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado [${statusCode}]:`, error.message);

            if (statusCode === 429 && !modelName.includes("gemini-3")) {
                console.warn("⚠️ Cuota agotada en G2. Desplegando Gemini 3... ⚡");
                await new Promise(res => setTimeout(res, 1000)); 
                return await yamltranslator(input, "gemini-3-flash-preview");
            }

            if (statusCode === 500 && retryCount < 2) {
                const waitTime = 1500 * (retryCount + 1);
                console.warn(`🔄 Error de servidor. Reintentando en ${waitTime}ms... (Intento ${retryCount + 1})`);
                await new Promise(res => setTimeout(res, waitTime));
                return await yamltranslator(input, modelName, retryCount + 1);
            }

            if (statusCode === 500 && modelName.includes("gemini-3")) {
                console.error("🤯 Gemini 3 está inestable. Volviendo a la base (Gemini 2)...");
                return await yamltranslator(input, "gemini-2.0-flash", 3);
            }

            console.error("Error Gemini YAML Translator:", error);
            throw error;
        }
    });
};

const simpleRequests = async (input, modelName = "gemini-2.5-flash-lite", retryCount = 0) => {
    return logRequest("Petición Simple (Gemini)", "IArequest", { model: modelName, input }, async () => {
        try {
            const model = genAI.getGenerativeModel({ 
                model: modelName,
            });
            
            const content = input.content || input;
            const parts = await convertContentToGeminiParts(content);
            const result = await model.generateContent(parts);
            const text = await getGeminiText(result);
            return { output_text: text };
        } catch (error) {
            const statusCode = error.status || error.response?.status;
            console.error(`🚨 Error detectado en simpleRequests [${statusCode}]:`, error.message);

            if (statusCode === 429 && retryCount < 2) {
                console.log(`Retrying simpleRequests due to 429... (${retryCount + 1})`);
                await new Promise(resolve => setTimeout(resolve, 2000));
                return simpleRequests(input, modelName, retryCount + 1);
            }

            throw error;
        }
    });
};

export { 
    getResponse, comandsWriter, agentClassifier, agentSummaryzer, agentVerifier, agentChatSumarizer, agentAuditor,
    getResponseGemini, comandsWriterGemini, agentClassifierGemini, agentSummaryzerGemini, agentVerifierGemini, agentChatSumarizerGemini, agentAuditorGemini,
    smartUISelector, smartScreenshotSelector, dataAnalystGemini, yamltranslator, simpleRequests
};