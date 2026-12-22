import { analyzeIssue } from "./services/ai.mjs";

const VALID_PRIORITIES = ["Low", "Medium", "High", "Critical"];

const SAMPLE_ISSUE =
    "Since this morning's Windows update, my laptop connects to office Wi-Fi but the corporate VPN fails with error 809, so I cannot access internal dashboards or shared drives.";

function assertValidAnalysis(result) {
    if (!result || typeof result !== "object") {
        throw new Error("Result is not an object.");
    }

    if (typeof result.category !== "string" || result.category.trim().length === 0) {
        throw new Error("Invalid 'category' field.");
    }

    if (!VALID_PRIORITIES.includes(result.priority)) {
        throw new Error(`Invalid 'priority' field: ${result.priority}`);
    }

    if (typeof result.summary !== "string" || result.summary.trim().length === 0) {
        throw new Error("Invalid 'summary' field.");
    }

    if (
        !Array.isArray(result.steps) ||
        result.steps.length === 0 ||
        result.steps.some((step) => typeof step !== "string" || step.trim().length === 0)
    ) {
        throw new Error("Invalid 'steps' field.");
    }
}

async function testValidation() {
    console.log("=== Testing Input Validation ===");

    try {
        await analyzeIssue("   ", "gemini");
        throw new Error("Expected an error for empty issue input.");
    } catch (error) {
        console.log("PASS (empty issue rejected):", error.message);
    }

    try {
        await analyzeIssue(SAMPLE_ISSUE, "unknown-provider");
        throw new Error("Expected an error for unsupported provider.");
    } catch (error) {
        console.log("PASS (invalid provider rejected):", error.message);
    }
}

async function testProvider(provider) {
    console.log(`\n=== Testing Provider: ${provider} ===`);

    try {
        const result = await analyzeIssue(SAMPLE_ISSUE, provider);
        assertValidAnalysis(result);

        console.log(`SUCCESS: ${provider} returned a valid analysis object.`);
        console.log(JSON.stringify(result, null, 2));
        return true;
    } catch (error) {
        console.error(`FAILED (${provider}):`, error.message);
        return false;
    }
}

async function runTests() {
    let validationPassed = true;

    try {
        await testValidation();
    } catch (error) {
        console.error("FAILED (validation):", error.message);
        validationPassed = false;
    }

    const geminiPassed = await testProvider("gemini");
    const groqPassed = await testProvider("groq");

    console.log("\n=== Summary ===");
    console.log(`Validation: ${validationPassed ? "PASS" : "FAIL"}`);
    console.log(`Gemini:     ${geminiPassed ? "PASS" : "FAIL"}`);
    console.log(`Groq:       ${groqPassed ? "PASS" : "FAIL"}`);

    if (!validationPassed || !geminiPassed || !groqPassed) {
        process.exitCode = 1;
    }
}

runTests();
