-- The assistant that answers customers' questions. Off until the owner turns it on.
alter table business add column assistant boolean not null default false;

-- Questions in the last day, to stop floods. No question is kept: only when it came and the same scrambled address as request_counts.
create table question_counts (
  visitor text not null,
  at timestamptz not null
);
create index on question_counts (at);
