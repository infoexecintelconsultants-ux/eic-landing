import { dims, levelNotes, nextSteps, questions, site } from '../content/home.ts';
import type { Lead, Snapshot } from './leads.ts';

export type Message = { subject: string; html: string; text: string };

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ENTITIES[c]);

const label = (s: string) => (s.endsWith('?') ? s : `${s}:`);

/** Builds both versions from the same lines: a string is a paragraph, a pair is a label and its value. */
function message(subject: string, lines: (string | [string, string])[]): Message {
  const text = lines.map((l) => (typeof l === 'string' ? `\n${l}\n` : `${label(l[0])} ${l[1]}`)).join('\n').trim();
  const html = lines.map((l) => (typeof l === 'string'
    ? `<p style="margin:20px 0 8px">${esc(l)}</p>`
    : `<p style="margin:4px 0"><b>${esc(label(l[0]))}</b> <span style="white-space:pre-wrap">${esc(l[1])}</span></p>`)).join('\n');
  return { subject, text, html: `<!doctype html><html lang="en"><body style="font:16px/1.5 Arial,sans-serif;color:#10243c;max-width:36em;margin:0;padding:24px">\n${html}\n</body></html>` };
}

const answers = (s: Snapshot) => questions.map((q, i): [string, string] => [q.q, q.options[s.answers[i]]]);

/** To the team: everything the visitor typed. */
export function alertMessage(ref: number, lead: Lead, snapshot: Snapshot | null): Message {
  const given: [string, string | null][] = [
    ['Name', lead.name], ['Email', lead.email], ['Company', lead.company], ['Role', lead.role],
    ['Area of interest', lead.interest], ['Business challenge', lead.challenge], ['Page', lead.source_page],
    ['Received', `${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} IST`],
  ];
  return message(
    lead.kind === 'enquiry' ? `New enquiry: ${lead.name}, ${lead.company} [#${ref}]` : `New assessment: ${lead.email} [#${ref}]`,
    [
      'Reply to this email to answer them.',
      ...(lead.spam_status === 'unverified' ? ['This did not pass the bot check, so no confirmation was sent to them. It may still be a real person.'] : []),
      ...given.filter((g): g is [string, string] => Boolean(g[1])),
      ...(snapshot ? ['Assessment result', ...dims.map((d): [string, string] => [d.label, snapshot.levels[d.id]]), 'Their answers', ...answers(snapshot)] : []),
    ],
  );
}

/** To the visitor. Never add what they typed: bots use such emails to send their own text to other people. */
export function confirmationMessage(ref: number, lead: Lead, snapshot: Snapshot | null): Message {
  const close = [
    ...(site.email ? [`You can also write to us at ${site.email}.`] : []),
    'If you did not ask for this, ignore it: someone may have typed your address by mistake.',
    site.fullName,
  ];
  if (lead.kind === 'assessment' && snapshot) {
    const next = nextSteps(snapshot.answers);
    return message('Your business intelligence snapshot', [
      'Here is the result of your self-assessment. It is a direction, not a guaranteed return or a validated maturity score.',
      ['Starting point', next.start],
      ...next.steps.map((s, i): [string, string] => [`Step ${i + 1}`, s]),
      'Where you are today',
      ...dims.map((d): [string, string] => [d.label, `${snapshot.levels[d.id]}. ${levelNotes[d.id][snapshot.levels[d.id]]}`]),
      'Your answers',
      ...answers(snapshot),
      `To talk about where to start, reply to this email and mention reference ${ref}.`,
      ...close,
    ]);
  }
  return message(`We have your enquiry [#${ref}]`, [
    `Thank you for writing to ${site.name}. Your enquiry is saved with reference ${ref}.`,
    'We read every enquiry and reply by email to arrange a time.',
    ...close,
  ]);
}
