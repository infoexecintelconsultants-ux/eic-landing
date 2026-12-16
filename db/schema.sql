-- Every enquiry from the site. Safe to run again: npm run db:setup
create table if not exists leads (
  ref            integer generated always as identity (start with 1001) primary key, -- the number shown to people
  submission_id  uuid not null unique, -- made by the browser, so a retry never stores the lead twice
  name           text not null,
  email          text not null,
  company        text not null,
  industry       text,
  size           text,
  challenge      text,
  source_page    text, -- path and query, so campaign tags are kept
  notice_version text not null, -- which privacy wording the visitor saw
  spam_status    text not null default 'clean' check (spam_status in ('clean', 'suspected_spam')),
  created_at     timestamptz not null default now()
);
