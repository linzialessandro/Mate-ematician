import { GoogleGenAI, Type } from "@google/genai";
import type { Mathematician } from '../types';

// This type is a partial of Mathematician because the model returns urlSlug,
// and the client will construct the full biographyUrl.
type BackendMathematician = Omit<Mathematician, 'biographyUrl'>;

// Module-level cache for the GoogleGenAI client instance.
let ai: GoogleGenAI | null = null;

/**
 * Initializes and returns a singleton instance of the GoogleGenAI client.
 * It uses the API key from the environment variable `process.env.API_KEY`.
 */
function getAiClient(): GoogleGenAI {
  if (ai) {
    return ai;
  }

  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    // This error will be caught by the calling function and displayed in the UI.
    throw new Error("API key is not configured. Please ensure the API_KEY environment variable is set.");
  }
  
  ai = new GoogleGenAI({ apiKey });
  return ai;
}

const GEMINI_REQUEST_CONFIG = {
  systemInstruction: `You are an expert historian connecting user interests to mathematicians from the MacTutor History of Mathematics archive. Your task is to analyze the user's prompt. If the prompt is a known mathematician, provide a brief biography and set isDirectMatch to true. If the prompt is a concept, find a creatively linked mathematician and briefly explain the connection, setting isDirectMatch to false. You must always respond with a valid JSON object matching the schema.`,
  responseMimeType: "application/json",
  responseSchema: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "The full name of the mathematician." },
      urlSlug: { type: Type.STRING, description: "Their MacTutor URL slug (e.g., 'Newton' or 'Noether_Emmy')." },
      isDirectMatch: { type: Type.BOOLEAN, description: "True if the prompt was the name of a mathematician, false otherwise." },
      overview: { type: Type.STRING, description: "A single, engaging paragraph (3-5 sentences) for the overview, explaining the connection to the prompt." }
    },
    required: ["name", "urlSlug", "isDirectMatch", "overview"]
  }
};


/**
 * Calls the Gemini API to find a mathematician related to the user's topic.
 */
export const getMathematician = async (topic: string): Promise<BackendMathematician> => {
  try {
    const aiClient = getAiClient(); // This is now a synchronous call
    const contents = `Find a mathematician related to this prompt: "${topic}"`;

    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: GEMINI_REQUEST_CONFIG
    });
    
    const jsonString = response.text.trim();
    if (!jsonString) {
      throw new Error("Received an empty response from the model. Please try a different prompt.");
    }

    // Validate that the response is valid JSON before returning.
    try {
      return JSON.parse(jsonString) as BackendMathematician;
    } catch (parseError) {
      console.error("JSON parsing error:", parseError);
      console.error("Invalid JSON string received:", jsonString);
      throw new Error("The model returned an invalid format. Please try your request again.");
    }

  } catch(error) {
     console.error("Error calling Gemini:", error);
     const message = error instanceof Error ? error.message : "An unknown error occurred.";
     // Propagate the error to be displayed in the UI.
     throw new Error(message);
  }
};
