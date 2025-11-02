import OpenAI from "openai";
import { developerPrompts, agentClassifierPrompts, agentSummaryzerPrompts, agentVerifierPrompts } from "../context/prompting";

const token = import.meta.env.VITE_OPENAI_API_KEY;

const client = new OpenAI({
  apiKey: token,
  dangerouslyAllowBrowser: true,
});

const getResponse = async (Messages, model="gpt-5") => {
  try {
    
    const response = await client.responses.create({
      model,
      input: [...developerPrompts, ...Messages],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
}

const agentClassifier = async (message, model="gpt-5-mini") => {
  try {
    
    const response = await client.responses.create({
      model,
      input: [...agentClassifierPrompts, message],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
};

const agentSummaryzer = async (input, model) => {
  try {
    const response = await client.responses.create({
      model,
      input: [...agentSummaryzerPrompts, input],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
};

const comandsWriter = async (input, model) => {
  try {
    const response = await client.responses.create({
      model,
      input,
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
};

const agentVerifier = async (input, model) => {
  try {
    const response = await client.responses.create({
      model,
      input: [...agentVerifierPrompts, input],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
};

export { getResponse, comandsWriter, agentClassifier, agentSummaryzer, agentVerifier };