// All homepage copy and data in one place, so a CMS can replace this file later.

export const site = {
  name: 'EIC',
  fullName: 'Executive Intelligence Consultants',
  primary: 'Book a Consultation',
  // the client's contact address; while empty, the form's failure message offers no email link
  email: '',
  // shown in the footer only once filled in
  phone: '',
  location: '',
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
  { name: 'AI advisory & strategy', line: 'Identify high-value opportunities, assess readiness and define a practical roadmap aligned with your business goals.' },
  { name: 'Business intelligence & analytics', line: 'Connect business data and build reporting, analytics and decision-support solutions that help leaders act with clarity.' },
  { name: 'Intelligent automation', line: 'Reduce repetitive work and connect workflows across business systems, with appropriate human oversight.' },
  { name: 'Custom AI solutions', line: 'Design and implement tailored copilots, AI assistants and agents for defined business use cases.' },
  { name: 'AI governance & readiness', line: 'Assess data quality, access, risk and adoption needs to support responsible AI implementation.' },
  { name: 'Fractional AI consulting', line: 'Access ongoing strategic and technical guidance without building a full in-house AI team.' },
];

/** The consultation form's "Area of interest" list, which the server also checks. */
export const interests = [...capabilities.map((c) => c.name), 'Not sure yet'];

export const challenges = [
  { name: 'Disconnected systems', line: 'Customer and business information spread across tools.' },
  { name: 'Manual processes', line: 'Orders, invoices and reports re-typed by hand.' },
  { name: 'Delayed insights', line: 'Decisions made on last month’s numbers.' },
  { name: 'Growing operational complexity', line: 'More people, customers and data than your systems were set up for.' },
];

export const stages = [
  { name: 'Discover', line: 'Understand business objectives, workflows, data and constraints.' },
  { name: 'Design', line: 'Prioritize use cases, define success measures and agree the solution roadmap.' },
  { name: 'Implement', line: 'Build, integrate, test and deploy with stakeholder involvement.' },
  { name: 'Measure', line: 'Review agreed outcomes, adoption and opportunities for improvement.' },
];

/* ---------- Leadership ---------- */

// Only people who approved their own entry, with a real photograph. The block stays off the page while this is empty.
export type Leader = { name: string; title: string; bio: string; experience: string; expertise: string[]; img: string; alt: string };
export const leaders: Leader[] = [];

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
    id: 'sales', name: 'Sales', line: 'Lead qualification, pipeline visibility and follow-up automation.',
    challenges: ['Leads go cold while the team chases the wrong ones.', 'Follow-ups depend on someone remembering.'],
    applications: ['Lead qualification and scoring', 'A live view of the pipeline', 'Follow-ups drafted and scheduled'],
    improvements: ['Faster replies to new leads', 'More time with buyers who are ready'],
    help: 'We map your pipeline, then set up scoring and follow-ups in the CRM you already use.',
    diagram: { input: ['New leads', 'ui:inbox', 'Web, email, events'], core: ['Lead scoring', 'ui:target'], lanes: [['Hot leads to sales', 'ui:user-check', 'Ranked by fit'], ['Follow-up drafted', 'ui:mail', 'Waits for review'], ['Pipeline report', 'ui:chart-column', 'For the team']] },
  },
  {
    id: 'marketing', name: 'Marketing', line: 'Campaign insights, segmentation and customer retention.',
    challenges: ['Campaign results arrive too late to change course.', 'Every customer gets the same message.'],
    applications: ['Campaign insights across channels', 'Customer segments from purchase history', 'Retention reminders for customers due to return'],
    improvements: ['Budget moved to what works sooner', 'Messages that fit the customer'],
    help: 'We connect your channel and purchase data, then set up segments and reminders around your brand rules.',
    diagram: { input: ['Channel data', 'ui:megaphone', 'Ads, email, orders'], core: ['Campaign view', 'ui:gauge'], lanes: [['Spend shifted', 'ui:trending-up', 'To what converts'], ['Customer segments', 'ui:users', 'By purchase'], ['Reminder drafted', 'ui:pen-line', 'For review']] },
  },
  {
    id: 'finance', name: 'Finance', line: 'Revenue, expense, receivables and cash-flow visibility.',
    challenges: ['Cash position is pieced together by hand.', 'Overdue invoices are noticed late.'],
    applications: ['Revenue and expense views by month', 'Receivables tracking with overdue flags', 'Cash-flow view from your own books'],
    improvements: ['A clearer view of cash', 'Overdue payments seen sooner'],
    help: 'We connect your accounting data and build the revenue, receivables and cash-flow views your leaders read.',
    diagram: { input: ['Accounting data', 'ui:receipt', 'Your books'], core: ['Finance view', 'ui:database'], lanes: [['Cash-flow view', 'ui:chart-line', 'By month'], ['Overdue flagged', 'ui:flag', 'For follow-up'], ['Monthly report', 'ui:file-chart-column', 'For leaders']] },
  },
  {
    id: 'operations', name: 'Operations', line: 'Workflow automation, inventory insights and process monitoring.',
    challenges: ['Work moves between tools by copy and paste.', 'Stock and process problems surface late.'],
    applications: ['Workflow automation between your systems', 'Inventory insights across locations', 'Process monitoring with alerts when work stalls'],
    improvements: ['Fewer handoffs and errors', 'A current view of stock and work'],
    help: 'We map each process from end to end, then automate the steps that repeat.',
    diagram: { input: ['Orders and requests', 'ui:package', 'Every channel'], core: ['Workflow', 'ui:workflow'], lanes: [['Systems updated', 'ui:refresh-cw', 'No re-typing'], ['Stock view', 'ui:chart-column', 'By location'], ['Stall alert', 'ui:bell', 'To the owner']] },
  },
  {
    id: 'support', name: 'Customer support', line: 'Knowledge assistants, enquiry routing and service insights.',
    challenges: ['The same questions fill the inbox every day.', 'Nobody can see which problems keep coming back.'],
    applications: ['A knowledge assistant for your help content', 'Enquiry routing to the right person', 'Service insights from past conversations'],
    improvements: ['Quicker answers for customers', 'Recurring problems seen and fixed'],
    help: 'We build the assistant on your own help content and set the rules for when a person takes over.',
    diagram: { input: ['Customer enquiries', 'ui:message-circle', 'Chat and email'], core: ['Assistant', 'ui:headset'], lanes: [['Answer suggested', 'ui:send', 'From your help pages'], ['Case routed', 'ui:git-fork', 'To the right team'], ['Themes reported', 'ui:messages-square', 'From past cases']] },
  },
  {
    id: 'hr', name: 'HR', line: 'Policy assistance and administrative workflows with appropriate access controls.',
    challenges: ['The same policy questions, answered again and again.', 'Joining and leave requests are tracked in inboxes.'],
    applications: ['A policy assistant that answers from your handbook', 'Administrative workflows for joining and leave', 'Access controls that limit who sees what'],
    improvements: ['Less time spent on routine requests', 'Personal records seen only by the right people'],
    help: 'We design each workflow with your HR team, agree who may see what, and keep decisions with a person.',
    diagram: { input: ['Staff questions', 'ui:file-user', 'And requests'], core: ['HR assistant', 'ui:list-checks'], lanes: [['Policy answered', 'ui:book-open', 'From the handbook'], ['Request routed', 'ui:git-fork', 'To the owner'], ['Access checked', 'ui:user-check', 'By role']] },
  },
  {
    id: 'management', name: 'Management', line: 'Executive dashboards, decision support and performance visibility.',
    challenges: ['Numbers from each team arrive in different formats.', 'Decisions wait for the next report.'],
    applications: ['Executive dashboards across departments', 'Decision support with forecasts and scenarios', 'Performance visibility against agreed measures'],
    improvements: ['One view of the business', 'Decisions made on current numbers'],
    help: 'We agree the measures that matter with you, connect the data and build the dashboard together.',
    diagram: { input: ['Team data', 'ui:database', 'Sales, finance, ops'], core: ['Executive view', 'ui:layout-dashboard'], lanes: [['Dashboard', 'ui:chart-pie', 'One page'], ['Forecast', 'ui:trending-up', 'Next quarter'], ['Briefing', 'ui:file-text', 'Before the meeting']] },
  },
];

export type Department = (typeof departments)[number];

/** The still `lanes` diagram spec for one department or solution (diagrams.md: kind other holds it still, no ground). */
export function diagramSpec(d: Pick<Department, 'diagram'>) {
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

/* ---------- Solutions ---------- */

// "Demo" only once a visitor can open one.
export const solutions: { name: string; line: string; status: 'In development' | 'Demo'; diagram: Department['diagram'] }[] = [
  {
    name: 'Retail customer retention', status: 'In development',
    line: 'Shopify integration, purchase-based refill reminders and consent-aware WhatsApp workflows.',
    diagram: { input: ['Shopify orders', 'ui:package', 'Purchase history'], core: ['Refill timing', 'ui:refresh-cw'], lanes: [['Reminder due', 'ui:bell', 'By customer'], ['WhatsApp message', 'ui:message-circle', 'Only with consent'], ['Opt-out kept', 'ui:check-check', 'No more messages']] },
  },
  {
    name: 'Executive financial intelligence', status: 'In development',
    line: 'Revenue, costs, profitability and outstanding payments.',
    diagram: { input: ['Accounting data', 'ui:receipt', 'Your books'], core: ['Executive view', 'ui:layout-dashboard'], lanes: [['Revenue and costs', 'ui:chart-column', 'By month'], ['Profitability', 'ui:trending-up', 'By line'], ['Outstanding payments', 'ui:flag', 'To follow up']] },
  },
  {
    name: 'Workflow automation', status: 'In development',
    line: 'Connect systems and reduce repetitive tasks.',
    diagram: { input: ['Business systems', 'ui:database', 'Orders, CRM, books'], core: ['Workflow', 'ui:workflow'], lanes: [['Records updated', 'ui:refresh-cw', 'No re-typing'], ['Task assigned', 'ui:user-check', 'To a person'], ['Exception flagged', 'ui:flag', 'For review']] },
  },
];

/* ---------- Insights ---------- */

export const insights = [
  { cat: 'AI and business', title: 'Where AI pays off first in a growing business', line: 'Why the first project should be a task your team repeats every day.', img: 'photo-f58801936', alt: 'A grey glass tower seen from below against a pale sky', w: 1280, h: 719 },
  { cat: 'Automation', title: 'Map the process before you choose the tool', line: 'The order that keeps an automation project small and useful.', img: 'photo-f61739903', alt: 'An open notebook, a pencil, reading glasses and a phone on a white desk beside a laptop', w: 1280, h: 853 },
  { cat: 'Executive perspectives', title: 'Five questions to ask before buying an AI tool', line: 'A short checklist for owners and boards.', img: 'photo-f61849425', alt: 'A smooth white wall with a long rounded opening in soft light', w: 1280, h: 853 },
];
