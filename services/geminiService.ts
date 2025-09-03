import { GoogleGenAI, Type } from "@google/genai";
import type { Mathematician, GeminiResponse } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ST_ANDREWS_BASE_URL = 'https://mathshistory.st-andrews.ac.uk/Biographies';

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    name: {
      type: Type.STRING,
      description: "The full name of the mathematician.",
    },
    urlSlug: {
      type: Type.STRING,
      description: "The unique part of the URL for the biography, e.g., 'Newton' for '.../Biographies/Newton.html'. Must not contain any extension like .html.",
    },
    overview: {
      type: Type.STRING,
      description: "A brief, single-paragraph overview. If the prompt is a direct name match, this should be 'Well, [Full Name] is [Full Name].' Otherwise, it should connect the mathematician's work to the user's prompt.",
    },
    isDirectMatch: {
        type: Type.BOOLEAN,
        description: "Set to true if the user's prompt was a direct name of a mathematician, otherwise false.",
    },
  },
  required: ["name", "urlSlug", "overview", "isDirectMatch"],
};

export const findMathematician = async (topic: string): Promise<Mathematician> => {
  try {
    const prompt = `
      First, analyze the user's prompt: "${topic}". Determine if it's the full name or surname of a specific, well-known mathematician found in the MacTutor History of Mathematics archive.

      If it IS a direct name match (e.g., "Riemann", "Bernhard Riemann", "Hypatia"):
      1. Set \`isDirectMatch\` to true.
      2. Provide the mathematician's full, correctly spelled name in the \`name\` field.
      3. Provide the corresponding URL slug in the \`urlSlug\` field.
      4. For the \`overview\`, use the exact format: "Well, [Full Name] is [Full Name]." replacing [Full Name] with the mathematician's name.

      If it is NOT a direct name match:
      1. Set \`isDirectMatch\` to false.
      2. Find a creative and insightful connection between the prompt and the life, work, or philosophy of a mathematician from the archive.
      3. Randomly select one such mathematician. Ensure the selection is varied if the same topic is requested multiple times.
      4. Provide the \`name\`, \`urlSlug\`, and a brief, single-paragraph \`overview\` (3-4 sentences) explaining the connection.

      Provide your response in a valid JSON format that adheres to the provided schema.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8, // Add some variability
      },
    });
    
    const jsonText = response.text.trim();
    if (!jsonText) {
      throw new Error("Received an empty response from the API.");
    }
    
    const data: GeminiResponse = JSON.parse(jsonText);
    
    if (!data.name || !data.urlSlug || !data.overview || typeof data.isDirectMatch === 'undefined') {
        throw new Error("API response is missing required fields.");
    }

    const biographyUrl = `${ST_ANDREWS_BASE_URL}/${data.urlSlug}/`;

    return {
      name: data.name,
      biographyUrl,
      overview: data.overview,
      isDirectMatch: data.isDirectMatch,
    };
  } catch (error) {
    console.error("Error fetching from Gemini API:", error);
    if (error instanceof Error && error.message.includes("429")) {
        throw new Error("API rate limit exceeded. Please wait a moment and try again.");
    }
    throw new Error("Failed to find a mathematician. The model may be unavailable or the topic too specific. Please try again with a broader topic.");
  }
};