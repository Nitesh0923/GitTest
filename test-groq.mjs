
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
    console.error("FAILED: Groq API key is missing.");
    process.exit(1);
}

const groq = new Groq({ apiKey });

async function testGroq() {
    try {
        console.log("Connecting to Groq API...");

        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "user",
                    content: "Say hello and tell me what 2 + 2 is."
                }
            ]
        });

        const answer = response.choices[0]?.message?.content;

        if (!answer) {
            throw new Error("Empty API response");
        }

        console.log("SUCCESS: Groq API is working!");
        console.log("Model:", response.model);
        console.log("AI Response:", answer);

    } catch (error) {
        console.error("FAILED:", error.message);
        process.exitCode = 1;
    }
}

testGroq();
