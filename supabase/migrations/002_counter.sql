create table public.counter_receipt(receipt text primary key, member uuid not null references auth.users(id) on delete cascade, item smallint not null check(item between 0 and 2), redeem boolean not null);
alter table public.counter_receipt enable row level security;
revoke all on public.counter_receipt from public, anon, authenticated;
create function public.counter_event(receipt_id text, member_id uuid, item_id smallint, claim boolean) returns void language plpgsql security invoker set search_path='' as $$
begin
 insert into public.counter_receipt values(receipt_id,member_id,item_id,claim);
 if claim then
 update public.loyalty_balance set stamps=stamps-6 where member=member_id and item=item_id and stamps>=6;
 if not found then raise exception 'Six stamps required'; end if;
 else
 insert into public.loyalty_balance values(member_id,item_id,1) on conflict(member,item) do update set stamps=public.loyalty_balance.stamps+1;
 end if;
end $$;
revoke all on function public.counter_event(text,uuid,smallint,boolean) from public,anon,authenticated;
grant execute on function public.counter_event(text,uuid,smallint,boolean) to service_role;
