# Production deployment and security review

## Verified vs unverified
- Operator provided Vercel CLI output showing project `haxem1/portfolio-genie` ready on `https://portfolio-genie-ruddy.vercel.app` on 2026-11-23. This is deployment evidence, not a guarantee every feature was tested in the current patch.
- Root `npm run build` and 34/34 tests succeeded for earlier V43 on the operator's Windows machine; current V45 still needs operator build.
- `GEMINI_API_KEY` is read on backend only. Never put it in Vite `VITE_*` variables or frontend environment.

## Current deployment design
Vercel Vite static `dist` and API functions mount `server/src/app.ts`; `/api/...` paths remain API paths; other paths rewrite to index HTML. The same Express app is used for local development with `server/src/index.ts`. Vercel project environment variables store `GEMINI_API_KEY` and `AI_MODEL`; updates require redeploy.

## Security improvements shipped in V45
1. JSON response hardening on Express API: `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Cache-Control: no-store`, Permissions Policy.
2. Similar safe baseline response headers on Vercel static responses (not a substitute for a tested CSP).
3. Existing JSON body size limit (20 KB), length-bounded prompt fields and typed error mappings retained.
4. Existing per-IP in-memory 20 requests/minute throttle now bounds memory usage, adds `Retry-After`; **not shared between Vercel instances**.
5. Selected-theme scrollbar style from V44 integrated into generated HTML.
6. Valid `/robots.txt` static file included.

## Explicit risks requiring work before public high-traffic launch
- The in-process limiter is NOT a global rate limit, and Vercel serverless instances may scale independently. Configure managed WAF/rate limits or shared rate store and Google API quotas/alerts.
- Full CSP/HSTS/COOP/Trusted Types can require compatibility testing with inline scripts, builder preview, external fonts, standalone portfolio HTML. Do not add strict directives blindly; validate with deployed pages, preview iframe, and export.
- Dependency scanning: user reported high and moderate vulnerabilities after npm install. Run `npm audit --json` (frontend and backend) and fix only identified dependencies with verified updates; don't claim vulnerability-free.
- No user accounts: no server-stored portfolios or role-based access control. This is intentional scope.
- Gemini prompt can process personal details entered by user; document third-party processing in privacy statement before public rollout.
- Browser draft storage has finite quota, can be cleared, and is per browser/origin.

## Smoke tests after Vercel publish
1. `https://portfolio-genie-ruddy.vercel.app/` returns HTML page.
2. `/builder` direct reload returns UI.
3. `/api/health` returns status ok; `/api/ai/status` returns configured boolean (not proof of valid key).
4. Make a real AI request through interface and inspect no server secret appears in frontend network response.
5. Download and open sample exported HTML; check dark/light palette and local links.
6. Use clean Lighthouse mobile report, save screenshots and raw JSON for DEPI evidence.

## Deliberate exclusion
Docker/Compose is NOT part of current chosen Vercel runtime. The React capstone common checklist mentions Docker Compose. This exclusion must be approved by the relevant academic authority; engineer preference alone does not change the printed rubric.
