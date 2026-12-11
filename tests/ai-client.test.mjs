import test from 'node:test';
import assert from 'node:assert/strict';
import { AiServiceError, getAiErrorMessage, improveDescription, suggestAbout, suggestSkills } from '../src/services/api.ts';

function withFetch(fake, fn) {
  const previous = globalThis.fetch;
  globalThis.fetch = fake;
  return Promise.resolve().then(fn).finally(() => { globalThis.fetch = previous; });
}
function reply(status, data) {
  return { ok: status >= 200 && status < 300, status, json: async () => data };
}
async function rejectsReason(task, reason) {
  await assert.rejects(task, err => err instanceof AiServiceError && err.reason === reason);
}

test('description improvement posts project facts and accepts verified AI result', async () => {
  await withFetch(async (url, opts) => {
    assert.equal(url, '/api/ai/description');
    const body = JSON.parse(opts.body);
    assert.equal(body.description, 'Responsive portfolio');
    return reply(200, { source: 'ai', text: 'A stronger description.' });
  }, async () => {
    assert.equal(await improveDescription({ title: 'Test', description: 'Responsive portfolio', tech: 'React' }, 'en'), 'A stronger description.');
  });
});

test('about-me prompt sends the actual project list', async () => {
  await withFetch(async (_url, opts) => {
    const payload = JSON.parse(opts.body);
    assert.deepEqual(payload.projects, [{ title: 'Design work', tech: 'Figma' }]);
    return reply(200, { text: 'I am a designer.', source: 'ai' });
  }, async () => {
    assert.equal(await suggestAbout({profile: {name:'N',title:'Designer',skills:'Figma'},projects:[{title:'Design work',tech:'Figma'}]}, 'en'), 'I am a designer.');
  });
});

test('the client refuses fake or empty AI answers', async () => {
  for (const answer of [{ source: 'fallback', text: 'fake' }, { source: 'ai', text: '  ' }, { source: 'ai', text: 12 }]) {
    await withFetch(async () => reply(200, answer), async () => {
      await rejectsReason(() => improveDescription({ title:'A',description:'B',tech:'' }, 'en'), 'invalid');
    });
  }
});

test('connection failures are diagnosed as offline', async () => {
  await withFetch(async () => { throw new Error('network down'); }, async () => {
    await rejectsReason(() => improveDescription({description:'Hello'}, 'en'), 'offline');
  });
});

test('client maps upstream provider errors to actionable reasons', async () => {
  const cases = [
    [503, 'AI_NOT_CONFIGURED', 'unconfigured'],
    [401, 'AI_AUTH_ERROR', 'auth'],
    [429, 'AI_RATE_LIMIT', 'rate_limit'],
    [404, 'AI_MODEL_UNAVAILABLE', 'model'],
  ];
  for (const [status, code, expected] of cases) {
    await withFetch(async () => reply(status, { error: code }), async () => {
      await rejectsReason(() => improveDescription({description:'Hello'}, 'en'), expected);
    });
  }
  assert.match(getAiErrorMessage(new AiServiceError('model'), 'en'), /model/i);
  assert.match(getAiErrorMessage(new AiServiceError('auth'), 'ar'), /مفتاح/);
});

test('skills suggestion accepts only supported structured items', async () => {
  await withFetch(async (url, opts) => {
    assert.equal(url, '/api/ai/skills');
    assert.equal(JSON.parse(opts.body).field, 'design');
    return reply(200, {source:'ai',skills:[
      { name:'Wireframing', category:'Creative' },
      { name:'Bad category', category:'Other' },
      { name: 42, category: 'Tools' }
    ]});
  }, async () => {
    assert.deepEqual(await suggestSkills('design','Designer', [], 'en'), [{name:'Wireframing', category:'Creative'}]);
  });
});

test('skills suggestion rejects empty or unverified responses', async () => {
  for (const payload of [{source:'fallback',skills:[]},{source:'ai',skills:[{name:'bad',category:'Other'}]}]) {
    await withFetch(async () => reply(200,payload), async () => {
      await rejectsReason(() => suggestSkills('design','Designer', [], 'en'), 'invalid');
    });
  }
});
