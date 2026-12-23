-- Invoices, their payments, and what the owner writes on every invoice.
alter table business
  add column tax_rate numeric(6, 3) check (tax_rate > 0 and tax_rate < 100), -- empty until the owner writes it
  add column merchant text not null default '', -- number in the merchant registry
  add column days_to_pay int check (days_to_pay between 0 and 90),
  add column first_invoice int not null default 1 check (first_invoice > 0),
  add column how_to_pay text not null default '',
  add column billing_address text not null default '';

create table invoices (
  id text primary key check (length(id) >= 16), -- part of the private link
  seq bigint generated always as identity,
  job text not null references jobs,
  number int unique check (number > 0),
  status text not null check (status in ('draft', 'issued', 'void')),
  lang text not null check (lang in ('es', 'en')),
  to_name text not null,
  to_address text not null,
  lines jsonb not null,
  ivu text check (ivu in ('added', 'included', 'none')),
  tax_rate numeric(6, 3), -- copied when it goes out
  credit numeric(10, 2) not null check (credit >= 0),
  days int not null check (days between 0 and 90),
  note text not null,
  issued date,
  due date,
  reminded_at timestamptz,
  created_at timestamptz not null,
  check ((status = 'draft') = (number is null)),
  check ((status = 'draft') = (issued is null)),
  check ((status = 'draft') = (due is null)),
  check (due >= issued)
);
create index on invoices (job);

create table payments (
  id text primary key,
  seq bigint generated always as identity,
  invoice text not null references invoices on delete cascade,
  paid_on date not null,
  amount numeric(10, 2) not null check (amount > 0),
  method text not null check (method in ('cash', 'ath', 'check', 'card', 'transfer', 'other'))
);
create index on payments (invoice);
