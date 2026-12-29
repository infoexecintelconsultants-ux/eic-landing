// All homepage copy and data in one place, so a CMS can replace this file later.

export const site = {
  name: 'EIC',
  fullName: 'Executive Intelligence Consultants',
  tagline: 'Practical AI. Built for growing businesses.',
  primary: 'Book a consultation',
  // the client's contact address; while empty, the form's failure message offers no email link
  email: '',
  // the named person for privacy complaints and how to reach them, shown on /privacy once filled in
  grievance: '',
};

/* ---------- Enquiry form ---------- */

// Stored with every lead. Change the version whenever the words change.
export const notice = {
  version: '2026-12-29',
  enquiry: 'We use what you enter here to reply to your enquiry and confirm it by email. It is stored with our hosting, database and email providers, which may be outside India.',
  snapshot: 'We use your address to send your answers and this result, and to reply if you write back. They are stored with our hosting, database and email providers, which may be outside India.',
};

export const capabilities = [
  { name: 'AI strategy and advisory', line: 'Find where AI creates real value in your business.' },
  { name: 'AI readiness and discovery', line: 'Workshops that show how ready your teams and data are.' },
  { name: 'Intelligent workflow automation', line: 'Take repetitive work out of daily operations.' },
  { name: 'Custom AI agents and copilots', line: 'Assistants built around your own processes.' },
  { name: 'Data and decision intelligence', line: 'Turn business information into decisions.' },
  { name: 'Fractional AI consulting', line: 'Senior AI advice without a full-time executive hire.' },
];

/** The consultation form's "Area of interest" list, which the server also checks. */
export const interests = [...capabilities.map((c) => c.name), 'Not sure yet'];

export const symptoms = [
  { name: 'Business data typed by hand', line: 'Orders, invoices and reports re-typed between tools.' },
  { name: 'Customer information in pieces', line: 'Spread across inboxes, spreadsheets and memory.' },
  { name: 'Business reports that arrive late', line: 'Decisions made on last month’s numbers.' },
  { name: 'Skilled staff on routine business tasks', line: 'Hours a week spent copying and pasting.' },
];

export const stages = [
  { title: 'Discover the challenges', line: 'We map how your business runs today: the processes, the data and where the time goes.', img: 'photo-f61740079', alt: 'A person writing notes in a notebook beside an open laptop on a white desk', w: 1280, h: 853 },
  { title: 'Design the plan', line: 'We choose the changes worth making first and plan them with your team.', img: 'photo-f61681597', alt: 'A spiral notebook, a pencil and a steel ruler beside a laptop and a white mug', w: 1280, h: 853 },
  { title: 'Implement the solutions', line: 'We build and roll out each solution inside the tools your team already uses.', img: 'photo-f61684324', alt: 'Hands typing on a laptop keyboard at a dark desk', w: 1280, h: 853 },
  { title: 'Measure the results', line: 'We track every change against the goals agreed in Discover and report what moved.', img: 'photo-f61684735', alt: 'A calculator, a notebook and a laptop on a grey desk in low window light', w: 1280, h: 962 },
];

// From the SOP: business-first advisory, structured problem-solving, practical guidance, measurable outcomes.
export const principles = [
  { name: 'Business first', line: 'Your goals and operations set the agenda before any tool is named.' },
  { name: 'A structured consulting method', line: 'One framework, four stages, the same method on every engagement.' },
  { name: 'Practical AI solutions', line: 'Plain language, no jargon, solutions your team can run.' },
  { name: 'Measured results', line: 'Each change is checked against the goal it was meant to move.' },
];

/* ---------- Assessment ---------- */

export type Dim = 'efficiency' | 'readiness' | 'automation' | 'decisions';

export const dims: { id: Dim; label: string }[] = [
  { id: 'efficiency', label: 'Operational efficiency' },
  { id: 'readiness', label: 'AI readiness' },
  { id: 'automation', label: 'Automation opportunities' },
  { id: 'decisions', label: 'Decision intelligence' },
];

// Each answer scores 0 (least developed) to 3 (most developed); `dims` names what the question feeds.
// The first question feeds nothing: it picks the suggested starting point.
export const questions: { q: string; dims: Dim[]; options: string[] }[] = [
  { q: 'What matters most to your business this year?', dims: [], options: ['Clearer decisions', 'Less manual work', 'More sales and repeat customers', 'Better control of costs and cash'] },
  { q: 'How much of your daily work is still manual?', dims: ['efficiency', 'automation'], options: ['Almost all of it', 'More than half', 'About a quarter', 'Very little'] },
  { q: 'How easily can you get the numbers you need?', dims: ['decisions', 'readiness'], options: ['Rarely available', 'Collected by hand', 'In regular reports', 'Current whenever needed'] },
  { q: 'How well do your business systems work together?', dims: ['efficiency', 'decisions'], options: ['Not connected', 'Files moved by hand', 'Some connected', 'Mostly connected'] },
  { q: 'How is your team using AI today?', dims: ['readiness'], options: ['Not yet', 'A few people try tools', 'In one or two processes', 'Across several teams'] },
];

/** Raise it whenever a question or an option changes: stored answers are option positions. */
export const questionsVersion = 2;

export const levels = ['Needs improvement', 'Developing', 'Moderate', 'High'] as const;
export type Level = (typeof levels)[number];

const toLevel = (avg: number): Level => levels[avg < 1 ? 0 : avg < 1.75 ? 1 : avg < 2.5 ? 2 : 3];

function needAllAnswers(answers: number[]) {
  if (answers.length !== questions.length || answers.some((a) => !Number.isInteger(a) || a < 0 || a > 3)) {
    throw new Error('snapshot needs one answer from 0 to 3 for each question');
  }
}

/** answers[i] is the chosen option index (0-3) for questions[i]. */
export function snapshot(answers: number[]): Record<Dim, Level> {
  needAllAnswers(answers);
  const sum: Record<Dim, number[]> = { efficiency: [], readiness: [], automation: [], decisions: [] };
  questions.forEach((q, i) => q.dims.forEach((d) => sum[d].push(answers[i])));
  const avg = (d: Dim) => sum[d].reduce((a, b) => a + b, 0) / sum[d].length;
  return {
    efficiency: toLevel(avg('efficiency')),
    readiness: toLevel(avg('readiness')),
    // more manual work means more to automate, so this one reads the other way round
    automation: toLevel(3 - avg('automation')),
    decisions: toLevel(avg('decisions')),
  };
}

// Suggested next steps: one for the priority (question 1), one for the weakest of questions 2 to 5, one for everybody.
const starts: [start: string, step: string][] = [
  ['Start with visibility', 'List the five numbers you need every week and where each one lives today.'],
  ['Start with one repeated task', 'Choose one task your team repeats every day and note how long it takes.'],
  ['Start with your customer information', 'Bring customer records and purchases into one place before adding tools.'],
  ['Start with cash and cost visibility', 'Bring revenue, costs and outstanding payments into one regular view.'],
];
const gapSteps = [
  'Map one manual process from start to end before choosing a tool.',
  'Agree who records each number and where, so reports can be trusted.',
  'List the systems that should share data and the files people move by hand.',
  'Try AI on one low-risk task, with a person checking the result.',
];

/** A direction, not a score. A tie between weak answers takes the earlier question. */
export function nextSteps(answers: number[]): { start: string; steps: string[] } {
  needAllAnswers(answers);
  const [start, first] = starts[answers[0]];
  const gaps = answers.slice(1);
  const low = Math.min(...gaps);
  const second = low === 3 ? 'Choose one measure to improve next and review it each month.' : gapSteps[gaps.indexOf(low)];
  return { start, steps: [first, second, 'Decide how you will measure the improvement before you build anything.'] };
}

// What each level means, for the snapshot email. Draft wording: the client has still to approve it.
export const levelNotes: Record<Dim, Record<Level, string>> = {
  efficiency: {
    'Needs improvement': 'Most daily work is done by hand, so growth adds hours as fast as it adds income.',
    Developing: 'Some work runs on systems, but people still carry much of it by hand.',
    Moderate: 'Most routine work has a system; the remaining manual steps are worth listing.',
    High: 'Little of your team’s time goes to manual or repeated work.',
  },
  readiness: {
    'Needs improvement': 'Business data needs to be easy to reach before AI can help.',
    Developing: 'The basics are forming: one reliable source of data would make AI useful sooner.',
    Moderate: 'You have enough in place to try AI in one well-chosen process.',
    High: 'Your data and team are ready for AI in daily work.',
  },
  automation: {
    'Needs improvement': 'Little manual work is left to automate, so look for gains elsewhere.',
    Developing: 'A few repeated tasks could still be automated.',
    Moderate: 'Several repeated tasks could be automated, starting with the most frequent.',
    High: 'Much of the work is manual and repeated, so automation has a lot to give back.',
  },
  decisions: {
    'Needs improvement': 'Decisions rest on memory and instinct, because the numbers are hard to see.',
    Developing: 'You have numbers, but they arrive late or take work to gather.',
    Moderate: 'You track performance; the next step is seeing it without preparing it.',
    High: 'Current numbers are available when you need to decide.',
  },
};

/* ---------- Departments ---------- */

export const departments = [
  {
    id: 'sales', name: 'Sales', line: 'Lead qualification, sales intelligence and follow-ups.',
    challenges: ['Leads go cold while the team chases the wrong ones.', 'Follow-ups depend on someone remembering.'],
    applications: ['Lead qualification and scoring', 'Sales intelligence on accounts and deals', 'Follow-ups drafted and scheduled'],
    improvements: ['Faster replies to new leads', 'More time with buyers who are ready'],
    help: 'We map your pipeline, then set up scoring and follow-ups in the CRM you already use.',
    diagram: { input: ['New leads', 'ui:inbox', 'Web, email, events'], core: ['Lead scoring', 'ui:target'], lanes: [['Hot leads to sales', 'ui:user-check', 'Ranked by fit'], ['Follow-up drafted', 'ui:mail', 'Waits for review'], ['Pipeline report', 'ui:chart-column', 'For the team']] },
  },
  {
    id: 'marketing', name: 'Marketing', line: 'Campaign intelligence, content workflows and customer insights.',
    challenges: ['Campaign results arrive too late to change course.', 'Content takes days to produce and approve.'],
    applications: ['Campaign intelligence across channels', 'Content workflows with review steps', 'Customer insight from feedback and data'],
    improvements: ['Budget moved to what works sooner', 'More content from the same team'],
    help: 'We connect your channel data and build the content workflow around your brand rules.',
    diagram: { input: ['Channel data', 'ui:megaphone', 'Ads, email, web'], core: ['Campaign view', 'ui:gauge'], lanes: [['Spend shifted', 'ui:trending-up', 'To what converts'], ['Draft for review', 'ui:pen-line', 'On brand'], ['Customer themes', 'ui:messages-square', 'From feedback']] },
  },
  {
    id: 'hr', name: 'Human resources', line: 'Recruitment workflows and employee support.',
    challenges: ['Hiring means stacks of CVs read by hand.', 'The same policy questions, answered again and again.'],
    applications: ['Recruitment workflows for screening and scheduling', 'An employee assistant for policy questions', 'Onboarding checklists that run themselves'],
    improvements: ['Shorter time to hire', 'HR time back for people work'],
    help: 'We design each workflow with your HR team and keep every hiring decision with a person.',
    diagram: { input: ['Applications', 'ui:file-user', 'Every open role'], core: ['Screening', 'ui:list-checks'], lanes: [['Shortlist ready', 'ui:users', 'For the manager'], ['Interview booked', 'ui:calendar-check', 'In both diaries'], ['Policy answered', 'ui:book-open', 'From the handbook']] },
  },
  {
    id: 'finance', name: 'Finance', line: 'Financial reporting, document processing and analysis.',
    challenges: ['Month-end close takes days of manual matching.', 'Invoices and receipts are keyed in by hand.'],
    applications: ['Financial reports drafted from your books', 'Document processing for invoices and receipts', 'Analysis of cash, margin and spend'],
    improvements: ['A faster month-end close', 'Fewer keying errors'],
    help: 'We automate the flow of documents into your accounting system and build the reports your board reads.',
    diagram: { input: ['Invoices and receipts', 'ui:receipt', 'PDF and email'], core: ['Document reading', 'ui:scan-text'], lanes: [['Entries posted', 'ui:check-check', 'In your books'], ['Exceptions flagged', 'ui:flag', 'For a person'], ['Monthly report', 'ui:file-chart-column', 'For the board']] },
  },
  {
    id: 'support', name: 'Customer support', line: 'AI assistants and automated customer enquiries.',
    challenges: ['The same questions fill the inbox every day.', 'Customers wait for answers outside office hours.'],
    applications: ['An assistant that answers from your help content', 'Routing and replies for common enquiries', 'Summaries that hand complex cases to your team'],
    improvements: ['Shorter waits for customers', 'Agents focused on complex cases'],
    help: 'We build the assistant on your own help content and set the rules for when a person takes over.',
    diagram: { input: ['Customer enquiries', 'ui:message-circle', 'Chat and email'], core: ['Assistant', 'ui:headset'], lanes: [['Answer sent', 'ui:send', 'From your help pages'], ['Case routed', 'ui:git-fork', 'To the right team'], ['Summary written', 'ui:clipboard-list', 'For the agent']] },
  },
  {
    id: 'operations', name: 'Operations', line: 'Workflow automation and operational reporting.',
    challenges: ['Work moves between tools by copy and paste.', 'Status reports take hours to put together.'],
    applications: ['Workflow automation between your systems', 'Operational reports that update themselves', 'Alerts when work stalls'],
    improvements: ['Fewer handoffs and errors', 'A current view of operations'],
    help: 'We map each process from end to end, then automate the steps that repeat.',
    diagram: { input: ['Orders and requests', 'ui:package', 'Every channel'], core: ['Workflow', 'ui:workflow'], lanes: [['Systems updated', 'ui:refresh-cw', 'No re-typing'], ['Status report', 'ui:chart-line', 'Always current'], ['Stall alert', 'ui:bell', 'To the owner']] },
  },
  {
    id: 'management', name: 'Management', line: 'Executive dashboards and decision intelligence.',
    challenges: ['Numbers from each team arrive in different formats.', 'Decisions wait for the next report.'],
    applications: ['Executive dashboards across departments', 'Forecasts and scenarios for decisions', 'Briefings summarised from team reports'],
    improvements: ['One view of the business', 'Decisions made on current numbers'],
    help: 'We agree the measures that matter with you, connect the data and build the dashboard together.',
    diagram: { input: ['Team data', 'ui:database', 'Sales, finance, ops'], core: ['Executive view', 'ui:layout-dashboard'], lanes: [['Dashboard', 'ui:chart-pie', 'One page'], ['Forecast', 'ui:trending-up', 'Next quarter'], ['Briefing', 'ui:file-text', 'Before the meeting']] },
  },
];

export type Department = (typeof departments)[number];

/** The still `lanes` diagram spec for one department (diagrams.md: kind other holds it still, no ground). */
export function diagramSpec(d: Department) {
  const [il, ii, is] = d.diagram.input;
  const [cl, ci] = d.diagram.core;
  return {
    layout: 'lanes',
    ground: 'none',
    motion: { pulse: 'none' },
    alt: `${il} go to ${cl.toLowerCase()}, which leads to ${d.diagram.lanes.map((l) => l[0].toLowerCase()).join(', ')}.`,
    input: { label: il, icon: ii, sub: is },
    core: { label: cl, icon: ci },
    lanes: d.diagram.lanes.map(([label, icon, sub]) => ({ label, icon, sub, done: true })),
  };
}

/* ---------- Insights ---------- */

export const insights = [
  { cat: 'AI and business', title: 'Where AI pays off first in a growing business', line: 'Why the first project should be a task your team repeats every day.', img: 'photo-f58801936', alt: 'A grey glass tower seen from below against a pale sky', w: 1280, h: 719 },
  { cat: 'Automation', title: 'Map the process before you choose the tool', line: 'The order that keeps an automation project small and useful.', img: 'photo-f61739903', alt: 'An open notebook, a pencil, reading glasses and a phone on a white desk beside a laptop', w: 1280, h: 853 },
  { cat: 'Executive perspectives', title: 'Five questions to ask before buying an AI tool', line: 'A short checklist for owners and boards.', img: 'photo-f61849425', alt: 'A smooth white wall with a long rounded opening in soft light', w: 1280, h: 853 },
];
