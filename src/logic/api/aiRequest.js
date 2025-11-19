import OpenAI from "openai";
import { agentClassifierPrompts, agentSummaryzerPrompts, agentVerifierPrompts, agentCommandsGeneratorPrompts, agentChatPrompts } from "../context/prompting";

const token = import.meta.env.VITE_OPENAI_API_KEY;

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

export { getResponse, comandsWriter, agentClassifier, agentSummaryzer, agentVerifier };