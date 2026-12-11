# DEPI + React requirements traceability

Legend: **Implemented** = visible in inspected source or user-reported run; **Evidence pending** = needs demonstration/test; **Documented** = artifact prepared, not independently graded; **Excluded with supervisor approval pending** = not claimed complete.

| Source requirement | Project evidence | Status / pending item |
|---|---|---|
| React + TS + clean reusable components | `src/`, `tsconfig.json`, Vite build operator report | Implemented, final code review pending |
| Hooks + multistep flow | `src/hooks/usePortfolio.ts`; `src/components/builder/` | Implemented, E2E pending |
| React Router navigation | `src/main.tsx`, `src/App.tsx`, `src/pages/Builder.tsx` (`view=preview`), Vercel SPA rewrite | Implemented, hard refresh E2E pending |
| Personas and wireframes | `UX_EVIDENCE.md` | Proposed personas and current-state wireframes; original research and prototype dates remain unverified |
| Readable + SEO-aware project descriptions | `server/src/prompts.ts` / description route | Implemented prompt, actual SEO quality assessment pending |
| About Me derived from coding style | About Me accepts optional self-reported coding-style notes and an optional code excerpt in addition to role/skills/projects | Optional self-reported notes and a user-provided non-sensitive code excerpt are used in the About Me prompt. Automatic inspection of all repository source files is not included |
| GitHub activity | `src/components/builder/GitHubRepoPicker.tsx` | Retrieved public original repository counts, top languages, stars, latest update and import; not complete private contribution analysis |
| TypeScript backend REST API | `server/src/app.ts`, `routes/ai.ts`, `api/` | Implemented, production integration retest pending |
| Docker Compose from shared checklist | Docker setup intentionally omitted from this delivery | **Excluded by engineer decision**, but expressly listed in brief; obtain evaluator confirmation / do not claim Docker tested |
| User stories and acceptance criteria | `FUNCTIONAL_SPEC.md` | Documented; acceptance execution pending |
| Project proposal, plan, Gantt, risk, KPIs, roles | `PROJECT_PLAN.md` | Documented retrospectively from available facts, dates/ownership must be approved |
| Literature review / feedback / rubric | `LITERATURE_AND_FEEDBACK.md` | No invented feedback; actual citations and evaluator feedback still need attaching |
| Stakeholders / functional and nonfunctional reqs | `FUNCTIONAL_SPEC.md` | Documented; verify target thresholds |
| ERD + logical/physical schema | `ARCHITECTURE_AND_DIAGRAMS.md` | Logical IndexedDB model (not SQL); verify store shape with runtime data |
| DFD, use case, sequence, activity, state, class, component, deployment diagrams | `ARCHITECTURE_AND_DIAGRAMS.md` | Draft Mermaid diagrams; render/review for final academic submission |
| Wireframes and mockups; UI guidelines | `UX_EVIDENCE.md` | Guidelines documented; original approved wireframe images pending collection |
| Security/error handling | `server/src/app.ts` + bounded per-process limiter, API validation | Partially met. Public endpoint needs distributed rate limiting before high-traffic use |
| API guide + README + user manual | Root README, `API_REFERENCE.md`, `USER_MANUAL_AR.md` | Prepared; operator installation walkthrough pending |
| Automated tests + bug report + acceptance | 41 automated tests (kept in separate academic QA package) and `FINAL_QA_MATRIX.md` | Automated tests passed here; browser acceptance not verified |
| Deployment link and strategy | Vercel; root README; `DEPLOYMENT_AND_RISKS.md` | Operator reports successful deploy, final smoke-test pending |
| Final report, slides, infographic | Earlier PDFs in project submission materials | Prepared older version; MUST update with new evidence, Docker exclusion, Vercel, current screenshots and track name |
| Video demo | Optional according to DEPI PDF | Not required |

References: React.docx capstone PortfolioGenie brief & integration checklist; Project Documentation_Final(1).pdf sections 1–7, supplied by user. This tracker distinguishes source requirements from verified accomplishments.
