import test from 'node:test';
import assert from 'node:assert/strict';
import { aboutPrompt, descriptionPrompt, skillsPrompt, skillsSystem, aboutSystem, descriptionSystem } from '../server/src/prompts.ts';

test('project improvement prompt keeps provided facts', () => {
  const prompt = descriptionPrompt('Portfolio Genie', 'Build portfolios', 'React', 'en');
  assert.match(prompt, /Project name: Portfolio Genie/);
  assert.match(prompt, /Current description: Build portfolios/);
  assert.match(prompt, /Technologies: React/);
});

test('Arabic output instructions request Arabic', () => {
  assert.match(descriptionPrompt('موقع', 'وصف', 'React', 'ar'), /Language: Arabic/);
  assert.match(aboutPrompt('A', 'Designer', 'Figma', [], 'ar'), /Language: Arabic/);
  assert.match(descriptionSystem, /Never invent features/);
  assert.match(aboutSystem, /first person/);
});

test('about prompt includes the portfolio owner work and projects', () => {
  const prompt = aboutPrompt('Mona', 'Designer', 'Figma', [{ title: 'Brand identity', tech: 'Illustrator' }], 'en');
  assert.match(prompt, /Name: Mona/);
  assert.match(prompt, /Projects: Brand identity \(Illustrator\)/);
});

test('skills prompt includes career field and excludes existing skills', () => {
  const prompt = skillsPrompt('Photography', 'Photographer', ['Lightroom', 'Photoshop'], 'en');
  assert.match(prompt, /Professional field: Photography/);
  assert.match(prompt, /Already added skills: Lightroom, Photoshop/);
  assert.match(skillsSystem, /exclude existing skills/);
});
