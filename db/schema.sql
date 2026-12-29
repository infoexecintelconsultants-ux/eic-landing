-- The site's tables. Safe to run again: npm run db:setup

-- One row per completed assessment. Anonymous: no address, no IP, nothing about the browser.
create table if not exists assessments (
  id                uuid primary key, -- made by the browser
  answers           smallint[] not null, -- option positions; questions_version says what they mean
  questions_version integer not null,
  efficiency        text not null,
  readiness         text not null,
  automation        text not null,
  decisions         text not null,
  source_page       text,
  created_at        timestamptz not null default now()
);

-- One row per enquiry, or per visitor who asked for their assessment by email.
create table if not exists leads (
  ref            integer generated always as identity (start with 1001) primary key, -- the number shown to people
  submission_id  uuid not null unique, -- made by the browser, so a retry never stores the lead twice
  kind           text not null check (kind in ('enquiry', 'assessment')),
  name           text check (name is not null or kind = 'assessment'),
  email          text not null,
  company        text check (company is not null or kind = 'assessment'),
  industry       text,
  size           text,
  challenge      text,
  assessment_id  uuid references assessments (id),
  source_page    text, -- path and query, so campaign tags are kept
  notice_version text not null, -- which privacy wording the visitor saw
  spam_status    text not null default 'clean' check (spam_status in ('clean', 'unverified', 'suspected_spam')),
  created_at     timestamptz not null default now()
);

-- A table made by an earlier version is brought up to date here: `create table if not exists` leaves it alone.
-- industry and size stay above: older leads hold them. The default on kind lets the older code keep saving during a release.
alter table leads
  add column if not exists kind text not null default 'enquiry' check (kind in ('enquiry', 'assessment')),
  add column if not exists assessment_id uuid references assessments (id),
  add column if not exists role text,
  add column if not exists interest text,
  alter column name drop not null,
  alter column company drop not null;
alter table leads drop constraint if exists leads_spam_status_check;
alter table leads add constraint leads_spam_status_check check (spam_status in ('clean', 'unverified', 'suspected_spam'));

-- The outbox: every email is stored with its lead, then sent and retried from here (lib/outbox.ts).
create table if not exists emails (
  id              integer generated always as identity primary key,
  lead_ref        integer not null references leads (ref) on delete cascade,
  kind            text not null check (kind in ('alert', 'confirmation')),
  recipient       text, -- empty on an alert: it goes to LEAD_ALERT_TO
  reply_to        text,
  subject         text not null,
  html            text not null, -- kept, because the provider refuses a retry whose content changed
  text            text not null,
  status          text not null default 'pending' check (status in ('pending', 'sent', 'delivered', 'bounced', 'complained', 'failed')),
  attempts        integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  unclear_since   timestamptz, -- first try that may have gone out without an answer
  provider_id     text,
  last_error      text,
  created_at      timestamptz not null default now(),
  sent_at         timestamptz,
  unique (lead_ref, kind)
);
create index if not exists emails_due on emails (next_attempt_at) where status = 'pending';
