-- Apply transactionally. Existing ready balances get a full window at upgrade.
lock table public.loyalty_balance in share row exclusive mode;
create table public.wallet_reward(
 id bigint generated always as identity primary key, member uuid not null references auth.users(id) on delete cascade,
 item smallint not null, earned timestamptz not null default now(), expires timestamptz not null default(now()+interval '72 hours'),
 claimed timestamptz, settled boolean not null default false
);
create index wallet_reward_member_item on public.wallet_reward(member,item,expires);
alter table public.wallet_reward enable row level security;
revoke all on public.wallet_reward from public,anon,authenticated;
grant select on public.wallet_reward to authenticated;
create policy own_rewards on public.wallet_reward for select to authenticated using(member=auth.uid());
insert into public.wallet_reward(member,item) select member,item from public.loyalty_balance cross join lateral generate_series(1,stamps/6);
create or replace function public.counter_event(receipt_id text,member_id uuid,item_id smallint,claim boolean) returns void language plpgsql security invoker set search_path='' as $$
declare expired_count integer; balance integer; chosen bigint; event_time timestamptz;
begin
 insert into public.counter_receipt values(receipt_id,member_id,item_id,claim);
 insert into public.loyalty_balance values(member_id,item_id,0) on conflict do nothing;
 perform 1 from public.loyalty_balance where member=member_id and item=item_id for update;
 event_time:=clock_timestamp();
 update public.wallet_reward set settled=true where member=member_id and item=item_id and not settled and expires<=event_time;
 get diagnostics expired_count=row_count;
 update public.loyalty_balance set stamps=stamps-6*expired_count where member=member_id and item=item_id returning stamps into balance;
 if claim then
   select id into chosen from public.wallet_reward where member=member_id and item=item_id and not settled and expires>event_time order by expires,id limit 1;
   if chosen is null then raise exception 'No unexpired reward'; end if;
   update public.wallet_reward set claimed=event_time,settled=true where id=chosen;
   update public.loyalty_balance set stamps=stamps-6 where member=member_id and item=item_id;
 else
   update public.loyalty_balance set stamps=stamps+1 where member=member_id and item=item_id;
   if (balance+1)%6=0 then insert into public.wallet_reward(member,item,earned,expires) values(member_id,item_id,event_time,event_time+interval '72 hours'); end if;
 end if;
end $$;
