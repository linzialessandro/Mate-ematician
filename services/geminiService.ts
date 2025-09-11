import type { Mathematician } from '../types';

export const findMathematician = async (topic: string): Promise<Mathematician> => {
  try {
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ topic }),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ message: 'An unknown server error occurred.' }));
      throw new Error(errorBody.message || `Server responded with status: ${response.status}`);
    }

    const data: Mathematician = await response.json();
    
    if (!data.name || !data.biographyUrl || !data.overview || typeof data.isDirectMatch === 'undefined') {
        throw new Error("Received an invalid response from the server.");
    }

    return data;
  } catch (error) {
    console.error("Error calling backend proxy:", error);
    if (error instanceof Error) {
        throw new Error(error.message);
    }
    throw new Error("Failed to connect to the server. Please check your network and try again.");
  }
};
