import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const GEMINI_MODEL = "gemini-3.5-flash-lite";

/**
 * Sends a prompt to Gemini and returns the raw text response.
 * Uses the GEMINI_API_KEY environment variable without exposing it.
 *
 * @param {string} prompt - Prompt text sent to the model.
 * @returns {Promise<string>} Raw model output text.
 */
export async function callGemini(prompt) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
        throw new Error("Gemini API key is missing. Set GEMINI_API_KEY in your .env file.");
    }

    if (typeof prompt !== "string" || prompt.trim().length === 0) {
        throw new Error("Prompt must be a non-empty string.");
    }

    const ai = new GoogleGenAI({ apiKey });

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response?.text?.trim();

        if (!text) {
            throw new Error("Gemini returned an empty response.");
        }

        return text;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Gemini API request failed: ${message}`);
    }
}
