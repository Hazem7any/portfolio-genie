# API reference (React app's Express backend)

Base path `/api`. Requests for AI generation are JSON; run Vercel functions under the same origin in production. Gemini key stays on the backend.

| Endpoint | Verb | Main input | Expected successful response | Failure modes |
|---|---|---|---|---|
| `/api/health` | GET | none | `{ "status":"ok" }` | 5xx if runtime down |
| `/api/ai/status` | GET | none | `{available,mode,provider,model}` | `available: true` **does not verify model/key** |
| `/api/ai/description` | POST | `title`, `description` (required), `tech`, `lang` | `{text,source:"ai"}` | 400 empty description, 503 no key, 401 auth, 429 quota, 404 model, 504 timeout, 502 provider |
| `/api/ai/about` | POST | `name`, `title`, `skills`, `projects:[{title,tech}]`, optional `codingStyle` (400 chars), optional `codeSample` (2400 chars), `lang` | `{text,source:"ai"}` | 400 insufficient content and mapped AI failures |
| `/api/ai/skills` | POST | `field`, `title`, `existing: string[]`, `lang` | `{skills:[{name,category}],source:"ai"}` | 400 no profession, 502 unparseable, other AI errors |
| `/api/ai/hero` | POST | `name`, `field`, `title`, `skills`, `projects`, `headline`, `intro`, `lang` | `{text: "{\"headline\":...,\"intro\":...}",source:"ai"}` | 400 missing context, 502 format, other AI errors |

`lang` is `ar` or `en`. Body parser max size: **20 KB**. Server truncates individual text values and limits project arrays. Incomplete or incorrect requests return error JSON rather than fabricated AI suggestions. `/api/ai/status` is intentionally public and does not reveal credentials.

**Security:** provider requests are outbound to `generativelanguage.googleapis.com` using `x-goog-api-key`; no secret goes to frontend. The per-IP in-memory rate guard is per-instance only and insufficient as a global limit on Vercel. Set API quotas, alerts, and managed rate limits before broad public use. No server-side storage of incoming profile content is intended.

Example response for status:
```json
{"available":true,"mode":"gemini-key-present-not-verified","provider":"gemini","model":"configured-model-id"}
```

Example POST description (do not place API key in the request):
```bash
curl -X POST https://portfolio-genie-ruddy.vercel.app/api/ai/description -H 'Content-Type: application/json' -d '{"title":"Library app","description":"A site that lets readers search available books","tech":"React","lang":"en"}'
```
