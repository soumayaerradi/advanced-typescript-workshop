// @ts-nocheck
// This file is designed to be messy and potentially unsafe (or use 'any')

console.log("--- 00-START: Messy, Unsafe Code ---");

/** * Problem 1: Unsafe API Call. Returns any, relying on runtime checks (or crashes).
 */
async function fetchUser(id) {
  console.log(`[API Call] Fetching user: ${id}`);
  if (id === "u404") {
    return null; // Will crash the caller if they assume data is present
  }
  // Assume this comes from an external API, possibly malformed.
  return {
    userId: id,
    userName: "Alice Johnson",
    role: "admin",
    // Notice 'id' is called 'userId' here, creating mapping problems.
  };
}

/** * Problem 2: Flag Soup for State Management.
 */
let isCreating = false;
let success = false;
let message = ""; // Stores error message OR order ID (mixed purpose)

function processOrderCreation(data) {
  isCreating = true;
  console.log(`[State] Starting creation for data: ${data}`);

  try {
    // Assume some risky async work happens here...
    if (data.includes("FAIL")) {
      throw new Error("API timeout or validation error.");
    }

    success = true;
    message = "Order-XYZ-987"; // Order ID stored in a generic message string
    isCreating = false;

  } catch (e) {
    success = false;
    message = e.message;
    isCreating = false;
  }
}

/**
 * Problem 3: Loose Domain Types. Mixing currencies or IDs.
 */
function processPayment(amount, sourceCurrency, targetCurrency) {
  if (sourceCurrency === targetCurrency) {
    // Everything is fine, right? We just rely on string matching.
    console.log(`[Payment] Processing ${amount} in ${sourceCurrency}.`);
    return amount;
  } else {
    // Implicit conversion logic here...
    console.log(`[Payment] Converting ${sourceCurrency} to ${targetCurrency}.`);
    return amount * 1.1; // Magic conversion rate!
  }
}

// --- Run the messy code ---

async function runStart() {
  // Problem 1 demo
  const user = await fetchUser("u101");
  // This is unsafe: if user is null/undefined, this crashes at runtime.
  // console.log(`Welcome, ${user.userName.toUpperCase()}`);

  // Problem 2 demo
  processOrderCreation("ITEM-1");
  console.log(`\n[Status Check] Creating: ${isCreating}, Success: ${success}, Detail: ${message}`);

  // Problem 3 demo - easy to mix up
  const usdAmount = 100;
  const eurAmount = 100;

  // Semantic error: We add two amounts but assume they are the same currency
  // The payment function doesn't actually stop this.
  const totalAmount = usdAmount + eurAmount;
  console.log(`\n[Loose Domain] Total: ${totalAmount}.`);
  processPayment(totalAmount, "EUR", "EUR");
}

runStart();
