import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeChatMessage,chatHistoryFor,isChatSubmitKey,fitChatPayload} from '../src/utils/chatInput.ts';
test('normal chat accepts one letter, greetings and statements without a question mark',()=>{
 for(const x of ['ه','hi','تمام','React','I want to add a project'])assert.equal(normalizeChatMessage(x),x);
 assert.equal(normalizeChatMessage('  \n '),'');assert.equal(normalizeChatMessage('a'.repeat(900)).length,700);
});
test('Enter sends, Shift+Enter adds newline and IME composition is not submitted',()=>{
 assert.equal(isChatSubmitKey('Enter',false,false,13),true);
 assert.equal(isChatSubmitKey('Enter',true,false,13),false);
 assert.equal(isChatSubmitKey('Enter',false,true,13),false);
 assert.equal(isChatSubmitKey('Enter',false,false,229),false);
 assert.equal(isChatSubmitKey('A',false,false,65),false);
});
test('conversation history retains recent turns and limits message length',()=>{
 const items=Array.from({length:10},(_,i)=>({role:i%2?'assistant':'user',text:String(i).repeat(500)}));const history=chatHistoryFor(items);
 assert.equal(history.length,4);assert.equal(history[0].text,'6'.repeat(400));assert.equal(history[3].role,'assistant');assert.equal(items[0].text.length,500);
});
test('payload remains bounded and history is not mutated',()=>{
 const history=Array.from({length:4},()=>({role:'user',text:'\u0001'.repeat(400)}));
 const payload={context:'\u0001'.repeat(1600),question:'\u0001'.repeat(700),history};const bounded=fitChatPayload(payload);
 assert.ok(new TextEncoder().encode(JSON.stringify(bounded)).length<=18000);assert.equal(history.length,4);assert.ok(bounded.history.length<4);
});
