# Development Rules & Protocol

## Mandatory Approval Gates

As an AI assistant pair-programming on this project, you must adhere strictly to the following rules:

1. **Package Management & Dependencies:**
   - **MUST PAUSE AND ASK** for explicit user approval before installing any `npm` packages or modifying `package.json`.
   - Present the proposed package list, versioning, and rationale before running any installation commands.

2. **API Functions & Backend Endpoints:**
   - **MUST PAUSE AND ASK** for explicit user approval before creating or modifying API route handlers (e.g., `app/api/*`), Gemini API integration functions, or server actions.
   - Outline the endpoint design, request/response contracts, and error handling strategies for review prior to implementation.

3. **Configuration & Environment Settings:**
   - **MUST NOT ASSUME** configuration settings without confirmation.
   - Seek explicit approval on Next.js config (`next.config.js` / `next.config.ts`), Tailwind configuration (`tailwind.config.js` / `postcss.config.js`), TypeScript configurations (`tsconfig.json`), and environment variables (`.env.local`).

4. **Code Quality & Architecture:**
   - Follow Next.js App Router conventions (keep client components minimal with `"use client"`, leverage Server Components where appropriate).
   - Ensure clean modular separation between UI components, extraction services, OCR workers, and LLM clients.
   - Preserve all documentation, types, and comments.
