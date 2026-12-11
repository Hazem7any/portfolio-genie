# Portfolio Genie — Automated Testing Report

**Project:** Portfolio Genie — AI-Powered Portfolio Builder  
**Academic context:** DEPI Graduation Project  
**Date:** 23 November 2026  
**Test runner:** Node.js built-in `node:test` with native TypeScript transform  
**Execution environment:** Node.js v22.16.0, Linux container (local verification)  
**Result:** **23 tests passed / 0 failed**

## Purpose
These automated tests validate core deterministic business logic and AI request-handling paths without consuming a Gemini API quota or requiring an internet connection. Existing application UI, routes, portfolio output, and backend implementation were not changed.

## Test Inventory
| File | Tests | Verification scope |
| --- | ---: | --- |
| `tests/skills.test.mjs` | 6 | Field-specific categories, custom groups, generic fallback, suggested category mapping, sanitization, specialty options |
| `tests/prompts.test.mjs` | 4 | Description inputs, Arabic prompt selection, About Me facts, career skill prompt format |
| `tests/ai-client.test.mjs` | 7 | Description and About requests, rejection of fake or empty answers, network outage, error mapping, valid and invalid skill responses |
| `tests/gemini-server.test.mjs` | 6 | Missing API key, model identifier validation, Gemini request/response, provider status mapping, empty output, timeout handling |
| **Total** | **23** | **23 passed; 0 failed** |

## Execution Instructions
Run from the main project directory after replacing the patch files:

```powershell
cd D:\portfolio-genie
npm test
```

A successful run ends with `# tests 23`, `# pass 23`, and `# fail 0`. Node.js 22+ is required for the `--experimental-transform-types` flag; Node.js 24 is supported. No extra npm package is introduced by this patch.

## Evidence and Methodology
- The test source files import the project's real TypeScript modules rather than duplicating their core logic.
- Tests simulate `fetch` responses to verify deterministic client/server behavior; **no real Gemini key was used**.
- Each test file executes in its own Node test worker. Temporarily replaced global `fetch` and environment variables are restored.
- The original runner output is included in `docs/TEST_RUN_NODE22.txt`.
- Frontend successful production build and live-feature checks were previously reported by the project owner. These are separate from this automated test run.

## Scope and Remaining Quality Work
These unit-level tests do not yet cover IndexedDB persistence in a real browser, the complete multi-step Builder UI, the exported portfolio's DOM interactions, runtime browser accessibility, or full end-to-end scenarios. These require browser-driven testing or user acceptance checks. A test passing does not independently establish performance or Docker deployment success.

## Findings
No failing assertions were observed in this test run. Errors during test authoring were corrected before the final clean run; the included evidence records the final run. The patch changes only the root `package.json` test script and adds the `tests` and `docs` files. Existing application implementation remains unchanged.
