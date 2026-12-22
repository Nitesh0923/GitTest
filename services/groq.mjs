import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const GROQ_MODEL = "openai/gpt-oss-20b";

/**
 * Sends a prompt to Groq and returns the raw text response.
 * Uses the GROQ_API_KEY environment variable without exposing it.
 *
 * @param {string} prompt - Prompt text sent to the model.
 * @returns {Promise<string>} Raw model output text.
 */
export async function callGroq(prompt) {
    const apiKey = process.env.GROQ_API_KEY?.trim();

    if (!apiKey) {
        throw new Error("Groq API key is missing. Set GROQ_API_KEY in your .env file.");
    }

    if (typeof prompt !== "string" || prompt.trim().length === 0) {
        throw new Error("Prompt must be a non-empty string.");
    }

    const groq = new Groq({ apiKey });

    try {
        const response = await groq.chat.completions.create({
            model: GROQ_MODEL,
            response_format: { type: "json_object" },
            messages: [
                {
                    role: "system",
                    content: "You are an IT Helpdesk Assistant. Respond with valid JSON only, with no markdown fences or extra text."
                },
                {
                    role: "user",
                    content: prompt
                }
            ]
        });

        const text = response?.choices?.[0]?.message?.content?.trim();

        if (!text) {
            throw new Error("Groq returned an empty response.");
        }

        return text;
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`Groq API request failed: ${message}`);
    }
}
