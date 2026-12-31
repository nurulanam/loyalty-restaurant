import {emptyCafe} from './empty-cafe';
import giftIcon from './icons/gift.svg?raw';
import {menuMoney} from './menu-money.mjs';
import {categoryOf,menuCategories} from './menu-categories.mjs';
import {completePreview,orderHistory,live} from './data';
import {basketLines} from './basket.mjs';
import {cafeMenu as sample,customize} from './cafe-menu.mjs';
import './ordering.css';

const site=import.meta.env.VITE_WP_SITE?.replace(/\/+$/,'');
const cart=new Map();
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let menu=site?null:sample, pending=null, error=false, host, receipt='';
const money=n=>menuMoney(n,menu.currency,menu.digits);
function trusted(url){const u=new URL(url,site+'/');if(u.protocol!=='https:' || u.origin!==new URL(site).origin)throw Error('Invalid store URL');return u}
function image(p){if(!p.image)return '';if(!site)return p.image;try{const u=new URL(p.image);return u.protocol==='https:'?u.href:''}catch{return ''}}
async function loadMenu(){
  if(pending)return pending;
  error=false;
  pending=(async()=>{
    try{
      const r=await fetch(trusted(site+'/wp-json/table-club/v1/menu'),{signal:AbortSignal.timeout(15000)});
      if(!r.ok)throw Error();const data=await r.json();
      if(!Array.isArray(data.products)||!Number.isInteger(data.digits)||data.digits<0||data.digits>6||!/^[A-Z]{3}$/.test(data.currency))throw Error();
      trusted(data.account);
      for(const p of data.products)if(!Number.isSafeInteger(p.id)||p.id<1||typeof p.name!=='string'||!Number.isSafeInteger(p.amount)||p.amount<0||!Number.isInteger(p.max)||p.max<1||p.max>20)throw Error();
      menu=data;
    }catch{error=true}finally{pending=null;paint()}
  })();return pending;
}
let category='All',limit=3;
import {tableNumbers} from './order-ledger.mjs';
const photo=p=>image(p)||'/table-club.webp';
const sheet=document.createElement('section');sheet.className='order-sheet order-page';
let navigate;
export function mountOrderPage(node){node.append(sheet)}
let currentOrder=null,previousItem=null;
export const orderSnapshot=()=>({currentOrder,previousItem});
export function restoreOrder(snapshot){previousItem=snapshot.previousItem;const view=snapshot.currentOrder;if(view==='orders')showOrders();else if(view==='bag')openBag();else choose(view)}
export function backOrder(){if(currentOrder==='bag'&&previousItem){const p=previousItem;previousItem=null;choose(p);return true}return false}
function backToMenu(){navigate('dashboard');const menu=document.querySelector('.cafe-order');menu?.scrollIntoView({block:'start'});menu?.querySelector('button')?.focus({preventScroll:true})}
function display(title,markup,inlineHeader=false){
  const back='<button class="bag-link order-back">← Café menu</button>';
  sheet.setAttribute('aria-label',title);sheet.innerHTML=inlineHeader?`<div class="orders-title"><h1 tabindex="-1">${esc(title)}</h1>${back}</div>${markup}`:`${back}${markup.replace('<h2>','<h1 tabindex="-1">').replace('</h2>','</h1>')}`;
  sheet.querySelector('.order-back').onclick=backToMenu;
  if(!sheet.isConnected)navigate('order');window.scrollTo(0,0);sheet.querySelector('h1')?.focus({preventScroll:true});
}
const total=()=>[...cart.values()].reduce((s,l)=>s+l.qty*l.unit,0);
function paint(){
  if(!host?.isConnected)return;
  const cats=menuCategories(menu?.products||[]);
  const products=menu?.products.filter(p=>category==='All'||categoryOf(p)===category);
  const count=[...cart.values()].reduce((s,l)=>s+l.qty,0);
  const categoryOffset=host.querySelector('.menu-categories')?.scrollLeft||0;
  host.innerHTML=`<div class="order-heading"><div><small>FROM THE COUNTER</small><h2>Café menu</h2></div>${site?(menu?`<a href="${esc(trusted(menu.orders||menu.account).href)}" target="_blank" rel="noopener">My orders</a>`:''):'<button class="bag-link" data-orders>My orders</button>'}${count?`<button class="bag-link" data-bag>Bag (${count})</button>`:''}</div>${menu?`<div class="menu-categories" role="group" aria-label="Menu categories">${cats.map((c,i)=>`<button data-cat="${i}" aria-pressed="${c===category}">${esc(c)}</button>`).join('')}</div><div class="menu-lines">${products.slice(0,limit).map(p=>`<button class="menu-item browse-item" data-p="${p.id}"><img src="${esc(photo(p))}" alt="" loading="lazy"><span class="item-text"><strong>${esc(p.name)}</strong><span>${money(p.amount)}</span></span><span aria-hidden="true">→</span></button>`).join('')||'<p>No items available.</p>'}</div>${products.length>limit?`<button class="bag-link load-menu" data-more>Load more · ${products.length-limit} remaining</button>`:''}`:error?'<p>Couldn’t load the café menu.</p><button data-retry>Retry menu</button>':'<p role="status">Loading menu…</p>'}${site&&menu?`<a href="${esc(trusted(menu.account).href)}" target="_blank" rel="noopener">My account</a>`:''}<p role="status">${esc(receipt)}</p>`;
  const strip=host.querySelector('.menu-categories');if(strip)strip.scrollLeft=categoryOffset;
  host.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-orders'))return showOrders();
    if(b.hasAttribute('data-more')){limit+=3;paint();return}
    if(b.hasAttribute('data-cat')){limit=3;category=cats[Number(b.dataset.cat)];paint();host.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
    else if(b.hasAttribute('data-retry')){loadMenu();paint()}
    else if(b.hasAttribute('data-bag'))openBag();else choose(menu.products.find(p=>p.id===Number(b.dataset.p)));
  };
}
export function profileOrdersAction(icon){
  if(!site)return `<button type="button" data-profile-orders>${icon} My orders</button>`;
  return menu?`<a href="${esc(trusted(menu.orders||menu.account).href)}" target="_blank" rel="noopener">${icon} My orders</a>`:`<button type="button" data-profile-orders>${icon} My orders</button>`;
}
export function showOrders(){currentOrder='orders';previousItem=null;
  if(site){display('My orders',`<p>Open your café account to view your orders.</p><button class="bag-link" data-store>Load account link</button>`,true);
    const btn=sheet.querySelector('[data-store]');btn.onclick=async()=>{btn.disabled=true;await loadMenu();if(menu){btn.outerHTML=profileOrdersAction('')}else{btn.disabled=false;btn.textContent='Retry account link'}};btn.click();return}

  const rows=orderHistory().map(o=>{
    const at=new Date(o.at),status=o.status==='delivered'?'Delivered':'Completed';
    return `<article class="history-order"><span class="order-status">${status}</span><ul>${o.lines.map(l=>`<li><strong>${esc(l.qty)} × ${esc(l.name)}${o.reward?`<i class="order-gift" aria-hidden="true">${giftIcon}</i>`:''}</strong>${l.details?`<span${o.reward?' class="reward-detail"':''}>${esc(l.details)}</span>`:''}${o.earned?`<span>+${esc(l.qty)} ${l.qty===1?'stamp':'stamps'}</span>`:''}</li>`).join('')}</ul><div class="order-meta"><span>Table ${esc(o.table)} · ${esc(at.toLocaleDateString())} · ${esc(at.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}))}</span><b>${money(o.lines.reduce((n,l)=>n+l.qty*l.unit,0))}</b></div></article>`;
  });display('My orders',rows.join('')||`<div class="empty-orders">${emptyCafe}<p>No orders yet. Your completed table orders will appear here.</p></div>`,true);

}
function choose(p){currentOrder=p;previousItem=null;
  const groups=p.groups||[];
  const left=p.max-[...cart.values()].filter(l=>l.id===p.id).reduce((sum,l)=>sum+l.qty,0);
  display(p.name,`<small>${esc(categoryOf(p))}</small><h2>${esc(p.name)}</h2>${image(p)?`<img class="menu-detail-photo" src="${esc(image(p))}" alt="">`:''}<p>${esc(p.description||'Select a quantity for your bag.')}</p><form>${groups.map(([label,...options],i)=>`<fieldset class="picks"><legend>${esc(label)}</legend>${options.map(([text,extra],j)=>`<label><input type="radio" name="opt${i}" value="${j}" ${j===0?'checked':''}><span>${esc(text)}${extra?' + '+money(extra):''}</span></label>`).join('')}</fieldset>`).join('')}<fieldset class="picks"><legend>Quantity</legend><div class="stepper"><button type="button" data-minus aria-label="Decrease quantity">−</button><output aria-live="polite">1</output><button type="button" data-plus aria-label="Increase quantity">+</button></div></fieldset><button class="qr order-review" ${left<1?'disabled':''}></button></form>`);
  const form=sheet.querySelector('form'),button=form.querySelector('.order-review');let qty=1;
  const line=()=>customize(p,groups.map((_,i)=>Number(form.elements[`opt${i}`].value)));
  function update(){form.querySelector('output').textContent=qty;form.querySelector('[data-minus]').disabled=qty<=1;form.querySelector('[data-plus]').disabled=qty>=left;button.disabled=left<1;button.textContent=left<1?'Maximum quantity in bag':`Add to bag · ${money(line().unit*qty)}`}
  form.querySelector('[data-minus]').onclick=()=>{qty--;update()};form.querySelector('[data-plus]').onclick=()=>{qty++;update()};
  form.oninput=update;update();form.onsubmit=e=>{e.preventDefault();if(button.disabled||qty<1||qty>left)return;const l=line();cart.set(l.key,{...l,qty:(cart.get(l.key)?.qty||0)+qty});receipt='';paint();openBag()};
}
function openBag(){if(!sheet.isConnected)previousItem=null;else if(currentOrder&&typeof currentOrder==='object')previousItem=currentOrder;currentOrder='bag';
  const lines=[...cart.values()];if(!lines.length){backToMenu();return}
  const link=site?trusted(site+'/'):null;if(link)link.searchParams.set('tc_basket',basketLines(new Map(lines.map(l=>[l.id,l.qty]))));
  display('Your bag',`<small>CAFÉ ORDER</small><h2>Your bag</h2><ul>${lines.map((l,i)=>`<li><span>${l.qty} × ${esc(l.name)}<br><small>${esc(l.details)}</small></span><b>${money(l.unit*l.qty)}</b><button data-remove="${i}" aria-label="Remove ${esc(l.name)}">Remove</button></li>`).join('')}</ul><p><strong>Subtotal: ${money(total())}</strong></p><form><fieldset class="picks tables"><legend>Choose your table</legend>${tableNumbers.map(n=>`<label><input name="table" type="radio" value="${n}" required><span>${n}</span></label>`).join('')}</fieldset><p>${link?'The store confirms the final price at checkout.':'Table order preview. No payment or kitchen ticket will be sent.'}</p><button class="qr">${link?'Continue to checkout':'Complete table order'}</button></form>`);
  sheet.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart.delete(lines[Number(b.dataset.remove)].key);paint();openBag()});
  const form=sheet.querySelector('form');form.onsubmit=e=>{e.preventDefault();const table=Number(new FormData(form).get('table'));if(!tableNumbers.includes(table)||!cart.size)return;
    if(link){link.searchParams.set('tc_table',String(table));window.open(link.href,'_blank','noopener');return}
    const unlocked=completePreview(lines,table);receipt=`Table ${table} · ${lines.map(l=>`${l.qty} × ${l.name}${l.details?' ('+l.details+')':''}`).join(', ')} · ${money(total())}. ${!live?'Item stamps added to your preview wallet. ':''}No order was sent.`;cart.clear();backToMenu();if(!live)window.dispatchEvent(new CustomEvent('wallet:order-complete',{detail:unlocked}));
  };
}
export function mountOrdering(node,visit){navigate=visit;host=node;if(!node)return;paint();if(site&&!menu&&!error)loadMenu()}
