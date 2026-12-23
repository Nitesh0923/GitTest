// Simple Calculator Program

// Helper function to make sure both inputs are valid numbers
function validateNumbers(a, b) {
    if (typeof a !== "number" || typeof b !== "number" || !Number.isFinite(a) || !Number.isFinite(b)) {
        throw new Error("Both inputs must be valid finite numbers.");
    }
}

// Addition
function add(a, b) {
    validateNumbers(a, b);
    return a + b;
}

// Subtraction
function subtract(a, b) {
    validateNumbers(a, b);
    return a - b;
}

// Multiplication
function multiply(a, b) {
    validateNumbers(a, b);
    return a * b;
}

// Division (with division-by-zero check)
function divide(a, b) {
    validateNumbers(a, b);
    if (b === 0) {
        throw new Error("Cannot divide by zero.");
    }
    return a / b;
}

// --- Sample Results ---
console.log("=== Calculator Sample Results ===");
console.log("10 + 5 =", add(10, 5));
console.log("10 - 5 =", subtract(10, 5));
console.log("10 * 5 =", multiply(10, 5));
console.log("10 / 5 =", divide(10, 5));

// --- Error Handling Examples ---
console.log("\n=== Error Handling Examples ===");

try {
    console.log("10 / 0 =", divide(10, 0));
} catch (error) {
    console.log("Division by zero caught:", error.message);
}

try {
    console.log('"10" + 5 =', add("10", 5));
} catch (error) {
    console.log("Invalid input caught:", error.message);
}
