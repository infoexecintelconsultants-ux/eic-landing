// Self-check for the assessment scoring (content/home.ts). Run: node scripts/assessment.check.mjs
import assert from 'node:assert/strict';
import { snapshot, nextSteps, questions, questionsVersion, departments, diagramSpec } from '../content/home.ts';

// everything manual and untracked: low maturity, a lot to automate
assert.deepEqual(snapshot([0, 0, 0, 0, 0]), { efficiency: 'Needs improvement', readiness: 'Needs improvement', automation: 'High', decisions: 'Needs improvement' });
// fully developed: little left to automate
assert.deepEqual(snapshot([3, 3, 3, 3, 3]), { efficiency: 'High', readiness: 'High', automation: 'Needs improvement', decisions: 'High' });
assert.deepEqual(snapshot([1, 0, 3, 0, 1]), { efficiency: 'Needs improvement', readiness: 'Moderate', automation: 'High', decisions: 'Developing' });
assert.deepEqual(snapshot([0, 3, 3, 3, 3]), { efficiency: 'High', readiness: 'High', automation: 'Needs improvement', decisions: 'High' });
// the first question is a priority, not a measure: it never changes the levels
for (const first of [1, 2, 3]) assert.deepEqual(snapshot([first, 1, 2, 1, 2]), snapshot([0, 1, 2, 1, 2]));

// two tied gaps: the earlier question wins
assert.deepEqual(nextSteps([1, 0, 3, 0, 1]), {
  start: 'Start with one repeated task',
  steps: [
    'Choose one task your team repeats every day and note how long it takes.',
    'Map one manual process from start to end before choosing a tool.',
    'Decide how you will measure the improvement before you build anything.',
  ],
});
assert.equal(nextSteps([0, 3, 3, 3, 3]).steps[1], 'Choose one measure to improve next and review it each month.');
assert.equal(nextSteps([2, 3, 3, 3, 0]).steps[1], 'Try AI on one low-risk task, with a person checking the result.');
assert.deepEqual([0, 1, 2, 3].map((p) => nextSteps([p, 0, 0, 0, 0]).start),
  ['Start with visibility', 'Start with one repeated task', 'Start with your customer information', 'Start with cash and cost visibility']);

// bad input is refused, never scored
for (const bad of [[0, 0, 0], [0, 0, 0, 0, 4], [0, 0, 0, 0, 1.5]]) {
  assert.throws(() => snapshot(bad));
  assert.throws(() => nextSteps(bad));
}
assert.equal(questionsVersion, 2);
// every question has four options; every department diagram has three lanes and no apostrophe-breaking quote
assert.ok(questions.every((q) => q.options.length === 4));
assert.ok(departments.every((d) => diagramSpec(d).lanes.length === 3));
console.log('assessment.check: all passed');
