import test from 'node:test';
import assert from 'node:assert/strict';
import { parseHeroCopy } from '../server/src/parseHero.ts';
import { heroPrompt, heroSystem } from '../server/src/prompts.ts';
import { suggestHero, AiServiceError } from '../src/services/api.ts';
const portfolio = {profile:{name:'Mona',specialty:'design',title:'UI Designer',skills:'Figma, User research',headline:'',intro:''},projects:[{id:'1',title:'Booking app',tech:'Figma',description:'Designed a booking flow'}],about:'',theme:'aurora'};
async function withFetch(fake,fn){const old=globalThis.fetch;globalThis.fetch=fake;try{return await fn();}finally{globalThis.fetch=old;}}
function response(status,data){return {ok:status>=200&&status<300,status,json:async()=>data};}
test('hero prompt uses user facts and avoids inventing experience',()=>{
 const prompt=heroPrompt('Mona','design','UI Designer','Figma',[{title:'Booking app',tech:'Figma',description:'Booking flow'}],'','','en');
 assert.match(prompt,/Booking app/); assert.match(prompt,/Figma/); assert.match(heroSystem,/No invented achievements/);
});
test('hero parser accepts validated JSON and fenced JSON',()=>{
 const input='{ "headline":"Meaningful design", "intro":"I design clear interfaces" }';
 assert.deepEqual(parseHeroCopy(input),{headline:'Meaningful design',intro:'I design clear interfaces'});
 assert.deepEqual(parseHeroCopy('```json\n'+input+'\n```'),parseHeroCopy(input));
});
test('hero parser refuses missing or huge suggestions',()=>{
 assert.equal(parseHeroCopy('hi'),null);
 assert.equal(parseHeroCopy('{"headline":"OK"}'),null);
 assert.equal(parseHeroCopy(JSON.stringify({headline:'X'.repeat(151),intro:'Short'})),null);
});
test('hero suggestions use server API and preserve inputs until user applies',async()=>{
 await withFetch(async(url,options)=>{
  assert.equal(url,'/api/ai/hero');const body=JSON.parse(options.body);
  assert.equal(body.field,'design');assert.equal(body.title,'UI Designer');assert.equal(body.projects[0].title,'Booking app');
  return response(200,{source:'ai',text:JSON.stringify({headline:'Designing with purpose',intro:'I design accessible experiences'})});
 }, async()=>{
  assert.deepEqual(await suggestHero(portfolio,'en'),{headline:'Designing with purpose',intro:'I design accessible experiences'});
  assert.equal(portfolio.profile.headline,'');
 });
});
test('hero client rejects non-AI or invalid responses',async()=>{
 for(const reply of [{source:'fallback',text:'{}'},{source:'ai',text:'not json'},{source:'ai',text:JSON.stringify({headline:'',intro:'Hello'})}]){
  await withFetch(async()=>response(200,reply),async()=>assert.rejects(()=>suggestHero(portfolio,'en'),err=>err instanceof AiServiceError));
 }
});
