import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
test("exported portfolio scrollbar uses theme variables rather than fixed builder colors", () => {
  const source = read("src/utils/exportHtml.ts");
  assert.match(source,/--pg-scroll-accent/);
  assert.match(source,/--mp-accent/);
  assert.match(source,/MutationObserver/);
  assert.doesNotMatch(source,/scrollbar-color:#8858ea/);
});
test("site is deployable as a single Vercel app without rewriting API endpoints to HTML", () => {
  const config = JSON.parse(read("vercel.json"));
  assert.ok(config.rewrites.some(rule => rule.source.includes("?!api/")));
  assert.equal(config.outputDirectory,"dist");
});
test("API disables x-powered-by and sets no-store and nosniff", () => {
  const app = read("server/src/app.ts");
  assert.match(app,/app.disable\("x-powered-by"\)/);
  assert.match(app,/Cache-Control/);
  assert.match(app,/nosniff/);
});
test("Gemini API key cannot be read by client source code", () => {
  const api = read("src/services/api.ts");
  assert.doesNotMatch(api,/process\.env\.GEMINI_API_KEY/);
  const ignore = read(".gitignore");
  assert.match(ignore,/server\/\.env/);
});
test("in-memory API throttling has bounded entries and a retry hint", () => {
  const routes = read("server/src/routes/ai.ts");
  assert.match(routes,/MAX_KEYS/);
  assert.match(routes,/Retry-After/);
});
