// The client's brief, as data. Run: npm test
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { capabilities, departments, solutions, stages } from '../content/home.ts';

const everyIcon = (d) => [d.diagram.input[1], d.diagram.core[1], ...d.diagram.lanes.map((l) => l[1])];

test('the six capabilities and four stages carry the brief’s names', () => {
  assert.deepEqual(capabilities.map((c) => c.name), ['AI advisory & strategy', 'Business intelligence & analytics', 'Intelligent automation',
    'Custom AI solutions', 'AI governance & readiness', 'Fractional AI consulting']);
  assert.deepEqual(stages.map((s) => s.name), ['Discover', 'Design', 'Implement', 'Measure']);
});

test('the departments come in the brief’s order, each with its line', () => {
  assert.deepEqual(departments.map((d) => [d.id, d.line]), [
    ['sales', 'Lead qualification, pipeline visibility and follow-up automation.'],
    ['marketing', 'Campaign insights, segmentation and customer retention.'],
    ['finance', 'Revenue, expense, receivables and cash-flow visibility.'],
    ['operations', 'Workflow automation, inventory insights and process monitoring.'],
    ['support', 'Knowledge assistants, enquiry routing and service insights.'],
    ['hr', 'Policy assistance and administrative workflows with appropriate access controls.'],
    ['management', 'Executive dashboards, decision support and performance visibility.'],
  ]);
});

test('HR offers no screening or hiring', () => {
  assert.doesNotMatch(JSON.stringify(departments.find((d) => d.id === 'hr')), /recruit|\bCVs?\b|hir(e|ing)|screening|interview/i);
});

test('no solution is shown without its status', () => {
  assert.equal(solutions.length, 3);
  for (const s of solutions) assert.ok(['Concept', 'In development', 'Demo'].includes(s.status), s.name);
});

test('every drawing has its icons', () => {
  for (const d of [...departments, ...solutions]) for (const icon of everyIcon(d)) {
    assert.ok(existsSync(new URL(`../public/assets/icons/${icon.replace(':', '-')}.svg`, import.meta.url)), `${d.name}: ${icon}`);
  }
});

test('search results carry the brief’s title and description', async () => {
  const { title, description } = await import('../content/seo.ts');
  assert.equal(title, 'EIC: Business Intelligence & AI Consulting Firm');
  assert.equal(description, 'Executive Intelligence Consultants help growing businesses turn AI, data and technology into better decisions, smarter operations and measurable business value.');
});
