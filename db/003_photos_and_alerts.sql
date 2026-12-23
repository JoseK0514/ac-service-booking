-- Customer photos. They leave with their visit. Only the server hands them out.
create table photos (
  id text primary key check (length(id) >= 16),
  seq bigint generated always as identity,
  job text not null references jobs on delete cascade,
  size int not null,
  data bytea not null,
  created_at timestamptz not null,
  check (size = octet_length(data))
);
create index on photos (job);

-- Emails to the owner. Written together with the customer's change, so none gets lost.
create table alerts (
  id text primary key,
  job text not null references jobs on delete cascade,
  kind text not null check (kind in ('new', 'call', 'time', 'accepted', 'declined', 'canceled')),
  subject text not null,
  body text not null,
  created_at timestamptz not null,
  tried_at timestamptz,
  sent_at timestamptz,
  seen_at timestamptz, -- the owner opened Today or answered, or a newer alert replaced this one
  second_id text, -- the email service's number for the scheduled second email
  second_closed boolean not null default false
);
create index on alerts (job);
create index on alerts (created_at);
