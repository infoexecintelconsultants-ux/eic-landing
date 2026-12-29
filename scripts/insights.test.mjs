// Which articles are on the site, and what they may not claim. Run: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { insights, published } from '../content/insights.ts';

const words = (a) => a.sections.flatMap((s) => [s.heading ?? '', ...s.paragraphs]).join(' ');

test('the three articles the brief names', () => {
  assert.deepEqual(insights.map((a) => [a.slug, a.title]), [
    ['where-to-start-with-ai', 'Where should a growing business start with AI?'],
    ['dashboards-to-decision-intelligence', 'From dashboards to decision intelligence'],
    ['when-automation-makes-sense', 'When automation makes business sense'],
  ]);
});

test('the live site shows only approved articles; a preview shows every draft', (t) => {
  const was = insights.map((a) => a.approved);
  t.after(() => insights.forEach((a, i) => { a.approved = was[i]; }));
  insights.forEach((a, i) => { a.approved = i === 1; });
  assert.deepEqual(published(true).map((a) => a.slug), ['dashboards-to-decision-intelligence']);
  assert.equal(published(false).length, 3);
});

test('no article invents figures or research, and each is a full read', () => {
  for (const a of insights) {
    const text = words(a);
    assert.doesNotMatch(text, /%|per ?cent|studies show|research shows|our clients?\b/i, a.slug);
    const n = text.split(/\s+/).filter(Boolean).length;
    assert.ok(n >= 600 && n <= 850, `${a.slug}: ${n} words`);
  }
});
