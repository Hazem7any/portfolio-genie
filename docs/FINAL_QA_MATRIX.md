# Quality assurance — manual and automated evidence register

**Important:** Automated scripts and operator-reported Vercel deployment are real evidence; the cases marked PENDING are **not** claimed as executed. Enter date, tester, environment, screenshot/trace, status and ticket for each case after execution.

| ID | Scenario | Acceptance criteria | Current evidence/status |
|---|---|---|---|
| AT-01 | Run source tests | No failures | PASS: 41/41 via Node 22 in packaging environment; operator previously 34/34 for V43 |
| AT-02 | Build latest patched source | TypeScript & Vite complete | PENDING on Windows for V45; V43 operator previously successful |
| AT-03 | Visit `/` and `/builder` directly after reload | No 404/blank screen | PENDING post-V45; operator reports prior Vercel works |
| AT-04 | Type profile and change theme | No lost fields | PENDING browser acceptance |
| AT-05 | AR/EN RTL/LTR | Navigation and previews switch direction | PENDING browser acceptance |
| AT-06 | AI skills real call | Structured valid skills, no false claims | PENDING provider-backed request on released version |
| AT-07 | AI hero real call | User sees and chooses suggestions; original text preserved | PENDING provider-backed request |
| AT-08 | AI About Me | No invented facts | PENDING content quality review |
| AT-09 | AI project SEO description | Readable result, accurate supplied keywords | PENDING rubric/manual assessment |
| AT-10 | AI invalid key | Specific nonsecret error message; original data intact | PENDING safe test environment |
| AT-11 | AI quota exceeded / offline | Error is legible, existing text intact | PENDING negative test |
| AT-12 | Public GitHub import | Real public repo data imported; empty fields handled | PENDING browser acceptance |
| AT-13 | GitHub invalid user or rate limit | Clear error, no crashes | PENDING negative test |
| AT-14 | Add multiple project photos and CV | Gallery, preview, HTML output load | PENDING browser acceptance |
| AT-15 | Draft save/reload | Same data restored on same browser | PENDING browser acceptance |
| AT-16 | Large draft / storage denied | Useful warning, no unhandled exception | PENDING negative test |
| AT-17 | Export and open standalone HTML | No backend required for viewing, links function | PENDING browser acceptance |
| AT-18 | Theme-specific scrollbar | Colors follow theme and light/dark in exported HTML | static check PASS; actual browser verification PENDING |
| AT-19 | Export-only intro | Intro on exported standalone, not embedded live preview | PENDING browser acceptance |
| AT-20 | Mobile 360/390/440 px | No clipped controls, correct gallery, responsive hero | PENDING visual checks |
| AT-21 | Keyboard & accessibility | Focus order/heading order usable; rerun axe/Lighthouse | PENDING; prior Lighthouse accessibility 98 |
| AT-22 | Lighthouse mobile clean run | Performance trend improved from 59 baseline | PENDING; previous SI 11.1s |
| AT-23 | Console clean | No unexplained runtime errors | PENDING; previous Best Practices warning |
| AT-24 | Root and server `npm audit` | No unresolved high vulnerabilities (or documented accepted exception) | PENDING; previous root audit showed high and moderate |
| AT-25 | Server secret protection | No key in source ZIP/Vite bundle/network response | PENDING production examination; ZIP scanned for secret-like files |
| AT-26 | Per-IP limiter overload | Controlled HTTP 429 after configured threshold | PENDING live integration; local source has instance-local protection |
| AT-27 | Independent fresh install | Unpack source ZIP, install, build, run | PENDING independent device |
| AT-28 | RTL experience and footer on exported HTML | Proper Arabic labels/layout | PENDING browser acceptance |

## Bug log (recorded facts, no fabricated closures)
| Ticket | Symptom | Action/status |
|---|---|---|
| BUG-01 | Lighthouse `NO_FCP` intermittent | HTML startup fallback created previously; not verified resolved; retest clean Incognito |
| BUG-02 | Home Lighthouse Performance 59 | Not resolved/verified; investigate Speed Index, animations and large content |
| BUG-03 | Gemini skills parse failed | Parser improved in V41; 34 earlier test passes; real request check pending |
| BUG-04 | AI local port 4000 EADDRINUSE | Root cause: another backend process already listening; operational workaround documented |
| BUG-05 | Scrollbar fixed purple on exported portfolio | V44 patch merged into V45; source regression test passes; browser check pending |
| BUG-06 | `npm install` reported moderate/high vulnerabilities | Not yet resolved; inspect `npm audit --json` without `--force` |
| BUG-07 | Headings out of sequence | Prior Lighthouse finding; pending exact DOM review and fix |
| BUG-08 | Browser errors on Lighthouse console | Pending browser console capture and triage |

## Test evidence template
```
Test ID:
Version/deployment URL:
Date/time/time zone:
Tester/device/browser:
Setup data:
Expected:
Actual:
Result PASS/FAIL/BLOCKED:
Console screenshot / Lighthouse JSON / video location:
Bug link:
```
