-- The owner's times and prices are the same in every town, so the town is now only part of the address.
-- jobs.town holds its name. openings.town, job_times.town, towns and town_prices are no longer used.
alter table jobs drop constraint jobs_town_fkey;
update jobs set town = towns.name from towns where towns.id = jobs.town;
alter table openings alter column town drop not null;
alter table job_times alter column town drop not null;
