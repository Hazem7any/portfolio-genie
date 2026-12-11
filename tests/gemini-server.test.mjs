import test from 'node:test';
import assert from 'node:assert/strict';
import { askModel } from '../server/src/llm.ts';

async function withEnvironment(env, fakeFetch, fn) {
  const savedKey = process.env.GEMINI_API_KEY;
  const savedModel = process.env.AI_MODEL;
  const prevFetch = globalThis.fetch;
  if (env.key === null) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = env.key;
  if (env.model === null) delete process.env.AI_MODEL;
  else process.env.AI_MODEL = env.model;
  globalThis.fetch = fakeFetch;
  try { return await fn(); }
  finally {
    if (savedKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = savedKey;
    if (savedModel === undefined) delete process.env.AI_MODEL;
    else process.env.AI_MODEL = savedModel;
    globalThis.fetch = prevFetch;
  }
}

test('never calls Gemini when no secret key is present', async () => {
  await withEnvironment({key:null, model:null}, async ()=>{throw new Error('must not be called');}, async () => {
    await assert.rejects(askModel('system','user'), /AI_NOT_CONFIGURED/);
  });
});

test('rejects unsafe model identifiers before a network request', async () => {
  await withEnvironment({key:'mock-key',model:'../../bad'}, async ()=>{throw new Error('must not be called');}, async () => {
    await assert.rejects(askModel('system','user'), /AI_INVALID_MODEL/);
  });
});

test('Gemini API request keeps secret on the server and parses candidate response', async () => {
  await withEnvironment({key:'mock-key',model:'gemini-test'}, async (url, opts) => {
    assert.match(url,/models\/gemini-test:generateContent/);
    assert.equal(opts.headers['x-goog-api-key'], 'mock-key');
    assert.deepEqual(JSON.parse(opts.body).contents, [{role:'user',parts:[{text:'user prompt'}]}]);
    return { ok:true, status:200, json:async()=>({candidates:[{content:{parts:[{text:'A '},{text:'great result'}]}}]}) };
  }, async () => {
    assert.equal(await askModel('system prompt','user prompt'), 'A great result');
  });
});

test('Gemini error codes are converted into consistent server errors', async () => {
  for (const [http, code] of [[400,'AI_BAD_REQUEST'],[401,'AI_AUTH_ERROR'],[403,'AI_AUTH_ERROR'],[404,'AI_MODEL_UNAVAILABLE'],[429,'AI_RATE_LIMIT'],[500,'AI_PROVIDER_UNAVAILABLE']]) {
    await withEnvironment({key:'mock-key',model:null}, async()=>({ok:false,status:http}), async()=>{
      await assert.rejects(askModel('sys','req'), new RegExp(code));
    });
  }
});

test('empty Gemini candidates do not masquerade as a successful AI reply', async () => {
  await withEnvironment({key:'mock-key',model:null}, async()=>({ok:true,status:200,json:async()=>({candidates:[]})}), async()=>{
    await assert.rejects(askModel('system','user'), /AI_EMPTY_RESPONSE/);
  });
});

test('Gemini timeout returns a controlled error code', async () => {
  await withEnvironment({key:'mock-key',model:null}, async()=>{const e = new Error('aborted');e.name='AbortError';throw e;}, async()=>{
    await assert.rejects(askModel('system','user'), /AI_TIMEOUT/);
  });
});
