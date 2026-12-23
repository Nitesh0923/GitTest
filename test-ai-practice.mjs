import { analyzeIssue } from "./services/ai-practice.mjs";

const VALID_PRIORITIES = ["Low", "Medium", "High", "Critical"];
const SAMPLE_ISSUE = "My VPN is not working";

function assertValidResult(result) {
    if (!result || typeof result !== "object" || Array.isArray(result)) {
        throw new Error("Expected result to be a plain object.");
    }

    if (typeof result.category !== "string" || result.category.trim().length === 0) {
        throw new Error("Missing or invalid 'category'.");
    }

    if (!VALID_PRIORITIES.includes(result.priority)) {
        throw new Error(`Invalid 'priority': ${result.priority}`);
    }

    if (typeof result.summary !== "string" || result.summary.trim().length === 0) {
        throw new Error("Missing or invalid 'summary'.");
    }

    if (
        !Array.isArray(result.steps) ||
        result.steps.length === 0 ||
        result.steps.some((step) => typeof step !== "string" || step.trim().length === 0)
    ) {
        throw new Error("Missing or invalid 'steps' array.");
    }
}

async function expectError(label, fn, expectedCode) {
    try {
        await fn();
        console.error(`FAIL (${label}): Expected an error but succeeded.`);
        return false;
    } catch (error) {
        const codeMatches = !expectedCode || error.code === expectedCode;
        if (!codeMatches) {
            console.error(`FAIL (${label}): Expected code ${expectedCode}, got ${error.code}.`);
            return false;
        }
        console.log(`PASS (${label}): [${error.code} / HTTP ${error.statusCode}] ${error.message}`);
        return true;
    }
}

async function testValidationCases() {
    console.log("=== 1. Testing Invalid Input & Provider Handling ===");

    const results = await Promise.all([
        expectError("empty issue", () => analyzeIssue("", "gemini"), "INVALID_INPUT"),
        expectError("whitespace issue", () => analyzeIssue("    ", "groq"), "INVALID_INPUT"),
        expectError("non-string issue", () => analyzeIssue(12345, "gemini"), "INVALID_INPUT"),
        expectError("oversized issue", () => analyzeIssue("a".repeat(5001), "gemini"), "INVALID_INPUT"),
        expectError("invalid provider", () => analyzeIssue(SAMPLE_ISSUE, "openai"), "INVALID_PROVIDER")
    ]);

    return results.every(Boolean);
}

async function testLiveProvider(provider) {
    console.log(`\n=== Testing Live Provider: ${provider} ===`);
    const startedAt = Date.now();

    try {
        const result = await analyzeIssue(SAMPLE_ISSUE, provider);
        const elapsedMs = Date.now() - startedAt;

        assertValidResult(result);
        console.log(`PASS (${provider} in ${elapsedMs} ms):`);
        console.log(JSON.stringify(result, null, 2));
        return true;
    } catch (error) {
        console.error(`FAIL (${provider}): [${error.code || "ERROR"}] ${error.message}`);
        return false;
    }
}

async function runTests() {
    const validationPassed = await testValidationCases();
    const geminiPassed = await testLiveProvider("gemini");
    const groqPassed = await testLiveProvider("groq");

    console.log("\n=== Test Summary ===");
    console.log(`Validation: ${validationPassed ? "PASS" : "FAIL"}`);
    console.log(`Gemini:     ${geminiPassed ? "PASS" : "FAIL"}`);
    console.log(`Groq:       ${groqPassed ? "PASS" : "FAIL"}`);

    if (!validationPassed || !geminiPassed || !groqPassed) {
        process.exitCode = 1;
    }
}

runTests();
