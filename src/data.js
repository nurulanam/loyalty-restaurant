import {settle} from './reward-window.mjs';
export {progress} from "./progress.mjs";
import {cafeMenu} from './cafe-menu.mjs';
import {finishOrder,placeReward} from './order-ledger.mjs';
export const live=import.meta.env.MODE !== 'usb' && !!import.meta.env.VITE_SUPABASE_URL;
export const items=live?[['House Cappuccino','Coffee','coffee','/item-0.webp'],['Butter Croissant','Bakery','croissant','/item-1.webp'],['Iced Matcha','Tea','leaf','/item-2.webp']]:cafeMenu.products.map(p=>[p.name,p.category,({Drinks:'coffee',Snacks:'croissant','Coffee beans':'coffee',Desserts:'cake-slice'})[p.category],p.image]);
const balanceKey='tableclub.preview.stamps.v1';
const readBalances=()=>JSON.parse(localStorage.getItem(balanceKey)||'{"1":4,"2":2,"3":6}');
const ledgerKey='tableclub.preview.orders.v1';
function readLedger(){const saved=localStorage.getItem(ledgerKey);const ledger=settle(JSON.parse(saved)||{balances:readBalances(),orders:[]},Date.now());const json=JSON.stringify(ledger);if(saved!==json)localStorage.setItem(ledgerKey,json);return ledger}
export const orderHistory=()=>readLedger().orders;
export function completePreview(lines,table){const {ledger,unlocked}=finishOrder(readLedger(),{id:crypto.randomUUID(),at:Date.now(),table,lines},!live);localStorage.setItem(ledgerKey,JSON.stringify(ledger));return unlocked}
export function claimPreview(i,table,id,key){if(live)return false;const ledger=placeReward(readLedger(),cafeMenu.products[i],table,id,Date.now(),key);if(!ledger)return false;localStorage.setItem(ledgerKey,JSON.stringify(ledger));return true}
export async function load(){if(!live){let id=localStorage.member||(localStorage.member=crypto.randomUUID());const {balances,rewards,orders}=readLedger();return {id,orderCount:orders.length,rewards:rewards.map(r=>({...r,index:cafeMenu.products.findIndex(p=>p.id===r.item)})),counts:cafeMenu.products.map(p=>balances[p.id]||0)}}const {createClient}=await import('@supabase/supabase-js');const db=createClient(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_KEY);let {data,error}=await db.auth.getSession();if(error)throw error;let user=data.session?.user;if(!user){const r=await db.auth.signInAnonymously();if(r.error)throw r.error;user=r.data.user}const r=await db.from('loyalty_balance').select('item,stamps').eq('member',user.id);if(r.error)throw r.error;const log=await db.from('wallet_reward').select('id,item,earned,expires,claimed,settled');if(log.error && !['PGRST205','42P01'].includes(log.error.code))throw log.error;
const rewards=log.data?.map(v=>({key:v.id,index:v.item,earned:Date.parse(v.earned),expires:Date.parse(v.expires),claimed:v.claimed?Date.parse(v.claimed):null,status:v.claimed?'claimed':Date.parse(v.expires)<=Date.now()?'expired':'ready',unposted:!v.settled&&!v.claimed&&Date.parse(v.expires)<=Date.now()}));
return {id:user.id,rewards,counts:items.map((_,i)=>Math.max(0,(r.data.find(x=>x.item===i)?.stamps??0)-6*(rewards?.filter(t=>t.index===i&&t.unposted).length||0)))}}
