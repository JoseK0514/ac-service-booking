-- The owner can delete a service. One that a job uses stays here, hidden, so the job keeps its name.
-- business.closing is no longer used: the hours of each week say when the owner works.
alter table services add column removed boolean not null default false;
