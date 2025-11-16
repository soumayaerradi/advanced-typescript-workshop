console.log("--- 02-UNIONS: Discriminated Unions and Exhaustiveness ---");

// --- UTILITY TYPES ---

/** * Helper function that leverages the 'never' type.
 * If a value reaches this function, it means a state was unhandled,
 * and the compiler will complain before runtime.
 */
function assertNever(x: never): never {
  throw new Error(`Unhandled state: ${JSON.stringify(x)}`);
}

// --- THE DISCRIMINATED UNION ---

/** * The state union models the complete lifecycle of creating an order.
 * The 'kind' property is the discriminant.
 */
type CreateOrderState =
  | { kind: 'idle' }
  | { kind: 'creating'; attemptCount: number }
  | { kind: 'success'; orderId: string }
  | { kind: 'error'; message: string };


// --- STATE HANDLER ---

/** * Uses the switch statement to handle the state exhaustively.
 */
function handleOrderState(state: CreateOrderState) {
  console.log(`\n[State Handler] Current kind: ${state.kind}`);

  switch (state.kind) {
    case 'idle':
      console.log("Waiting for user input.");
      break;

    case 'creating':
      // TS knows only 'creating' has attemptCount
      console.log(`Attempt ${state.attemptCount}: Submitting order...`);
      break;

    case 'success':
      // TS knows only 'success' has orderId
      console.log(`✅ Order Complete! ID: ${state.orderId}`);
      break;

    case 'error':
      // TS knows only 'error' has message
      console.error(`❌ Failed: ${state.message}`);
      break;

    // ** The Exhaustive Check **
    default:
      // If you add a new state (e.g., 'retrying'),
      // the compiler will complain here because the new state is not 'never'.
      return assertNever(state);
  }
}

// --- RUNTIME DEMO ---

const initialState: CreateOrderState = { kind: 'idle' };
handleOrderState(initialState);

const loadingState: CreateOrderState = { kind: 'creating', attemptCount: 1 };
handleOrderState(loadingState);

const errorState: CreateOrderState = { kind: 'error', message: "Validation failed on the server." };
handleOrderState(errorState);

const successState: CreateOrderState = { kind: 'success', orderId: "ID-8798-ABC" };
handleOrderState(successState);

// ** Interactive Moment Example **
// Uncomment the line below, add a 'retrying' state to CreateOrderState,
// and watch the compiler error guide you to fix the handler above!
// const newState: CreateOrderState = { kind: 'retrying', waitTime: 5 };
// handleOrderState(newState);
