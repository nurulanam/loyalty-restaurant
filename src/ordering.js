import {setQuantity,subtotal,basketLines} from './basket.mjs';
import './ordering.css';

const site=import.meta.env.VITE_WP_SITE?.replace(/\/+$/,'');
const cart=new Map();
const sample={currency:'BDT',digits:0,products:[
  ['House Cappuccino',220],['Butter Croissant',160],['Iced Matcha',260]
].map(([name,amount],i)=>({id:i+1,name,amount,max:20,image:`/item-${i}.webp`}))};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let menu=site?null:sample, pending=null, error=false, host, receipt='';
const money=n=>new Intl.NumberFormat(undefined,{style:'currency',currency:menu.currency,minimumFractionDigits:menu.digits,maximumFractionDigits:menu.digits}).format(n/(10**menu.digits));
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
function paint(){
  if(!host?.isConnected)return;
  const lines=menu?.products.map(p=>{
    const qty=cart.get(p.id)||0,src=image(p);
    return `<article class="menu-item">${src?`<img src="${esc(src)}" alt="" loading="lazy">`:''}<div><h3>${esc(p.name)}</h3><span>${money(p.amount)}</span></div><div class="stepper" aria-label="Quantity of ${esc(p.name)}"><button data-step="-1" data-p="${p.id}" aria-label="Remove one ${esc(p.name)}" ${qty?'':'disabled'}>−</button><output>${qty}</output><button data-step="1" data-p="${p.id}" aria-label="Add one ${esc(p.name)}" ${qty>=p.max?'disabled':''}>+</button></div></article>`
  }).join('');
  const count=[...cart.values()].reduce((a,b)=>a+b,0);
  host.innerHTML=`<div class="order-heading"><div><small>${site?'CAFÉ MENU':'PRACTICE MENU'}</small><h2>Order from the café</h2></div>${site&&menu?`<a href="${esc(trusted(menu.account).href)}" target="_blank" rel="noopener">My account</a>`:''}</div>${menu?`<p>${site?'Select your items, then finish on our secure store.':'Try a pickup order. No payment or real order will be sent.'}</p><div class="menu-lines">${lines||'<p>No items are available right now.</p>'}</div>${lines?`<button class="qr order-review" ${count?'':'disabled'}>Review order · ${count} ${count===1?'item':'items'} · ${money(subtotal(menu.products,cart))}</button>`:''}`:error?'<p>Couldn’t load the café menu.</p><button data-retry>Retry menu</button>':'<p role="status">Loading café menu…</p>'}<p role="status">${esc(receipt)}</p>`;
}
const review=document.createElement('dialog');review.className='order-sheet';review.setAttribute('aria-label','Review café order');document.body.append(review);
function openReview(){
  const selected=menu.products.filter(p=>cart.has(p.id));if(!selected.length)return;
  const link=site?trusted(site+'/'):null;if(link)link.searchParams.set('tc_basket',basketLines(cart));
  review.innerHTML=`<button class="close" aria-label="Close order review">×</button><small>${site?'CAFÉ ORDER':'PRACTICE PICKUP'}</small><h2>Your order</h2><ul>${selected.map(p=>`<li>${cart.get(p.id)} × ${esc(p.name)} <b>${money(p.amount*cart.get(p.id))}</b></li>`).join('')}</ul><p><strong>Subtotal: ${money(subtotal(menu.products,cart))}</strong></p>${link?`<p>Sign in or create a store account at checkout. The store confirms availability, tax, payment and fulfillment before you place your order.</p><a class="order-checkout" href="${esc(link.href)}" target="_blank" rel="noopener">Continue on store website ↗</a>`:`<form><label>Pickup name<input name="customer" required maxlength="60" pattern=".*\\S.*" autocomplete="given-name"></label><label>Pickup instructions (optional)<textarea name="note" maxlength="240"></textarea></label><p>Pickup at the counter · Pay at pickup (simulation)</p><button class="qr">Place practice order</button></form>`}`;
  review.querySelector('.close').onclick=()=>review.close();
  const form=review.querySelector('form');if(form)form.onsubmit=e=>{
    e.preventDefault();const data=new FormData(form);const name=String(data.get('customer')).trim();if(!name)return;
    receipt=`Practice order for ${name}: ${selected.map(p=>`${cart.get(p.id)} × ${p.name}`).join(', ')} · ${money(subtotal(menu.products,cart))}. ${data.get('note')?'Pickup note: '+data.get('note')+'. ':''}Nothing was sent to the café.`;
    cart.clear();review.close();paint();
  };
  review.showModal();
}
export function mountOrdering(node){
  host=node;if(!node)return;
  node.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-retry')){loadMenu();paint();return}
    if(b.matches('.order-review'))return openReview();
    const p=menu?.products.find(p=>p.id===Number(b.dataset.p));if(!p)return;
    receipt='';setQuantity(cart,p,(cart.get(p.id)||0)+Number(b.dataset.step));paint();
    host.querySelector(`button[data-p="${p.id}"][data-step="${b.dataset.step}"]:not(:disabled)`)?.focus({preventScroll:true});
  };
  paint();if(site&&!menu&&!error)loadMenu();
}
