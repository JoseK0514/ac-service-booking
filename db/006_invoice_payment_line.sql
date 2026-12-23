-- What the owner types as the payment method on one invoice. The text in the settings only starts it.
alter table invoices add column pay_with text not null default '';
