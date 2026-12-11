import test from "node:test";
import assert from "node:assert/strict";
import { aboutPrompt, aboutSystem } from "../server/src/prompts.ts";
import { suggestAbout } from "../src/services/api.ts";
test("About Me prompt labels manually supplied coding habits honestly", () => {
  const prompt = aboutPrompt("Mona", "Developer", "React", [], "en", "I write reusable components");
  assert.match(prompt, /Self-reported coding style/);
  assert.match(prompt, /I write reusable components/);
  assert.match(aboutSystem, /Never claim to have inspected source code/);
});
test("About Me client transmits optional style notes without saving them as verified facts", async () => {
  const previous = globalThis.fetch;
  try {
    globalThis.fetch = async (_url,opts) => {
      const body = JSON.parse(opts.body);
      assert.equal(body.codingStyle,"Functional reusable components");
      return {ok:true,status:200,json:async()=>({text:"I build interfaces",source:"ai"})};
    };
    const text = await suggestAbout({profile:{name:"Mona",title:"Engineer",skills:"React"},projects:[]},"en","Functional reusable components");
    assert.equal(text,"I build interfaces");
  } finally { globalThis.fetch = previous; }
});
