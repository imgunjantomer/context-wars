# AI Usage & Prompting Log — Context War

## What I built
A web app and API (`POST /api/context-war`) for Problem 1: Context War in the Klymb Vibe Code Hackathon. I built it solo using Next.js (App Router), Tailwind CSS, Zod, and the Gemini API (`@google/genai`), deployed on Vercel.

---

## How I approached it with AI
Instead of asking for the whole project in one prompt, I broke the work into small steps—planning, setup, backend logic, UI, debugging, and testing—so I could understand and fix things along the way.

### 1. Planning the stack
- **What I asked:** I shared the problem rules (case_id, question, ~30 short docs, strict JSON output with `decision` and 1–5 distinct `evidence` IDs) and asked for the simplest free stack that could deploy both the API endpoint and a small demo UI together.
- **Decision:** Went with Next.js (App Router) + Tailwind on Vercel so I wouldn't have to manage separate frontend and backend deployments.

### 2. Project setup & fixes
- Ran into an `npx not recognized` error in VS Code PowerShell, installed Node.js, restarted VS Code, and verified with `node -v`.
- Got an npm naming restriction error because my first folder was named `Context-Wars` (capital letters), so I recreated it as lowercase `context-wars`.
- Installed `zod` for strict JSON validation and `@google/genai` for Gemini.

### 3. Writing the core evaluator (`src/app/lib/evaluator.ts`)
- **What I asked:** Help write the evaluation logic that enforces the problem rules before returning anything:
  - A FINAL policy overrides a DRAFT policy.
  - An OFFICIAL correction overrides an earlier record.
  - One proven disqualifier is enough to mark `ineligible`.
  - Missing evidence or conflicting equal-authority records return `insufficient_info`.
  - Return the smallest possible set of document IDs (1–5 unique IDs only), because extra unrelated docs reduce the score and invalid/duplicate IDs or >5 IDs score 0.
- **Guardrails added:** Deduplicated IDs with `Set`, filtered against the actual input document IDs, capped the array at 5 items with `.slice(0, 5)`, and validated the final output using Zod.

### 4. API route & folder path fix (`src/app/api/context-war/route.ts`)
- While creating the files in VS Code, `lib` ended up inside `src/app/lib` instead of `src/lib`. Instead of moving folders around unnecessarily, I updated the import path in `route.ts` to `@/app/lib/evaluator`.
- Added Zod request validation so malformed payloads return a clean `400` error instead of crashing.

### 5. Building the demo UI (`src/app/page.tsx`)
- Asked for a simple single-page UI where judges (and I) can paste any test JSON payload, hit "Run Evaluation", and see the `decision` badge, minimal evidence ID tags, and raw JSON response.
- Pre-loaded the Nexa campus placement demo case (`D1`–`D5`) so it can be tested immediately on page load.

### 6. Debugging the Gemini API error
- After adding my key in `.env.local` and testing on `http://localhost:3000`, the API returned a `404 NOT_FOUND` saying `models/gemini-2.5-flash` is no longer available to new users and suggesting `models/gemini-3.5-flash-lite`.
- Updated the model string in `src/app/lib/evaluator.ts` to `gemini-3.5-flash-lite` and restarted/retested—worked cleanly after that.

---

## Testing & Verification
- Tested the Nexa demo case locally via the UI and confirmed the API returned `eligible` with the minimal evidence set (`D1`, `D3`, `D5`), ignoring the outdated draft (`D2`) and unrelated notice (`D4`).
- Double-checked that `.env.local` is ignored by `.gitignore` so no API key gets pushed to GitHub.