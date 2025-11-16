console.log("--- 03-DOMAIN: Branded Types, satisfies, and Generics ---");

// --- UTILITY TYPES ---

/** * 1. Branded Type Utility: Used for Nominal Typing.
 * Makes structurally identical types (like two numbers) semantically distinct.
 */
type Brand<T, B extends string> = T & { readonly __brand: B };

// --- BRANDED DOMAIN TYPES ---

type EUR = Brand<number, 'EUR_Amount'>;
type USD = Brand<number, 'USD_Amount'>;

// Factory function to cast/brand an amount.
const toEUR = (n: number): EUR => n as EUR;
const toUSD = (n: number): USD => n as USD;

// --- DOMAIN LOGIC ---

/** * Domain function that only accepts Euros.
 * The compiler now prevents mixing currencies.
 */
function payInEuros(amount: EUR): string {
  return `Paid €${amount.toFixed(2)}. Transaction complete.`;
}

// --- RUNTIME DEMO: Branded Types ---

const myEuros = toEUR(50);
const myDollars = toUSD(50);

console.log("\n--- Currency Branding Demo ---");

// ✅ Success: Correct type passed.
console.log(payInEuros(myEuros));

// payInEuros(myDollars); // <-- Compiler Error!
// Error: Argument of type 'USD' is not assignable to parameter of type 'EUR'.

// ❌ Cannot add them without explicit conversion logic!
// const sum = myEuros + myDollars; // <-- Compiler Error!


// --- 2. The 'satisfies' Keyword ---

interface FeatureConfig {
  name: string;
  enabled: boolean;
  // Optional property
  rolloutPercentage?: number;
}

const defaultFeatureConfig = {
  name: 'InstantCheckout',
  enabled: true,
  rolloutPercentage: 20,
  // Extra unknown property
  // apiKey: 'XYZ' // Compiler Error if 'satisfies' is used!
} as const satisfies FeatureConfig; // Checks type, preserves value shape

console.log("\n--- 'satisfies' Demo ---");
console.log(`Config Name (literal type): ${defaultFeatureConfig.name}`);

// Because 'satisfies' preserves the literal type, we get strict checking here:
if (defaultFeatureConfig.name === 'InstantCheckout') {
  console.log("✅ The name is strictly 'InstantCheckout' (not just string).");
}
// If we tried to access a property that wasn't in the original object,
// TS would complain, even if the FeatureConfig interface allowed it!

// Example of TS catching an illegal state:
const badConfig = {
  name: 123, // Error: Type 'number' is not assignable to type 'string'
  enabled: true
} satisfies FeatureConfig;


// --- 3. Constrained Generics ---
// This directly addresses the "Safer Generics" agenda point.

console.log("\n--- Constrained Generics Demo ---");

// We want a function that can process a list of *any* items...
// ...as long as they have an 'id' property.
interface HasId {
  id: string;
}

/**
 * A generic function constrained to only accept types that "extend" HasId.
 * It can take an array of Users, Products, or Orders, as long as they have an id.
 */
function convertToIdMap<T extends HasId>(items: T[]): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) {
    // This is safe! TS knows 'item.id' exists because of the constraint.
    map.set(item.id, item);
  }
  return map;
}

// Example usage:
const users = [
  { id: 'u1', name: 'Alice' },
  { id: 'u2', name: 'Bob' }
];

const products = [
  { id: 'p1', title: 'Laptop', price: 1000 },
  { id: 'p2', title: 'Mouse', price: 50 }
];

const userMap = convertToIdMap(users);
const productMap = convertToIdMap(products);

console.log(`Created user map with ${userMap.size} items.`);
console.log(`Found product: ${productMap.get('p2')?.title}`);

// const invalidItems = [ { name: "no-id" } ];
// convertToIdMap(invalidItems); // <-- Compiler Error!
// Error: Property 'id' is missing in type '{ name: string; }'.
