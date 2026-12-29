// The Insights articles. These are drafts written for the client to review and change: set `approved` only when
// the client has approved that text. The live site shows approved articles; a preview shows them all, marked.
// No statistics, research or client stories unless the client supplies them with a source.

export type Insight = {
  slug: string; cat: string; title: string; line: string; img: string; alt: string; w: number; h: number; approved: boolean;
  sections: { heading?: string; paragraphs: string[] }[];
};

export const insights: Insight[] = [
  {
    slug: 'where-to-start-with-ai',
    cat: 'AI and business',
    title: 'Where should a growing business start with AI?',
    line: 'Start with a task your team already repeats, not with a tool.',
    img: 'photo-f58801936', alt: 'A grey glass tower seen from below against a pale sky', w: 1280, h: 719,
    approved: false,
    sections: [
      { paragraphs: [
        'Most growing businesses do not lack ideas for using AI. They lack a way to choose between them. A vendor shows a chat assistant, a colleague tries a writing tool, a board member asks what the plan is. Each idea sounds useful, and none comes with a clear reason to go first.',
        'A better starting point is the work itself. Before asking what AI can do, ask what your business does every day that takes time, causes mistakes or delays a decision. The answer is usually specific and a little dull, which is a good sign.',
      ] },
      { heading: 'Look for repeated work', paragraphs: [
        'Good first projects share a few features. The task happens often, so an improvement is felt quickly. The steps are mostly the same each time. The information it needs already exists somewhere, even if it is scattered. And a person can easily check the result before it matters.',
        'Think of replying to common customer questions, copying order details from one system into another, preparing the same weekly report, or sorting incoming enquiries so the right person sees them. None of these is glamorous. All of them are easy to describe, which means they are easy to test.',
        'Be careful with tasks that are rare, that depend on judgment built over years, or where a wrong answer is costly and hard to notice. These may be worth returning to later, once your team has seen how a tool behaves.',
      ] },
      { heading: 'Ask what the task needs', paragraphs: [
        'For each candidate, write down where its information lives and who keeps it correct. If the answer is one well-kept system, you are close to ready. If the answer is three spreadsheets, an inbox and one person’s memory, the first piece of work is to bring that information together. This is not a detour. It helps the business whether or not you use AI afterwards.',
        'Then ask who would use the result, and what they would do differently. If nobody would act on it, choose another task.',
      ] },
      { heading: 'Decide how you will judge it', paragraphs: [
        'Agree on the measure before you build. It can be simple: the time a task takes, the number of corrections needed, how long a customer waits for a first reply. Record where you are today, even roughly. Without that note, you will be left arguing about impressions a few months later.',
        'Keep a person in the loop at the start. Let the tool draft, suggest or sort, and let someone approve. You will learn where it is reliable and where it is not, and your team will trust it more for having seen both.',
      ] },
      { heading: 'Keep the first step small', paragraphs: [
        'A first project should be small enough to finish and clear enough to judge. One process, one team, one measure. If it works, you will know what to do next, and you will have the evidence to explain why. If it does not, you will have learned something about your data or your process at a modest cost.',
        'The aim is not to have an AI strategy on paper. It is to make one part of the business work better, and then to do it again.',
      ] },
      { heading: 'Involve the people who do the work', paragraphs: [
        'The person who does a task every day knows where it goes wrong. Ask them early, and ask them to judge the first results. They will notice the odd cases a plan misses, and they are more likely to use a tool they helped shape. Be plain about what the project is for. People share more when they understand that the aim is to remove dull work and catch mistakes, and when they know what will happen to the time it frees.',
        'Agree what information the tool may see, too. Customer and employee details deserve care, and it is easier to set a rule before anyone pastes them into a new service than after.',
      ] },
      { heading: 'Three questions for this week', paragraphs: [
        'Which task did your team complain about most recently? Where does the information for that task live? What would you expect to see if it were done well? If you can answer all three, you have a candidate worth a closer look. If you cannot, spend the week finding out. That is a perfectly good first step.',
      ] },
    ],
  },
  {
    slug: 'dashboards-to-decision-intelligence',
    cat: 'Executive perspectives',
    title: 'From dashboards to decision intelligence',
    line: 'A chart shows what happened. A decision needs more than that.',
    img: 'photo-f61849425', alt: 'A smooth white wall with a long rounded opening in soft light', w: 1280, h: 853,
    approved: false,
    sections: [
      { paragraphs: [
        'Many leadership teams already have dashboards. Sales has one, finance has another, operations keeps a spreadsheet that only two people fully understand. The charts are tidy, yet the monthly meeting still begins with a debate about which number is right and ends without a clear decision.',
        'The problem is rarely the chart. It is the distance between showing information and helping someone decide. Decision intelligence is a plain idea behind a grand name: start with the decisions people have to make, then work backwards to the information, rules and timing each one needs.',
      ] },
      { heading: 'List the decisions first', paragraphs: [
        'Ask your team which decisions they make every week and every month. Which orders to prioritize. Whether to chase a payment now or later. How much stock to reorder. Which leads deserve a call today. Write each one down with the person who owns it and how often it comes up.',
        'This list is usually shorter than the list of metrics on your dashboards, and far more useful. A number that informs no decision may still be interesting, but it should not crowd the ones that do.',
      ] },
      { heading: 'Give each decision what it needs', paragraphs: [
        'For each decision, ask three things. What would you need to see to make it well? How current must that information be? What would make you choose differently? The third question matters most. If no value of a number would change your action, the number is decoration.',
        'You may find that a decision needs information from two departments that define the same word differently. One counts a sale when the order is placed, another when the payment arrives. Settle the definition before building anything. It is unexciting work that prevents most arguments.',
      ] },
      { heading: 'Move from reporting to prompting', paragraphs: [
        'A dashboard waits to be opened. A decision system can also tell the right person when something needs attention: an invoice past its date, stock below a level you chose, an enquiry that has waited too long. A good alert names the item, says why it was raised and suggests what to do next.',
        'Be sparing. Too many alerts are soon ignored, including the important one. Begin with a few, and remove any that nobody acts on.',
      ] },
      { heading: 'Where AI helps, and where it does not', paragraphs: [
        'AI can help summarize long reports, spot unusual patterns and draft an explanation of what changed. It cannot repair records that are missing or wrong, and it should not quietly make choices that carry real consequences. Keep the person who owns the decision visibly in charge, and let them see what a suggestion is based on.',
        'Start with one decision that happens often. Define the information, agree the rule and watch how it is used for a few weeks. A small system that changes what someone does is worth more than a large one that is admired and left alone.',
      ] },
      { heading: 'Make the number trustworthy', paragraphs: [
        'A decision is only as good as the record behind it. For each figure that matters, name where it is first entered, who enters it and how late it can be. Show the date of the data beside the figure, so nobody mistakes last month for today. When two sources disagree, decide which one wins and write that down.',
        'You do not need to clean every record before you start. Clean the ones your chosen decision depends on. The rest can wait until a decision needs them.',
      ] },
      { heading: 'A simple test', paragraphs: [
        'Take one page of your current reporting into your next meeting. For each figure, ask who would act on it and how. Cross out the ones nobody can answer for. What remains is the beginning of a decision system, and often a much shorter report.',
      ] },
    ],
  },
  {
    slug: 'when-automation-makes-sense',
    cat: 'Automation',
    title: 'When automation makes business sense',
    line: 'Not every repeated task is worth automating. A few checks help you choose.',
    img: 'photo-f61739903', alt: 'An open notebook, a pencil, reading glasses and a phone on a white desk beside a laptop', w: 1280, h: 853,
    approved: false,
    sections: [
      { paragraphs: [
        'Automation is easy to want. Watching a capable person copy figures from one screen to another feels like waste, and it often is. But automating a task has its own costs: setting it up, watching it, fixing it when a form changes. The question is not whether a task can be automated. It is whether doing so leaves the business better off.',
      ] },
      { heading: 'Check how often and how steady', paragraphs: [
        'Frequency comes first. A task done many times a day repays effort that a task done once a quarter may never repay. Steadiness comes next. If the steps change every few weeks, the automation will need rework just as often, and someone has to notice that it needs it.',
        'Then look at exceptions. Ask the person who does the work how often something unusual happens: a missing field, a special discount, a customer who writes back in a different way. If half the cases are unusual, automate only the plain half and pass the rest to a person.',
      ] },
      { heading: 'Count the whole cost of the manual way', paragraphs: [
        'Time is the obvious cost, but not the only one. Re-typing introduces mistakes. Waiting for one person creates a queue when they are away. Information held in someone’s head cannot be checked. These can matter more than the minutes saved, and they are worth writing down beside the estimate of time.',
        'Make your own estimate with your own numbers. How often, how long, how many corrections. Rough figures that you believe are more useful than precise ones borrowed from elsewhere.',
      ] },
      { heading: 'Fix the process before you automate it', paragraphs: [
        'Map the steps as they happen today, including the informal ones. You will often find an approval that nobody needs, a report that nobody reads or the same detail entered twice. Remove what you can first. Automating a confused process gives you confusion that runs faster and is harder to see.',
      ] },
      { heading: 'Keep people where judgment matters', paragraphs: [
        'Automation should carry the routine and hand over the exceptions. Decide in advance which cases stop and wait for a person, who that person is and how they will be told. Money, personal data and messages to customers usually deserve a check, at least until you have seen the system behave for some time.',
        'Also decide what happens when it fails. A silent failure is the expensive kind. Someone should be told, and the work should be able to continue by hand.',
      ] },
      { heading: 'Plan who looks after it', paragraphs: [
        'Every automation needs an owner. That person knows what it does, hears about it when it stops and decides when it should change. Without an owner, small failures collect quietly until someone discovers that reports have been wrong for weeks.',
        'Write a short note that says what the automation reads, what it changes, who is told about problems and how to do the job by hand. A page is enough. It will save an afternoon the first time something breaks, and it lets a new colleague understand the process without asking the one person who built it.',
        'Revisit it from time to time. Businesses change: a new product, a new supplier, a different way of taking orders. An automation that fitted last year may now be doing the wrong thing very efficiently.',
      ] },
      { heading: 'A short test', paragraphs: [
        'A task is a good candidate when it is frequent, follows clear steps, uses information you can reach, has exceptions you can name and has an owner who wants it improved. If one of these is missing, it may be worth fixing that first. When all five are true, begin with a small version, run it beside the manual way for a short while and compare. Then decide with what you have seen.',
      ] },
    ],
  },
];

export const published = (production: boolean) => insights.filter((a) => a.approved || !production);

/** What this build shows: Vercel sets VERCEL_ENV to "production" only on the live site. */
export const live = () => published(process.env.VERCEL_ENV === 'production');
