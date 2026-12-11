# Planning, roles, risks and KPIs

## Project proposal
**Problem:** People new to software and related professions struggle to turn varied experiences into a strong, easy-to-maintain portfolio.
**Proposed solution:** A guided multilingual portfolio builder with theme selection, public GitHub import, AI text suggestions, live preview, browser draft storage and portable HTML download.
**Scope:** Frontend React/TS, Express AI JSON API, Vercel hosting. No private account or cloud synchronization.

## Team responsibilities (working plan; confirm with members)
| Team member | Role | Responsibilities |
|---|---|---|
| Hazem Hany | Leader/fullstack | Integration, application architecture, production release |
| Menna Khalifa | Frontend/AI integration | Interface implementation, editor, AI client integration |
| Youssef Baligh | UX/documentation | Personas, wireframes, user journey, report |
| Karim | QA/documentation | Testing scenarios, bug records, academic QA |

## Milestone plan
The DEPI brief sets implementation by **2026-11-30**, final presentation/testing/report by **2026-12-04**. Do not fabricate historical start/end dates. Forward-looking plan:
```mermaid
gantt
    title Remaining DEPI closeout (planning proposal, not historical record)
    dateFormat YYYY-MM-DD
    section QA
    Security dependency review :2026-11-24,2d
    Browser E2E and AI acceptance :2026-11-24,4d
    Performance fix and retest :2026-11-25,4d
    section Documentation
    Diagram and requirements validation :2026-11-24,5d
    Report and slides synchronization :2026-11-28,5d
    section Submission
    Implementation checkpoint :milestone, 2026-11-30,0d
    Final rehearsal and presentation :2026-12-02,2d
    Final DEPI checkpoint :milestone, 2026-12-04,0d
```

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Gemini API key invalid, quota reached, service outage | AI unavailable | clear error states, no replacement without approval, demo fallback with manual writing |
| Public endpoint abused | cost/quota depletion | shared throttling/WAF or restricted demo access, monitor provider quota; in-memory limiter is not enough |
| Browser storage cleared | lost drafts | warn user, export backup HTML; no claim of cloud storage |
| Large media in drafts | quota and slow load | test and enforce sensible size/quantity guidelines |
| Layout regressions | poor mobile UX | mobile test matrix and screenshot comparisons |
| Dependency vulnerability | exploitation risk | root/server `npm audit`, targeted upgrade, rerun tests |
| External GitHub API rate limit | import unavailable | explain limit, allow manual project entry |
| Academic Docker requirement conflict | evaluation risk | obtain signed/written acknowledgment; document intentional exclusion |

## KPIs (proposed targets, no fabricated results)
- Build success on clean install: 100% for release candidate.
- Functional walkthrough pass: 100% of critical scenarios in `FINAL_QA_MATRIX.md`.
- AI error behavior: 100% of tested failures preserve prior manual text.
- Lighthouse mobile performance: strive for >=85 after measured optimization; current earlier baseline 59.
- Automated tests: all passing (41/41 checked in packaging environment), and operator run confirmation.
- Initial route availability: home, builder and API health/status pass on final Vercel URL.
