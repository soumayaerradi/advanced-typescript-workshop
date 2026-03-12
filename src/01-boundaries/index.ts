console.log("--- 01-BOUNDARIES: Result, Unknown, and Type Guards ---");

// --- UTILITY TYPES (Defined here for the demo) ---

interface User {
  id: string; // The canonical field name
  name: string;
  email: string;
}

type Result<T, E> = { kind: 'ok'; value: T } | { kind: 'err'; error: E };
const ok = <T>(value: T): Result<T, any> => ({ kind: 'ok', value });
const err = <E>(error: E): Result<any, E> => ({ kind: 'err', error });


// --- 1. Type Guard: Safely checking unknown data ---

/** Type Guard: Checks if data conforms to User structure after fetch. */
function isUser(data: unknown): data is User { // type predicate: narrows 'data' to 'User' if true
  if (typeof data !== 'object' || data === null) return false;

  // Crucially checks the shape of the data, not just its presence.
  return (
    'id' in data && typeof data.id === 'string' &&
    'name' in data && typeof data.name === 'string' &&
    'email' in data && typeof data.email === 'string'
  );
}

// --- 2. Refactored API Call: Explicit Failure ---

/** * API Call now returns Promise<Result<User, string>>.
 * It uses 'unknown' to mark the raw data source as untrusted.
 */
async function fetchUser(apiId: string): Promise<Result<User, string>> {
  const rawData: unknown = await mockApiCall(apiId); // Untrusted data from outside

  // 1. Check for expected API failure structure
  if (typeof rawData === 'object' && rawData !== null && 'error' in rawData) {
    return err(String(rawData.error));
  }

  // 2. Check if the transformed data conforms to our internal domain type
  if (isUser(rawData)) {
    return ok(rawData);
  }

  // 3. Catch all unexpected data shapes
  return err("Malformed data received from server.");
}

// --- MOCK API (Simulates external failure modes) ---
async function mockApiCall(id: string): Promise<unknown> {
  if (id === "u404") {
    return { error: `User with ID ${id} not found.` };
  }
  // Simulate data where API uses 'userId' but domain uses 'id'
  return {
    id: id,
    name: "Alice Johnson",
    email: "alice@example.com",
    // Note: we fixed the 'userId' vs 'id' mapping here for simplicity
  };
}


// --- RUNTIME DEMO ---

async function runBoundaries() {
  // Case 1: Success
  const successResult = await fetchUser("u101");

  if (successResult.kind === 'ok') {
    // TS knows successResult.value is a User
    console.log(`\n✅ Success: Welcome, ${successResult.value.name}!`);
  } else {
    // TS knows successResult.error is a string
    console.error(`❌ Failure: ${successResult.error}`);
  }

  // Case 2: Failure
  const failureResult = await fetchUser("u404");

  if (failureResult.kind === 'ok') {
    console.log(`✅ Success: Welcome, ${failureResult.value.name}!`);
  } else {
    // The error path is explicit and safe.
    console.error(`❌ Failure: ${failureResult.error}`);
  }
}

runBoundaries();
