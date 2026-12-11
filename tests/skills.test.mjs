import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSkillCategoryOptions,
  suggestedSkillCategory,
  skillCategoryLabel,
  cleanSkillCategory,
} from '../src/data/skillCategories.ts';
import { specialties, getSpecialtyName } from '../src/data/specialties.ts';

test('career category options reflect the selected profession', () => {
  assert.deepEqual(getSkillCategoryOptions('design'), ['Visual Design', 'UX Research', 'Interface Design', 'Design Tools']);
  assert.deepEqual(getSkillCategoryOptions('data'), ['Data Analysis', 'Data Engineering', 'Data Visualization', 'Data Tools']);
  assert.ok(!getSkillCategoryOptions('design').includes('Front-End'));
});

test('manual skill categories are included once', () => {
  assert.deepEqual(getSkillCategoryOptions('design', ['Branding', 'Branding', 'Design Tools']),
    ['Visual Design', 'UX Research', 'Interface Design', 'Design Tools', 'Branding']);
});

test('unknown professions use neutral categories rather than web-only categories', () => {
  assert.deepEqual(getSkillCategoryOptions('new-career'), ['Professional Skills', 'Specialist Skills', 'Creative Skills', 'Tools']);
});

test('AI category suggestions map to the user field', () => {
  assert.equal(suggestedSkillCategory('design', 'Creative'), 'Interface Design');
  assert.equal(suggestedSkillCategory('security', 'Technical'), 'Network Security');
  assert.equal(suggestedSkillCategory('data', 'Tools'), 'Data Tools');
});

test('skill categories are normalized before display and storing', () => {
  assert.equal(cleanSkillCategory('  Brand, Design | Lab\n'), 'Brand  Design   Lab');
  assert.equal(cleanSkillCategory('x'.repeat(80)).length, 45);
  assert.equal(skillCategoryLabel('Tools', true), 'أدوات');
  assert.equal(skillCategoryLabel('My Unique Group', true), 'My Unique Group');
});

test('career selection contains multiple non-developer professions', () => {
  for (const id of ['design', 'data', 'marketing', 'media', 'education']) {
    assert.ok(specialties.some((value) => value.id === id));
  }
  assert.equal(getSpecialtyName('design', false), 'UI UX and graphic design');
  assert.equal(getSpecialtyName('other', true), '');
});
