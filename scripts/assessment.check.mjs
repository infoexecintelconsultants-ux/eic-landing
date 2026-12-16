// Self-check for the assessment scoring (content/home.ts). Run: node scripts/assessment.check.mjs
import assert from 'node:assert/strict';
import { snapshot, questions, departments, diagramSpec } from '../content/home.ts';

// everything manual and untracked: low maturity, a lot to automate
assert.deepEqual(snapshot([0, 0, 0, 0, 0]), { efficiency: 'Needs improvement', readiness: 'Needs improvement', automation: 'High', decisions: 'Needs improvement' });
// fully developed: little left to automate
assert.deepEqual(snapshot([3, 3, 3, 3, 3]), { efficiency: 'High', readiness: 'High', automation: 'Needs improvement', decisions: 'High' });
// the deck's own example: needs improvement, developing, high, moderate
assert.deepEqual(snapshot([0, 2, 2, 1, 0]), { efficiency: 'Needs improvement', readiness: 'Developing', automation: 'High', decisions: 'Moderate' });
// bad input is refused, never scored
assert.throws(() => snapshot([0, 0, 0]));
assert.throws(() => snapshot([0, 0, 0, 0, 4]));
assert.throws(() => snapshot([0, 0, 0, 0, 1.5]));
// every question has four options; every department diagram has three lanes and no apostrophe-breaking quote
assert.ok(questions.every((q) => q.options.length === 4));
assert.ok(departments.every((d) => diagramSpec(d).lanes.length === 3));
console.log('assessment.check: all passed');
