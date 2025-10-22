import axios from "axios";
import OpenAI from "openai";
import { developerPrompts } from "../context/prompting";

const token = import.meta.env.VITE_OPENAI_API_KEY;

const openai = new OpenAI({
  apiKey: token,
  dangerouslyAllowBrowser: true,
});

export const getResponse = async (Messages, model="gpt-5") => {
  try {
    const response = await openai.chat.completions.create({
      model,
      messages: [developerPrompts, ...Messages],
    });
    return response;
  } catch (error) {
    console.error("Error fetching AI response:", error);
    throw error;
  }
}
