# Functional and non-functional specification

## Problem, users and scope
Many students and junior professionals have project work but lack a concise presentable portfolio and don't want to write HTML. Main persona: student developer with public GitHub repositories; secondary persona: non-developer creative/professional with manual projects. Stakeholders: end user, mentor/evaluator, development team, Google Gemini and GitHub as external service providers. No login, subscription or cloud synchronization in this release.

## User stories with acceptance criteria
1. As a first-time user I choose a template. **AC**: theme appears in preview and in downloaded file; switching does not erase authored profile/projects.
2. As a user I add my role, name, contact links, photo and CV. **AC**: fields display on preview, optional values handled, bad or empty links do not become executable script URLs.
3. As a user I add multiple projects with screenshots. **AC**: projects render in order, cover/gallery responds to arrows, downloaded HTML preserves media.
4. As a developer I import a public repo. **AC**: only publicly visible repos returned by GitHub can be selected; missing description/language displays gracefully; the fetched public repository summary includes top languages, stars and latest update; errors/rate limits are explicit.
5. As a user I request AI copy. **AC**: requests use server-held key, show understandable errors, do not silently replace text, never claim unprovided experiences. About Me can use optional user-reported coding style and a user-selected non-sensitive code excerpt.
6. As a user I edit About Me and experience. **AC**: updates propagate to preview and HTML export; the existing mobile preview tab navigates through React Router without an extra review-step button; empty optional sections are handled gracefully.
7. As a user I save my draft. **AC**: after reload, browser data returns where possible. The UI must not claim multi-device sync.
8. As a user I download the HTML. **AC**: it opens locally, has matching theme/scrollbar, intact navigation and intro only on exported standalone opening.
9. As a mobile visitor I browse. **AC**: no horizontal scrolling or controls cut off at 360, 390, 440 px, reduced motion respected where supported.

## Nonfunctional requirements (targets, not achieved claims)
- Performance: aim for mobile Lighthouse 85+ repeatably in clean environment, while avoiding design regressions. Operator's prior score: 59, SI 11.1s; no verified improvement claim.
- Accessibility: heading hierarchy, keyboard focus, labels, contrast and touch targets; prior 98 report had heading order warning.
- Security: server-side secret; JSON max 20 KB; input length bounds; error codes; per-process throttle only; reduce provider abuse with shared throttling or WAF.
- Reliability: show errors for missing AI key, invalid response, network failure and no persisted storage; keep manually written input.
- Portability: one HTML download that opens without backend for static portfolio content; remote fonts/images may still need internet.
- Privacy: local drafts and optional outgoing Gemini requests described honestly.

## Explicitly out of scope
Accounts, private GitHub OAuth, cloud drafts, paid billing, server-based contact emails, database server, and Docker deployment (decided by supervisor, subject to evaluator acceptance).
