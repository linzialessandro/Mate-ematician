// IMPORTANT: This file contains server-side logic and is intended to be
// deployed as a serverless function (e.g., on Vercel, Netlify, or Google Cloud).
// It is NOT client-side code. It uses the API_KEY securely on the server.

import { GoogleGenAI, Type } from "@google/genai";
import type { Mathematician } from '../types';

// This interface is internal to the backend logic.
interface GeminiResponse {
  name: string;
  urlSlug: string;
  overview: string;
  isDirectMatch: boolean;
}

// --- Server-side Environment Variable Check ---
if (!process.env.API_KEY) {
  // This error will be caught by the server environment, not the client.
  throw new Error("API_KEY environment variable not set in the server environment");
}

// --- Rate Limiting (In-Memory) ---
// This is a simple in-memory store. In a distributed environment,
// a solution like Redis or Upstash would be more robust.
// It maps: IP -> array of request timestamps (in milliseconds).
const ipRequestMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const ST_ANDREWS_BASE_URL = 'https://mathshistory.st-andrews.ac.uk/Biographies';

// Define common security headers for all API responses.
const commonHeaders = {
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff', // Prevents browsers from MIME-sniffing the content-type
};

const responseSchema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "The full name of the mathematician." },
      urlSlug: { type: Type.STRING, description: "The unique part of the URL for the biography, e.g., 'Newton' for '.../Biographies/Newton.html'. Must not contain any extension like .html." },
      overview: { type: Type.STRING, description: "A brief, single-paragraph overview. If the prompt is a direct name match, this should be 'Well, [Full Name] is [Full Name].' Otherwise, it should connect the mathematician's work to the user's prompt." },
      isDirectMatch: { type: Type.BOOLEAN, description: "Set to true if the user's prompt was a direct name of a mathematician, otherwise false." },
    },
    required: ["name", "urlSlug", "overview", "isDirectMatch"],
};

/**
 * This is an example of a serverless function handler.
 * It receives a request from the frontend, calls the Gemini API securely,
 * and returns the result.
 * @param request The incoming HTTP request from the client.
 */
export default async function handler(request: Request): Promise<Response> {
  // --- Rate Limiting Check ---
  const ip = request.headers.get('x-forwarded-for') || '127.0.0.1'; // Fallback for local dev
  const now = Date.now();
  
  const requests = ipRequestMap.get(ip) || [];
  // Filter out requests that are outside the time window
  const recentRequests = requests.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW_MS);

  if (recentRequests.length >= MAX_REQUESTS_PER_WINDOW) {
    return new Response(JSON.stringify({ 
      message: 'The archives need a moment to rest. Our historians are taking a short break. Please try again in a minute.' 
    }), { 
      status: 429, 
      headers: commonHeaders 
    });
  }
  
  // Record the current request
  recentRequests.push(now);
  ipRequestMap.set(ip, recentRequests);


  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ message: 'Method Not Allowed' }), { status: 405, headers: commonHeaders });
  }

  try {
    const { topic } = await request.json();

    // Basic input validation and rate limiting preparedness.
    if (!topic || typeof topic !== 'string' || topic.length > 500) {
      return new Response(JSON.stringify({ message: 'Invalid topic provided.' }), { status: 400, headers: commonHeaders });
    }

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
        temperature: 0.8,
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

    // Sanitize the slug to prevent any potential path manipulation or injection.
    // Allow only alphanumeric characters, hyphens, and underscores.
    const sanitizedSlug = data.urlSlug.replace(/[^a-zA-Z0-9_-]/g, '');

    if (!sanitizedSlug) {
      throw new Error("API returned an invalid or empty urlSlug.");
    }

    const biographyUrl = `${ST_ANDREWS_BASE_URL}/${sanitizedSlug}/`;

    const result: Mathematician = {
      name: data.name,
      biographyUrl,
      overview: data.overview,
      isDirectMatch: data.isDirectMatch,
    };

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: commonHeaders,
    });

  } catch (error) {
    console.error("Error in serverless function:", error);
    let errorMessage = "Failed to find a mathematician. The model may be unavailable or the topic too specific. Please try again with a broader topic.";
    if (error instanceof Error && error.message.includes("429")) {
        errorMessage = "API rate limit exceeded. Please wait a moment and try again.";
    }
    return new Response(JSON.stringify({ message: errorMessage }), {
        status: 500,
        headers: commonHeaders,
    });
  }
}

// In a real serverless environment (like Vercel), this file would be placed
// in an `/api` directory, and the platform would automatically create an
// endpoint at `[your-domain]/api/proxy` that executes this handler.