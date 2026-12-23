-- Booking tables. Times of day are minutes after midnight in Puerto Rico.
-- No prices here: the owner enters them in Ajustes.

create extension if not exists btree_gist;

create table business (
  id boolean primary key default true check (id), -- one row
  phone text not null default '',
  license text not null default '',
  urgent_hours text not null default '',
  reply_before int not null default 960,
  reply_by int not null default 1140,
  reply_next_day int not null default 720,
  travel int not null default 30 check (travel >= 0),
  closing int not null default 1020,
  weeks_ahead int not null default 3 check (weeks_ahead > 0),
  work_days int[] not null default '{1,2,3,4,5}'
);
insert into business default values;

create table towns (
  id text primary key,
  position int not null,
  name text not null,
  active boolean not null
);

create table services (
  id text primary key,
  position int not null,
  active boolean not null,
  name jsonb not null,  -- {"es": "", "en": ""}
  about jsonb not null,
  covers jsonb not null,
  price_type text check (price_type in ('fixed', 'from', 'perUnit', 'quote', 'free')),
  amount numeric(10, 2) check (amount >= 0),
  ivu text check (ivu in ('included', 'added')),
  credited boolean not null,
  minutes int not null check (minutes > 0),
  extra_unit_minutes int not null check (extra_unit_minutes >= 0),
  asks_units boolean not null,
  urgent boolean not null
);

create table town_prices (
  service text references services on delete cascade,
  town text references towns on delete cascade,
  amount numeric(10, 2) not null check (amount >= 0),
  primary key (service, town)
);

create table price_changes (
  id bigint generated always as identity primary key,
  at timestamptz not null,
  service text not null,
  old_price text not null,
  new_price text not null
);

create table closed_days (day date primary key);

-- A week listed here has a private draft, even when the draft is empty.
create table draft_weeks (week date primary key);

-- Arrival windows. Customers see the ones where draft is false.
create table openings (
  draft boolean not null,
  id text not null,
  day date not null,
  town text not null references towns,
  start_min int not null check (start_min >= 0),
  end_min int not null check (end_min <= 1440),
  primary key (draft, id),
  check (start_min < end_min),
  constraint openings_overlap exclude using gist (draft with =, day with =, int4range(start_min, end_min) with &&)
);

-- Visits, quick visits, blocks and call requests.
create table jobs (
  id text primary key,
  seq bigint generated always as identity,
  code text not null unique check (length(code) >= 16), -- private link
  retry_key text not null,
  status text not null check (status in ('requested', 'late', 'offered', 'confirmed', 'followup', 'call', 'completed', 'noshow', 'declined', 'withdrawn', 'canceled', 'blocked')),
  source text not null check (source in ('web', 'quick', 'block', 'call')),
  lang text not null check (lang in ('es', 'en')),
  service text references services,
  town text references towns,
  units int not null check (units > 0),
  unit_type text check (unit_type in ('split', 'central', 'window', 'unknown')),
  name text not null,
  phone text not null,
  address text not null,
  area text not null,
  landmark text not null,
  floor text check (floor in ('first', 'second', 'apartment')),
  gate boolean not null,
  pin text not null,
  note text not null,
  best_time text not null,
  priority boolean not null,
  reply_by timestamptz,
  proposal_by text check (proposal_by in ('owner', 'customer')),
  proposal_until timestamptz,
  price jsonb, -- the price this customer saw
  quote text check (quote in ('sent', 'won', 'lost', 'silent')),
  quote_at timestamptz,
  sent text[] not null,
  created_at timestamptz not null,
  check ((proposal_by is null) = (proposal_until is null))
);
-- Sending the same form twice cannot create two jobs.
create unique index jobs_retry_key on jobs (retry_key) where retry_key <> '';

-- The times of each job. "holds" keeps other jobs out of that time.
-- One job may hold its old and its new time together, even if they overlap.
create table job_times (
  job text not null references jobs on delete cascade,
  proposed boolean not null,
  position int not null,
  opening text not null,
  day date not null,
  town text not null references towns,
  start_min int not null check (start_min >= 0),
  end_min int not null check (end_min <= 1440),
  holds boolean not null,
  primary key (job, proposed, position),
  check (start_min < end_min),
  constraint one_job_per_time exclude using gist (day with =, int4range(start_min, end_min) with &&, job with <>) where (holds)
);

create table job_history (
  job text not null references jobs on delete cascade,
  position int not null,
  at timestamptz not null,
  who text not null check (who in ('owner', 'customer', 'system')),
  what jsonb not null,
  primary key (job, position)
);
