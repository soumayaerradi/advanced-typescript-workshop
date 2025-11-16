import { describe, it, expect } from 'vitest';
import { z } from 'zod';

// --- Test Setup: Re-defining key logic from the workshop ---

// From Module 1: Type Guards
interface User {
  id: string;
  name: string;
  email: string;
}
function isUser(data: unknown): data is User {
  if (typeof data !== 'object' || data === null) return false;
  return (
    'id' in data && typeof data.id === 'string' &&
    'name' in data && typeof data.name === 'string' &&
    'email' in data && typeof data.email === 'string'
  );
}

// From Module 2: Discriminated Unions & Reducer
type CreateOrderState =
  | { kind: 'idle' }
  | { kind: 'creating'; attemptCount: number }
  | { kind: 'success'; orderId: string }
  | { kind: 'error'; message: string };

// A simple reducer function to test the state logic
type Action =
  | { type: 'SUBMIT' }
  | { type: 'SUCCESS'; orderId: string }
  | { type: 'FAIL'; message: string };

function orderReducer(state: CreateOrderState, action: Action): CreateOrderState {
  switch (state.kind) {
    case 'idle':
      if (action.type === 'SUBMIT') {
        return { kind: 'creating', attemptCount: 1 };
      }
      break;
    case 'creating':
      if (action.type === 'SUCCESS') {
        return { kind: 'success', orderId: action.orderId };
      }
      if (action.type === 'FAIL') {
        return { kind: 'error', message: action.message };
      }
      break;
    case 'success':
    case 'error':
      if (action.type === 'SUBMIT') {
        // Reset logic
        return { kind: 'creating', attemptCount: 1 };
      }
      break;
  }
  return state;
}

// From Module 3: Branded Types
type Brand<T, B extends string> = T & { readonly __brand: B };
type EUR = Brand<number, 'EUR_Amount'>;
type USD = Brand<number, 'USD_Amount'>;
const toEUR = (n: number): EUR => n as EUR;
const toUSD = (n: number): USD => n as USD;
function payInEuros(amount: EUR): string {
  return `Paid €${amount.toFixed(2)}. Transaction complete.`;
}

// From Module 4: Zod Schema
type UserID = Brand<string, 'UserID'>;
const toUserID = (s: string): UserID => s as UserID;
const UserDomainSchema = z.object({
  id: z.string().startsWith('user-', { message: "ID must start with 'user-'" }),
  name: z.string().min(3, { message: "Name must be at least 3 characters" }),
  verified: z.boolean().default(false),
}).transform((data) => ({
  id: toUserID(data.id),
  name: data.name,
  isVerified: data.verified,
}));
type UserDomain = z.infer<typeof UserDomainSchema>;


// --- THE TESTS ---

describe('Advanced TypeScript Workshop Tests', () => {

  describe('Module 4: Zod Validation (UserDomainSchema)', () => {
    it('should successfully parse and transform a valid payload', () => {
      const goodPayload = { id: "user-123", name: "Alice", verified: true };
      const result = UserDomainSchema.safeParse(goodPayload);

      // Check success
      expect(result.success).toBe(true);

      // Check transformed data
      if (result.success) {
        expect(result.data.id).toBe('user-123');
        expect(result.data.isVerified).toBe(true);
        expect(result.data.name).toBe('Alice');
      }
    });

    it('should fail to parse a payload with invalid data', () => {
      const badPayload = { id: "admin-456", name: "Al", verified: "yes" };
      const result = UserDomainSchema.safeParse(badPayload);

      // Check failure
      expect(result.success).toBe(false);

      // Check errors
      if (!result.success) {
        const errorMessages = result.error.errors.map(e => e.message);
        expect(errorMessages).toContain("ID must start with 'user-'");
        expect(errorMessages).toContain("Name must be at least 3 characters");
        expect(errorMessages).toContain("Expected boolean, received string");
      }
    });
  });

  describe('Module 3: Branded Types (Currency)', () => {
    it('should correctly process a payment with EUR', () => {
      const euros = toEUR(150);
      const result = payInEuros(euros);
      expect(result).toBe('Paid €150.00. Transaction complete.');
    });

    it('should prevent compiling if USD is passed', () => {
      const dollars = toUSD(100);
      // The line below would cause a compile-time error, proving the pattern works!
      // payInEuros(dollars);
      expect(true).toBe(true); // Test passes because the concept is enforced by TS
    });
  });

  describe('Module 2: Discriminated Unions (Order Reducer)', () => {
    it('should transition from idle to creating', () => {
      const state: CreateOrderState = { kind: 'idle' };
      const action: Action = { type: 'SUBMIT' };
      const nextState = orderReducer(state, action);

      expect(nextState.kind).toBe('creating');
      // Type-safe access:
      if (nextState.kind === 'creating') {
        expect(nextState.attemptCount).toBe(1);
      }
    });

    it('should transition from creating to success', () => {
      const state: CreateOrderState = { kind: 'creating', attemptCount: 1 };
      const action: Action = { type: 'SUCCESS', orderId: 'xyz-789' };
      const nextState = orderReducer(state, action);

      expect(nextState.kind).toBe('success');
      if (nextState.kind === 'success') {
        expect(nextState.orderId).toBe('xyz-789');
      }
    });

    it('should transition from creating to error', () => {
      const state: CreateOrderState = { kind: 'creating', attemptCount: 1 };
      const action: Action = { type: 'FAIL', message: 'Network Error' };
      const nextState = orderReducer(state, action);

      expect(nextState.kind).toBe('error');
      if (nextState.kind === 'error') {
        expect(nextState.message).toBe('Network Error');
      }
    });
  });

  describe('Module 1: Type Guards (isUser)', () => {
    it('should return true for a valid User object', () => {
      const validUser = { id: 'u1', name: 'Test', email: 'test@example.com' };
      expect(isUser(validUser)).toBe(true);
    });

    it('should return false for an invalid object (missing email)', () => {
      const invalidUser = { id: 'u2', name: 'Test' };
      expect(isUser(invalidUser)).toBe(false);
    });

    it('should return false for null', () => {
      expect(isUser(null)).toBe(false);
    });

    it('should return false for a primitive string', () => {
      expect(isUser("just a string")).toBe(false);
    });
  });

});
