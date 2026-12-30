create table public.loyalty_balance (
 member uuid references auth.users(id) on delete cascade,
 item smallint check(item between 0 and 2), stamps integer not null check(stamps>=0),
 primary key(member,item)
);
alter table public.loyalty_balance enable row level security;
revoke all on public.loyalty_balance from public, anon, authenticated;
grant select on public.loyalty_balance to authenticated;
create policy own_wallet on public.loyalty_balance for select to authenticated using(member=auth.uid());
