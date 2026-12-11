# Portfolio Genie — User and Developer Guide

**Scope:** React/TypeScript/Vite front-end, Express JSON API for Gemini, public GitHub API reading, browser IndexedDB draft persistence, standalone HTML portfolio export. Current Vercel deployment: https://portfolio-genie-ruddy.vercel.app

## What the application actually does
Users choose one of eight visual themes, complete a guided profile/projects/experience/about flow, use optional Gemini-written suggestions, analyze and import retrieved public GitHub repositories, preview the portfolio and download a standalone HTML page. The final HTML is separate from the builder; its scrollbars use the selected theme palette. Drafts live in the user's browser and **are not cloud-synced**. The portfolio contact form opens the visitor's email client; it **does not** send email from a server. AI content must be reviewed by its user and cannot claim unprovided achievements.

## Requirements
Node.js 22.12+ or Node.js 24 (recommended), npm, modern browser; internet for Gemini and public GitHub. Gemini API key is required **only** for AI functionality and belongs on the server. Docker is not required for current deployment and is outside the adopted scope per project supervision; it appears in the original shared React capstone checklist and needs instructor acknowledgment if strict grading applies.

## Local setup
```
cd portfolio-genie
npm ci
cd server
npm ci
cp .env.example .env   # Windows PowerShell: Copy-Item .env.example .env
```
Edit **server/.env** to set `GEMINI_API_KEY` and valid `AI_MODEL`. Never commit, upload, paste or package `.env`.

Open two terminals:
```
cd portfolio-genie/server
npm run dev
```
```
cd portfolio-genie
npm run dev
```
Open Vite's printed local URL (normally http://localhost:5173). Vite proxies `/api` to Express port 4000. `npm run build && npm run preview` provides the production-style front-end locally (normally port 4173); keep the API server running separately.

## Quality gates
```
npm run build
npm --prefix server run build
npm audit
npm --prefix server audit
```
The existing automated suite passed 41/41. The test sources are included in the `tests/` folder of this repository. From the project root, run `node --experimental-transform-types --disable-warning=ExperimentalWarning --test tests/*.test.mjs`. Frontend TypeScript checks and backend compilation passed in the reviewed archive. The complete Vite production build and browser acceptance must be verified with dependencies installed for the target operating system. `npm audit` previously reported one high and one moderate vulnerability. Do **not** blindly execute `npm audit fix --force`.

## Vercel deployment
This repository already includes `vercel.json` and `api/` Node functions that mount the Express app. Run from the project root `vercel` for a preview or `vercel --prod` for production. In Project Settings → Environment Variables set `GEMINI_API_KEY` (and `AI_MODEL` if applicable) for the intended environment, then redeploy. Confirm `/api/ai/status` and send one real request through the editor. The `/api/ai/status` endpoint checks only whether the key exists, **not** whether it can successfully call Gemini. Never add a `VITE_` prefix to Gemini's secret key.

## Routes and functions
- `/` home; `/builder` guided builder; `?view=preview` selects the mobile preview tab; fallback React Router route for unknown paths.
- `GET /api/health` checks the Express API process.
- `GET /api/ai/status` reports whether a configured key is present, without exposing its value.
- `POST /api/ai/description` improves a supplied project description.
- `POST /api/ai/about` suggests an About Me based on supplied profile, projects and optional coding style notes or a user-selected code excerpt.
- `POST /api/ai/skills` provides optional categorized skills, not verified user abilities.
- `POST /api/ai/hero` suggests editable headline and intro.

See [API_REFERENCE.md](docs/API_REFERENCE.md), [USER_MANUAL_AR.md](docs/USER_MANUAL_AR.md), [FINAL_QA_MATRIX.md](docs/FINAL_QA_MATRIX.md), [REQUIREMENTS_TRACEABILITY.md](docs/REQUIREMENTS_TRACEABILITY.md).

## Privacy and limitations
Portfolio drafts stay in IndexedDB/localStorage on the browser; storage may disappear if cleared and is not synchronized across devices. Content sent to Gemini goes to Google's API via the back end and should not contain secrets; optional code excerpts are sent only when requesting an About Me suggestion. Public repositories are read through GitHub public endpoints; private repository support isn't included. Rate limits in this build are **per process instance**, not durable across serverless instances; a shared rate limiter/WAF is recommended before a public high-traffic launch. HTTPS/security headers need validation on the final deployed response. No authentication or billing features are included.

## Contribution and ownership
Members: Hazem Hany (leader/fullstack), Menna Khalifa (frontend and AI integration), Youssef Baligh (UI/UX and documentation), Karim (QA/documentation). Roles describe the working plan; actual contributions should be supported by demonstrations or project records.
