import test from "node:test";
import assert from "node:assert/strict";
import {parseSuggestedSkills} from "../server/src/parseSkills.ts";
test("plain Gemini format",()=>assert.deepEqual(parseSuggestedSkills("Figma|Tools\nPrototyping|Creative",[]),[{name:"Figma",category:"Tools"},{name:"Prototyping",category:"Creative"}]));
test("bullets and numbered markdown are handled",()=>assert.deepEqual(parseSuggestedSkills("1. **Adobe Illustrator**|**Tools**\n- User Research | Core",[]).map(v=>v.name),["Adobe Illustrator","User Research"]));
test("JSON skills response is handled",()=>assert.equal(parseSuggestedSkills(JSON.stringify({skills:[{name:"SQL",category:"Technical"}]}),[])[0].name,"SQL"));
test("existing and duplicate skills removed",()=>assert.equal(parseSuggestedSkills("Figma|Tools\nfigma|Tools\nSQL|Technical",["Figma"]).length,1));
test("unsupported categories are rejected rather than invented",()=>assert.equal(parseSuggestedSkills("Python|Mystery\nOther|Core",[]).length,1));
test("unstructured text cannot be passed as valid suggestions",()=>assert.deepEqual(parseSuggestedSkills("Here are some suggestions about your career",[]),[]));
