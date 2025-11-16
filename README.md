# Learning Advanced TypeScript: Safer Code Step by Step

Welcome to the workshop!  
This repository contains the starter code for our hands-on session.  
We will refactor a **"messy" application step-by-step**, introducing **advanced TypeScript patterns** to make it safer, more expressive, and easier to maintain.

---

## 🚀 Workshop Goal

Our goal is to **transform runtime surprises into compile-time feedback**.  
We will refactor our code to:

- ✅ Safely handle boundaries (`unknown`, `Result<T, E>`)
- ⚙️ Model application state (**Discriminated Unions**, `never`)
- 🧩 Encode domain rules (**Branded Types**, `satisfies`)
- 🛡️ Validate external data (**Zod schemas**)

---

## 📦 Project Structure

The `src/` folder contains a 5-step progression.  
Each folder represents a **module of our workshop**.

```
src/
├── 00-start        # The Problem: Our initial, messy, and unsafe code.
├── 01-boundaries   # Solution 1: Implementing unknown, Type Guards, and the Result type.
├── 02-unions       # Solution 2: Refactoring state management with Discriminated Unions.
├── 03-domain       # Solution 3: Using Branded Types and satisfies to encode business logic.
└── 04-validation   # Solution 4: Integrating Zod for runtime validation and transformation.
```

---

## 🛠️ Setup

Clone the repository:

```bash
git clone https://github.com/soumayaerradi/advanced-typescript-workshop
cd advanced-typescript-workshop
```

Install dependencies:

```bash
npm install
```

---

## 🏃‍♀️ How to Run Each Module

You can run the code for each module using the `npm run` scripts defined in `package.json`:

```bash
# Run the initial "messy" code
npm run run:00

# Run the "Boundaries" solution
npm run run:01

# Run the "Unions" solution
npm run run:02

# Run the "Domain" solution
npm run run:03

# Run the final "Validation" solution
npm run run:04
```

---

## 🧪 Running Tests (Optional)

We use **Vitest** for testing.  
You can run any tests you add with:

```bash
npm run test
```

---

Let’s get started! 🎉
