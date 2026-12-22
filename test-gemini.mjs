
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    console.error("FAILED: API key missing.");
    process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

async function testGemini() {
    try {
        console.log("Connecting to Gemini API...");

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: "Say hello and tell me what 2 + 2 is."
        });

        if (!response.text) {
            throw new Error("Empty API response");
        }

        console.log("SUCCESS: Gemini API is working!");
        console.log("AI Response:", response.text);

    } catch (error) {
        console.error("FAILED:", error.message);
        process.exitCode = 1;
    }
}

testGemini();
