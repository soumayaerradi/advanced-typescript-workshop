import { z } from 'zod';

console.log("--- 04-VALIDATION: Zod and Mapping to Domain Types ---");

// --- 1. UTILITY & DOMAIN TYPES (Recap from Module 3) ---

type Brand<T, B extends string> = T & { readonly __brand: B };
type UserID = Brand<string, 'UserID'>;

// Factory function for branding
const toUserID = (s: string): UserID => s as UserID;

// The clean, internal Domain Model we want
interface UserDomain {
  id: UserID;
  name: string;
  isVerified: boolean;
}

// --- 2. THE ZOD SCHEMA (NOW WITH TRANSFORMATION) ---

// We define a schema that validates the *input* and *transforms* it
// into our desired *output* (the UserDomain model).
const UserDomainSchema = z.object({
  // 1. Validate the raw input
  id: z.string().startsWith('user-', { message: "ID must start with 'user-'" }),
  name: z.string().min(3, { message: "Name must be at least 3 characters" }),
  verified: z.boolean().default(false),
}).transform((data) => {
  // 2. Transform the validated data into our domain model
  return {
    id: toUserID(data.id), // Apply branding
    name: data.name,
    isVerified: data.verified, // Rename property
  };
});


// We no longer need the separate UserDTO type.
// We can infer our domain model directly from the schema's output.
type InferredUserDomain = z.infer<typeof UserDomainSchema>;
// Note: InferredUserDomain is now equivalent to our UserDomain interface.


// --- 3. MAPPING FUNCTION (NO LONGER NEEDED) ---
// The .transform() in the schema has replaced this manual function.

// function mapUserDtoToDomain(dto: UserDTO): UserDomain {
//     return {
//         id: toUserID(dto.id),
//         name: dto.name,
//         isVerified: dto.verified,
//     };
// }

// --- RUNTIME DEMO: Validation and Mapping ---

const goodPayload = {
  id: "user-999",
  name: "Charlie",
  verified: true,
};

const badPayload = {
  id: "admin-123", // Fails validation check
  name: "Al",      // Fails minimum length check
  verified: "yes", // Fails type check
};

console.log("\n--- Validation Demo (Good Payload) ---");
// We now parse directly against the schema that transforms.
const goodResult = UserDomainSchema.safeParse(goodPayload);

if (goodResult.success) {
  // goodResult.data is *already* our final UserDomain object.
  // No mapping function is needed!
  const userDomain = goodResult.data;

  console.log(`✅ Validation Success!`);
  console.log(`Domain Name: ${userDomain.name}`);
  console.log(`Domain ID Type Check: (ID is UserID type)`);
  // Example usage of Branded Type:
  // This function only accepts UserID, which is what we created.
  // userDomain.id is safe!
  fetchUserData(userDomain.id);

} else {
  // This is the explicit error handling path
  console.error("❌ Validation Failed:", goodResult.error.errors.map(e => e.message));
}


console.log("\n--- Validation Demo (Bad Payload) ---");
const badResult = UserDomainSchema.safeParse(badPayload);

if (badResult.success) {
  console.log("Should not happen!");
} else {
  // Explicit error reporting from Zod
  console.error("❌ Validation Failed (Errors):");
  badResult.error.errors.forEach(e => {
    console.error(`- Path: ${e.path.join('.')}, Error: ${e.message}`);
  });
}

// Helper from Module 3
function fetchUserData(id: UserID) {
  // This function requires a UserID, ensuring only validated/branded data enters the core logic.
}
