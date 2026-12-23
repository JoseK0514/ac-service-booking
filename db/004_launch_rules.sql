-- How long to keep a customer's details after the last activity. Empty means the owner has not chosen.
alter table business add column keep_months int check (keep_months in (6, 12, 24, 60));

-- The reminder one hour before the owner's reply deadline.
alter table alerts
  add column failed boolean not null default false, -- the last try did not leave
  add column remind_at timestamptz,
  add column reminder_id text, -- the email service's number for it
  add column reminder_closed boolean not null default false,
  add column done_at timestamptz; -- the owner answered, or a newer alert replaced this one

-- New requests in the last day, to stop floods. "visitor" is a scrambled connection address that changes each day.
create table request_counts (
  visitor text not null,
  at timestamptz not null
);
create index on request_counts (at);
