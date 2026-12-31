import {membership} from './membership.mjs';
import {backNavigation} from './back-nav.mjs';
import {timeLeft} from './reward-window.mjs';
import {tableNumbers} from './order-ledger.mjs';
import {rewardStage} from './reward-party';
import {cafeMenu} from './cafe-menu.mjs';
import { mountOrdering,mountOrderPage,profileOrdersAction,showOrders,backOrder,orderSnapshot,restoreOrder } from './ordering';
import { inboxMessage, recordDelivery } from './practice-alerts.mjs';
import { greeting, dashboardActivity } from './greeting.mjs';
import cafeSeparator from './cafe-separator.svg?raw';
import { Capacitor, registerPlugin } from '@capacitor/core';
const feedback=registerPlugin('WalletFeedback');
function pulse(event){if(Capacitor.getPlatform()==='android'&&localStorage.getItem('tableclub.pref.haptics')!=='off')feedback.pulse({event}).catch(()=>{});}
import { cardMessage } from './card-copy.mjs';
import { bindPull } from './pull.mjs';
import { score, showsStampCard } from './progress.mjs';
import { scheduleNotificationPrompt } from './notification-prompt.mjs';
import { androidAlerts, observePracticeAlerts, schedulePracticeAlerts, checkAlerts, requestAlerts } from './phone-alerts';

import './style.css';import './spacing.css';import QRCode from 'qrcode';import {items,load,live,progress,claimPreview} from './data';const icons=import.meta.glob('./icons/*.svg',{eager:true,query:'?raw',import:'default'});const I=n=>icons[`./icons/${n}.svg`]||'';let state={id:null,counts:[]},filter='All cards';const modal=document.querySelector('dialog');function sheet(content,kind=""){modal.className=kind;modal.removeAttribute("aria-labelledby");modal.innerHTML=`<button class="close" aria-label="Close">${I('x')}</button>${content}`;const title=modal.querySelector('h2');if(title){title.id ||= "sheet-title";modal.setAttribute("aria-labelledby",title.id)}modal.showModal();modal.querySelector('.close').onclick=()=>modal.close()}modal.onclick=e=>{if(e.target===modal)modal.close()};function pass(){
  if(!state.id)return;
  sheet(`<div class="pass-grip" aria-hidden="true"></div><div class="pass-body"><small>TABLE CLUB / MEMBER PASS</small><h2 id="pass-title">My QR code</h2><p>${live?'Let staff scan this code to add a stamp or redeem a reward.':'Use this sample code to test scanning. It won’t add real stamps.'}</p><div class="pass-code"><canvas role="img" aria-label="Your scannable member QR code"></canvas></div><div class="pass-id">${live?'Member':'Guest member'} · ${state.id.slice(0,8).toUpperCase()}</div><button class="pass-done">Close pass</button></div>`, 'pass-sheet');
  modal.setAttribute('aria-labelledby','pass-title');
  modal.querySelector('.pass-done').onclick=()=>modal.close();
  bindGrip();
  QRCode.toCanvas(modal.querySelector('canvas'),state.id,{width:248,margin:4});
}
function bindGrip(){
  const grip=modal.querySelector('.pass-grip');
  let start;
  const reset=()=>{start=undefined;modal.style.removeProperty('translate')};
  grip.onpointermove=e=>{if(start!==undefined)modal.style.translate=`0 ${Math.max(0,e.clientY-start)}px`};
  grip.onlostpointercapture=reset;
  grip.onpointercancel=reset;
  grip.onpointerdown=e=>{start=e.clientY;grip.setPointerCapture(e.pointerId)};
  grip.onpointerup=e=>{if(e.clientY-start>45)modal.close();reset()};
}
function panel(title, eyebrow, content){
  sheet(`<div class="pass-grip" aria-hidden="true"></div><div class="panel-body"><small>${eyebrow}</small><h2 id="panel-title">${title}</h2>${content}<button class="pass-done">Done</button></div>`, 'pass-sheet preferences-panel');
  modal.setAttribute('aria-labelledby','panel-title');
  modal.querySelector('.pass-done').onclick=()=>modal.close();
  bindGrip();
}
const prefKey=name=>`tableclub.pref.${name}`;
const enabled=name=>localStorage.getItem(prefKey(name))==='on';
function applyMotion(){document.documentElement.classList.toggle('quiet-motion',enabled('reduceMotion'))}
applyMotion();
function restaurantDetails(){
  panel('Table Club','ABOUT THE CAFÉ',`
    <img class="about-mark" src="/table-club.webp" alt="">
    <p>Our café menu pairs coffee and tea with bakery favorites. The ${items[0][0]}, ${items[1][0]}, and ${items[2][0]} each have their own loyalty card.</p>
    <h3>A treat for regulars</h3>
    <p>Buy the same item six times to earn one more on us. Show your member QR at the counter to collect stamps or claim your reward.</p>
    <footer class="developer-credit">Developed by <a href="https://obliquecode.com" target="_blank" rel="noopener noreferrer">Oblique Code</a></footer>`);
}
function profilePage(totals){
  const level=membership(state.orderCount);
  const shortId=state.id?.slice(0,8).toUpperCase();
  const progress=state.counts.reduce((best,n)=>Math.max(best,n%6),0);
  return `<main class="member-profile"><h1 tabindex="-1">My Profile</h1>
    <section class="member-identity" data-tier="${level?.tier.toLowerCase()||'unknown'}"><span class="member-avatar" aria-hidden="true">${I('user-round')}</span><div class="member-copy"><small>TABLE CLUB MEMBERSHIP</small><h2>${level?level.tier+' Member':'Café Member'}</h2>${shortId?`<button class="copy-member" data-copy aria-label="Copy member ID">Member ID: ${shortId} <span aria-hidden="true">⧉</span></button><span role="status" class="copy-status"></span>`:'<p>Wallet offline</p>'}</div>${level?`<div class="tier-progress"><label for="tier-meter"><span>${level.tier} <span aria-hidden="true">·</span> ${level.next?'Next: '+level.next:'Highest level'}</span><strong>${level.value}/${level.goal}</strong></label><progress id="tier-meter" value="${level.value}" max="${level.goal}" aria-valuetext="${level.value} of ${level.goal} orders${level.next?' toward '+level.next:', highest level reached'}"></progress></div>`:''}</section>
    <div class="profile-actions">${profileOrdersAction(I('tickets'))}<button type="button" data-settings aria-haspopup="dialog">${I('settings')} Settings</button></div>
    <div class="member-stats profile-links"><button data-profile-stamps><strong>${state.id?totals.stamps:'—'} ${I('stamp')}</strong><span>Stamp balance</span><span class="member-meter" aria-hidden="true"><i style="width:${progress/6*100}%"></i></span><span class="stat-link">View stamp cards →</span></button><button data-profile-rewards><strong>${state.id?totals.rewards:'—'} ${I('gift')}</strong><span>Rewards ready</span><span class="stat-link">View rewards →</span></button></div>
    <section class="profile-stamp-guide"><h2>How stamps work</h2><ol class="profile-steps">${[['coffee','Buy items'],['stamp','Collect 6 stamps'],['gift','Get 1 free reward']].map(([icon,text])=>`<li><span class="step-mark" aria-hidden="true">${I(icon)}</span><span>${text}</span></li>`).join('')}</ol><p>Each paid item earns a stamp. Collect six stamps for the same item to get one free. Claim within three days.</p></section></main>`;
}
function showPreferences(){
  panel('Preferences','MY PROFILE / SETTINGS',`<p>Changes are saved on this device.</p>
    <div class="pref-group"><label><span><strong>Reduce motion</strong><em>Skip app animations on this device.</em></span><input type="checkbox" role="switch" data-pref="reduceMotion" ${enabled('reduceMotion')?'checked':''}></label>
    ${Capacitor.getPlatform()==='android'?`<label><span><strong>Touch feedback</strong><em>Feel a tick when refresh is ready and feedback when actions finish.</em></span><input type="checkbox" role="switch" data-pref="haptics" ${localStorage.getItem(prefKey('haptics'))!=='off'?'checked':''}></label>`:''}
    <label><span><strong>Hide unread badge</strong><em>Hide the number on the bell. Phone alerts stay the same.</em></span><input type="checkbox" role="switch" data-pref="hideBadge" ${enabled('hideBadge')?'checked':''}></label></div>
    `);
  modal.querySelectorAll('[data-pref]').forEach(input=>input.onchange=()=>{
    localStorage.setItem(prefKey(input.dataset.pref),input.checked?'on':'off');
    if(input.dataset.pref==='reduceMotion')applyMotion();
    if(input.dataset.pref!=='hideBadge')return;
    const bell=app.querySelector('.inbox');bell.innerHTML=bellContent();bell.setAttribute('aria-label',bellLabel());
  });
}
function stamps(n,i){if(n==null)return '<p class="offlineBalance">Stamp balance unavailable</p>';return `<div class="stamps" role="img" aria-label="${Math.min(n,6)} of 6 stamps">${Array.from({length:6},(_,j)=>`<span class="${j<n?'filled':''}">${I(j===5?'gift':items[i][2])}</span>`).join('')}</div>`}function cards(){if(!state.id)return loading?'<div class="placeholder" aria-hidden="true"></div>':'<p class="empty-cards">Reconnect to see your stamp cards.</p>';return items.map(([name,cat,icon],i)=>{const n=state.id?progress(state.counts[i]).marks:null;if(!showsStampCard(state.counts[i],filter))return '';return `<button class="card c${i}" data-id="${i}" aria-label="${n===6?`Claim ${name} reward`:`View ${name} card: ${n} of 6 stamps`}"><div class="photo"><img src="${items[i][3]}" alt=""><b>${I(icon)} ${cat}</b>${readyTickets(i).length?`<span class="card-deadline">${clocks(readyTickets(i).slice(0,1))}</span>`:''}</div><section><h3>${name}</h3>${stamps(n,i)}<footer><strong>${n===null?'Balance unavailable':n===6?I('gift')+' Reward ready':n+' / 6 stamps'}</strong><span>${n===6?'Claim reward':'View card'} ${I('chevron-right')}</span></footer></section></button>`}).join('')||(filter==='Reward ready'?'<div class="empty-cards"><strong>Your first reward starts with one stamp.</strong><p>Collect six stamps on the same card to earn a free item.</p><button class="qr" data-browse>Browse stamp cards</button></div>':filter==='All cards'?'<p class="empty-cards">Your first stamp on an item starts its card here.</p>':'<p class="empty-cards">No cards in progress. Choose All cards to see your collection.</p>')}const app=document.querySelector('#app');
let screen='dashboard',historyLimit=5;
const options=['All cards','In progress','Reward ready'];
const navigation=backNavigation();
function visit(next, selected='All cards') {
  navigation.visit({screen,filter,scroll:window.scrollY,order:screen==='order'?orderSnapshot():null},next);
  if(next!==screen)historyLimit=5;
  screen=next;filter=selected;render();window.scrollTo(0,0);
}
// Keep navigation mounted so selection animates between screens, not on every render.
function updateDock(){
  let dock=document.querySelector('.dock');
  if(!dock){
    dock=document.createElement('nav');dock.className='dock';dock.setAttribute('aria-label','Wallet navigation');
    const tab=(id,label,icon)=>`<button data-screen="${id}"><i aria-hidden="true">${I(icon)}</i><span>${label}</span></button>`;
    dock.innerHTML=`<div class="dock-track" aria-hidden="true"><i></i></div>${tab('dashboard','Dashboard','store')}<button class="scan" aria-haspopup="dialog"><i aria-hidden="true">${I('qr-code')}</i><span>Show QR</span></button>${tab('rewards','Rewards','gift')}`;
    app.after(dock);
    dock.onclick=e=>{const btn=e.target.closest('button');if(!btn||btn.disabled)return;if(btn.dataset.screen)visit(btn.dataset.screen,btn.dataset.screen==='rewards'?'Reward ready':'All cards');else pass()};
  }
  dock.dataset.active=screen;
  for(const btn of dock.querySelectorAll('[data-screen]')){
    if(btn.dataset.screen===screen)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
  }
  dock.querySelector('.scan').disabled=!state.id;
}
// Local practice messages only; never imply a real offer or credit a balance.
const inboxKey='tableclub.practice.delivered.v1';
const inboxPageSize=8;
let inbox=[],inboxLimit=inboxPageSize;
if(!live){try{inbox=JSON.parse(localStorage.getItem(inboxKey)||'[]').filter(e=>inboxMessage(e.id))}catch{inbox=[]}}
function unreadCount(){return inbox.filter(e=>!e.read).length}
function bellContent(){return I('bell')+(!enabled('hideBadge')&&unreadCount()?`<b aria-hidden="true">${unreadCount()}</b>`:'')}
function bellLabel(){return 'Notifications'+(!enabled('hideBadge')&&unreadCount()?`, ${unreadCount()} unread`:'')}
function saveInbox(){
  localStorage.setItem(inboxKey,JSON.stringify(inbox));
  const bell=app.querySelector('.inbox');
  if(bell){bell.innerHTML=bellContent();bell.setAttribute('aria-label',bellLabel())}
}
function paintInbox(){
  const list=modal.querySelector('#inbox-list');
  if(!list)return;
  list.innerHTML=inbox.length?inbox.slice(0,inboxLimit).map(({id})=>{
    const reward=id===102;
    const content=`<i aria-hidden="true">${I(reward?'gift':'ticket')}</i><div><h3>${reward?'Iced Matcha reward':'Coffee & croissant'}</h3><p>${reward?'View your reward card':'Today’s café pairing'}</p></div>`;
    return reward?`<button type="button" class="inbox-entry" data-see-reward>${content}${I('chevron-right')}</button>`:`<article class="inbox-entry">${content}</article>`;
  }).join(''):'<p>No notifications yet.</p>';
  if(inbox.length>inboxLimit)list.insertAdjacentHTML('beforeend','<button class="bag-link journal-more" data-older>Load previous notifications</button>');
  list.onclick=e=>{if(e.target.closest('[data-see-reward]'))visit('rewards','Reward ready');else if(e.target.closest('[data-older]')){const first=inboxLimit;inboxLimit+=inboxPageSize;paintInbox();const row=list.children[first];row.tabIndex=-1;row.focus({preventScroll:true})}};
}
function openInbox(){
  inboxLimit=inboxPageSize;
  if(modal.open)modal.close();
  sheet(`<div class="pass-grip" aria-hidden="true"></div><div class="panel-body inbox-heading"><small>THE REGULARS CLUB / INBOX</small><h2>Notifications</h2></div><div id="inbox-list" aria-live="polite"></div>`, 'pass-sheet inbox-sheet');
  bindGrip();
  inbox=inbox.map(e=>({...e,read:true}));saveInbox();paintInbox();
}
function receiveAlert(id,fresh,key){
  if(!inboxMessage(id))return false;
  const reading=modal.open&&!!modal.querySelector('#inbox-list');
  const next=recordDelivery(inbox,id,fresh,reading,key);
  if(next!==inbox){inbox=next;saveInbox();if(reading)paintInbox()}
  return true;
}
function readyTickets(i){return (state.rewards||[]).filter(t=>t.index===i&&t.status==='ready').sort((a,b)=>a.expires-b.expires)}
function clocks(tickets){return tickets.map(t=>`<span class="reward-clock"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M10 5v5l3 2"/></svg><span data-end="${t.expires}">${timeLeft(t.expires,Date.now())}</span></span>`).join('')}
function showRewardPolicy(){panel('Redemption policy','TABLE CLUB / REWARDS',`<p>Six stamps on the same item earn one free item. Claim within 72 hours of unlocking it. Each reward has its own deadline; later purchases don’t extend it. Unused rewards expire, but extra stamps stay on the card.</p>`)}
function rewardsJournal(){
 const date=(label,n)=>`<span>${label} <time datetime="${new Date(n).toISOString()}" title="${new Date(n).toLocaleString()}">${new Date(n).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}</time></span>`;
 const rows=[...(state.rewards||[])].sort((a,b)=>(b.claimed||b.earned)-(a.claimed||a.earned));
 return `<section class="reward-journal"><h2>Reward history</h2>${!state.rewards?'<p>Reward timelines are unavailable for this wallet.</p>':rows.length?rows.slice(0,historyLimit).map(t=>`<article class="journal-entry"><img src="${items[t.index]?.[3]||'/table-club.webp'}" alt="" loading="lazy"><div><div class="history-heading"><h3>${items[t.index]?.[0]||'Café reward'}</h3><span class="reward-status status-${t.status}">${t.status==='ready'?'Ready to claim':t.status==='claimed'?'Claimed':'Expired'}</span></div><div class="history-dates">${[t.earned!=null&&date('Earned',t.earned),t.claimed&&date('Claimed',t.claimed)].filter(Boolean).join('<i aria-hidden="true">|</i>')}</div></div></article>`).join(''):'<p>Your earned, claimed and expired rewards will appear here.</p>'}${rows.length>historyLimit?`<button class="bag-link journal-more">Load more · ${rows.length-historyLimit} remaining</button>`:''}</section>`;
}
function rewardPopup(i,rest=[],startClaim=false){
  const [name,,,photo]=items[i],balance=state.counts[i],selected=readyTickets(i)[0];
  const intro=startClaim?`<h2>Claim ${name}</h2>`:`${rewardStage(photo)}<small>SIX STAMPS · REWARD UNLOCKED</small><h2>Hooray!</h2><p class="party-prize">A free ${name} for you.</p><p>${balance} stamps on this card. Claim one ${name} for six stamps; keep the rest for your next reward.</p>${selected?`<div class="claim-countdown"><small>TIME TO CLAIM</small>${clocks([selected])}</div>`:''}`;
  sheet(`${intro}<button class="qr" data-claim>${live?'Show QR to claim':'Claim reward'}</button>${rest.length?'<button class="bag-link" data-next>See next reward</button>':''}`, startClaim?'direct-claim-sheet':'celebration-sheet');
  modal.querySelector('[data-next]')?.addEventListener('click',()=>{modal.close();rewardPopup(rest[0],rest.slice(1))});
  const claim=modal.querySelector('[data-claim]');
  function beginClaim(){
    if(live){modal.close();return pass()}
    if(!startClaim){
      modal.className='direct-claim-sheet';
      modal.querySelectorAll('.party-stage,small,.party-prize,.party-prize + p,.claim-countdown').forEach(el=>el.remove());
      modal.querySelector('h2').textContent=`Claim ${name}`;
    }
    const requestId=crypto.randomUUID();
    claim.hidden=true;claim.style.display='none';
    claim.insertAdjacentHTML('afterend',`<form class="reward-form"><fieldset class="picks tables"><legend>Which table is this reward for?</legend>${tableNumbers.map(n=>`<label><input type="radio" name="table" value="${n}" required><span>${n}</span></label>`).join('')}</fieldset><p>One free ${name}. No kitchen ticket is sent in this preview.</p><button class="qr">Place reward order</button><p role="status"></p></form>`);
    const form=modal.querySelector('.reward-form');form.querySelector('input').focus();
    form.onsubmit=async e=>{
      e.preventDefault();const table=Number(new FormData(form).get('table')),submit=form.querySelector('button');if(submit.disabled||!tableNumbers.includes(table))return;
      submit.disabled=true;
      try{if(!claimPreview(i,table,requestId,selected?.key)){form.querySelector('[role=status]').textContent='This reward is no longer available.';return}}
      catch{submit.disabled=false;form.querySelector('[role=status]').textContent='Could not save the order. Please try again.';return}
      state=await load();render(true);modal.querySelector('.claim-countdown')?.remove();pulse('success');modal.querySelector('h2').textContent='Reward claimed!';modal.querySelector('.party-prize')?.remove();modal.querySelector('h2 + p')?.remove();claim.insertAdjacentHTML('beforebegin',`<p>One free ${name} for Table ${table}. Saved in My orders. ${state.counts[i]} stamps remain on this card.</p>`);
      form.remove();claim.hidden=false;claim.style.display='';claim.textContent='Done';claim.onclick=()=>modal.close();claim.focus();
    };
  }
  claim.onclick=beginClaim;
  if(startClaim)beginClaim();
}
function detail(i){
  const n=state.counts[i];if(n>=6)return live?pass():rewardPopup(i,[],true);
  sheet(`<h2>${items[i][0]}</h2><img class="detailimg" src="${items[i][3]}" alt=""><small>LOYALTY CARD / 0${i+1}</small>${stamps(n,i)}<p>${cardMessage(n,items[i][0].toLowerCase(),live)}</p>`,'stamp-detail');
}
// Native document scrolling moves the scene; JS only pauses it once covered.
function syncCafeVisibility(){
  const root=document.documentElement;
  root.classList.toggle('has-scrolled',window.scrollY > 1);
  root.toggleAttribute('data-cafe-hidden',window.scrollY>=44);
}
window.addEventListener('scroll',syncCafeVisibility,{passive:true});
syncCafeVisibility();
function sizePickup(stage){
  const logo=app.querySelector('.house-mark');
  if(!stage || !logo)return;
  // From the shoulder to just inside the lower edge, not to the logo center.
  const reach=Math.max(14,stage.getBoundingClientRect().top+13-logo.getBoundingClientRect().bottom+2);
  stage.style.setProperty('--arm-scale',reach/14);
  stage.style.setProperty('--hand-offset',`${reach-14}px`);
}
window.addEventListener('resize',()=>sizePickup(app.querySelector('.cafe-divider > svg')));
function prepareDiningRoom(stage){
  sizePickup(stage);
  const first=stage.querySelector('.dining-table');
  const seats=[first,...['44%','70%'].map(x=>{
    const table=first.cloneNode(true);table.setAttribute('x',x);stage.append(table);return table;
  })];
  // Paint the server in front of the tables throughout the delivery.
  stage.append(stage.querySelector('.delivery-walk'));
  const visitLimit=()=>1+Math.floor(Math.random()*2);
  const remaining=new Map(seats.map(table=>[table,visitLimit()]));
  function changeGuests(table){
    const guests=[...table.querySelectorAll('.seat')];
    if(Math.random()<.5)guests.reverse();
    guests.forEach((seat,i)=>{
      const distance=Math.ceil(window.innerWidth-seat.getBoundingClientRect().left+32);
      // Match the waiter's mid-room pace (half a stage over 36% of a round).
      const pace=Math.max(20,stage.clientWidth*.5/(round*.36));
      const duration=distance/(pace*.32);
      seat.style.setProperty('--exit-x',`${distance}px`);
      seat.style.setProperty('--step-cycle',`${Math.max(.72,Math.min(1.3,28/pace))}s`);
      seat.style.setProperty('--leave-delay',`${i*(1+Math.random())}s`);
      seat.style.setProperty('--outing',`${duration}s`);
      seat.classList.add('away');
      const finish=e=>{
        if(e.animationName!=='guest-trip')return;
        seat.classList.remove('away');seat.removeEventListener('animationend',finish);
      };
      seat.addEventListener('animationend',finish);
    });
  }
  let previous;
  function assignTable(){
    const available=seats.filter(table=>table!==previous&&!table.querySelector('.away'));
    if(!available.length)return;
    previous=available[Math.floor(Math.random()*available.length)];
    seats.forEach(table=>table.classList.toggle('receiving',table===previous));
    previous.dataset.caller=Math.random()<0.5?'left':'right';
    stage.style.setProperty('--destination',previous.getAttribute('x'));
  }
  assignTable();
  // Wider scenes get more travel time instead of making the server race across them.
  const round=Math.max(15,stage.clientWidth/28);
  stage.style.setProperty('--round',`${round}s`);
  stage.querySelector('.delivery-walk').addEventListener('animationiteration',e=>{
    if(e.animationName!=='walk-to-table')return;
    const left=remaining.get(previous)-1;
    if(!left)changeGuests(previous);
    remaining.set(previous,left||visitLimit());
    assignTable();
  });
}
function render(keepDialog=false){
 if(modal.open&&!keepDialog)modal.close();
 const dash=screen==='dashboard';
 const activity=dash&&state.id?dashboardActivity(state.counts,items.map(([name])=>name)):null;
 const totals=score(state.counts);
 const ready=state.counts.filter(n=>n>=6).length;
 const pending=loading&&!state.id;
 app.innerHTML=`<div class="wallet-surface"><header><div><button class="brand" aria-label="About Table Club restaurant" aria-haspopup="dialog"><img class="house-mark" src="/table-club.webp" alt=""><span class="wordmark">Table Club</span></button><div class="tools"><button class="inbox" aria-label="${bellLabel()}">${bellContent()}</button><button class="profile" aria-label="My profile" ${screen==='profile'?'aria-current="page"':''}>${I('user-round')}</button></div></div><span class="pull-cue" role="img" aria-label="Refreshing wallet" ${refreshing?'data-spinning':'hidden'}><i></i></span></header><span class="cafe-divider" aria-hidden="true">${cafeSeparator}</span>
 ${screen==='order'?'<main class="commerce-page"></main>':screen==='profile'?profilePage(totals):`<main class="${dash?'dashboard':'rewards'}">${dash?`<h1>${greeting()}</h1>`:'<div class="rewards-heading"><h1>My rewards</h1><button class="policy-help" aria-label="View redemption policy" aria-haspopup="dialog"><span aria-hidden="true">?</span></button></div>'}${activity?`<button class="intro activity-link">${activity.text} ${I('arrow-right')}</button>`:''}
 ${!state.id&&!pending?'<div class="status"><div><strong>We couldn’t load your stamps</strong><br>You can still browse the menu. Check your connection and try again.</div><button id="retry">Reload wallet</button></div>':''}
 ${pending?'<p role="status">Loading your stamps…</p>':''}
 ${dash&&state.id?`<section class="wallet-summary" aria-label="Wallet balance"><div class="stamp-total"><span>${I('stamp')} Stamp balance</span><strong>${totals.stamps}</strong></div><div class="wallet-metrics"><button type="button" data-summary="ready"><span>${I('gift')}<b>${totals.rewards}</b>${I('arrow-right')}</span>Rewards ready</button><button type="button" data-summary="progress"><span>${I('wallet-cards')}<b>${totals.collecting}</b>${I('arrow-right')}</span>In progress</button></div></section>`:''}
 ${dash?'<section class="cafe-order" aria-label="Café ordering"></section>':''}
 ${dash?`<div class="collection"><h2>Stamp cards</h2><div class="filters" role="group" aria-label="Filter stamp cards">${options.map(f=>`<button aria-pressed="${filter===f}" class="${filter===f?'active':''}" data-filter="${f}" ${!state.id&&f!=='All cards'?'disabled':''} ${f==='Reward ready'?`aria-label="Reward ready${state.id?`: ${ready} cards`:''}"`:''}><span>${f==='Reward ready'?'Ready':f}</span>${f==='Reward ready'?`<b aria-hidden="true">${state.id?ready:'—'}</b>`:''}</button>`).join('')}</div></div>`:''}

 <div class="grid" aria-busy="${pending}">${!dash&&pending?'<div class="placeholder" aria-hidden="true"></div>':!dash&&!state.id?'<p>Reconnect to see rewards.</p>':cards()}</div>${!dash?rewardsJournal():''}</main>`}</div>`;
 mountOrdering(app.querySelector('.cafe-order'),visit);
 app.querySelector('.brand').onclick=restaurantDetails;
 prepareDiningRoom(app.querySelector('.cafe-divider > svg'));
 updateDock();
 app.querySelector('.inbox').onclick=openInbox;
 app.querySelector('.activity-link')?.addEventListener('click',()=>{
   if(activity.action==='rewards')visit('rewards','Reward ready');
   else if(activity.action==='card')detail(activity.index);
   else {const menu=app.querySelector('.cafe-order');menu.tabIndex=-1;menu.focus({preventScroll:true});menu.scrollIntoView({block:'center'})}
 });
 app.querySelector('.profile').onclick=()=>{if(screen!=='profile'){visit('profile');app.querySelector('h1').focus({preventScroll:true})}};
 if(screen==='order'){mountOrderPage(app.querySelector('.commerce-page'));return}
 if(screen==='profile'){app.querySelector('[data-profile-stamps]').onclick=()=>{visit('dashboard','All cards');const heading=app.querySelector('.collection h2');heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'})};
   app.querySelector('[data-profile-rewards]').onclick=()=>visit('rewards','Reward ready');
   app.querySelector('[data-copy]')?.addEventListener('click',async()=>{const status=app.querySelector('.copy-status');try{await navigator.clipboard.writeText(state.id);status.textContent='ID copied'}catch{status.textContent='Copy unavailable'}});
   app.querySelector('[data-settings]').onclick=showPreferences;app.querySelector('[data-profile-orders]')?.addEventListener('click',showOrders);return}
 app.querySelector('[data-summary="ready"]')?.addEventListener('click',()=>visit('rewards','Reward ready'));
 app.querySelector('[data-summary="progress"]')?.addEventListener('click',()=>{
   const tab=app.querySelector('[data-filter="In progress"]');
   tab.click();tab.focus({preventScroll:true});tab.scrollIntoView({block:'center'});
 });
 const refresh=async()=>{
   if(loading||refreshing)return;
   refreshing=true;
   const cue=app.querySelector('.pull-cue'),started=performance.now();
   cue.hidden=false;cue.dataset.spinning='';cue.setAttribute('aria-label','Refreshing wallet');
   try{await boot();pulse(state.id?'success':'error')}finally{
     // Keep the indicator perceptible for local fixtures without delaying wallet data.
     await new Promise(resolve=>setTimeout(resolve,Math.max(0,420-(performance.now()-started))));
     refreshing=false;
     const current=app.querySelector('.pull-cue');current.hidden=true;delete current.dataset.spinning;
   }
 };
 bindPull(app.querySelector('.wallet-surface'),app.querySelector('.pull-cue'),refresh,()=>pulse('tick'),()=>loading||refreshing);
 app.querySelector('#retry')?.addEventListener('click',boot);
 app.querySelector('.policy-help')?.addEventListener('click',showRewardPolicy);
 const journal=app.querySelector('.reward-journal');if(journal)journal.onclick=e=>{if(!e.target.closest('.journal-more'))return;const firstNew=historyLimit;historyLimit+=5;const container=document.createElement('template');container.innerHTML=rewardsJournal();journal.replaceChildren(...container.content.firstElementChild.childNodes);const heading=journal.querySelectorAll('article h3')[firstNew];if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}};
 const grid=app.querySelector('.grid');
 grid.onclick=e=>{if(e.target.closest('[data-browse]'))return visit('dashboard');const card=e.target.closest('[data-id]');if(card)detail(+card.dataset.id)};
 const filters=app.querySelectorAll('[data-filter]');
 filters.forEach(b=>b.onclick=()=>{
   if(filter===b.dataset.filter)return;
   filter=b.dataset.filter;
   filters.forEach(tab=>{const selected=tab===b;tab.classList.toggle('active',selected);tab.setAttribute('aria-pressed',String(selected))});
   grid.innerHTML=cards();grid.classList.add('filtered');
 });
}
let loading=false,refreshing=false;
async function boot(){
 if(loading)return;
 loading=true;
 if(!state.id)render();
 try{state=await load()}
 catch{state={id:null,counts:[]};filter=screen==='rewards'?'Reward ready':'All cards'}
 finally{loading=false;render()}
}
// Launch presentation is independent of network latency; never hold up the wallet.
const launch=document.querySelector('#brew-launch');
function finishLaunch(){launch.remove();app.inert=false;const dock=document.querySelector('.dock');if(dock)dock.inert=false}
boot().catch(error=>{
  console.error('Wallet startup failed', error);
  finishLaunch();
  app.innerHTML='<main><h1>Wallet couldn’t open</h1><p>Your membership has not been reset.</p><button class="qr" id="restart-wallet">Reload wallet</button></main>';
  app.querySelector('#restart-wallet').onclick=()=>location.reload();
});
if(Capacitor.getPlatform()==='android'){
  // The machine is already animating in the system launch window. Reveal the
  // locally rendered wallet, not a second WebView intro or a remote-data gate.
  finishLaunch();
  observePracticeAlerts(receiveAlert,openInbox).catch(()=>{});
  registerPlugin('WalletLaunch').ready().catch(()=>{}).then(()=>{
    const openedAt=Date.now();
    const startExamples=()=>schedulePracticeAlerts(openedAt).catch(()=>{});
    startExamples(); // Permission may already be granted on this installation.
    scheduleNotificationPrompt({storage:localStorage,check:checkAlerts,request:async()=>{
      const result=await requestAlerts();
      if(result.display==='granted')await startExamples();
      return result;
    }});
  }).catch(()=>{});
}else{
  app.inert=true;document.querySelector('.dock').inert=true;
  launch.querySelector('button').onclick=finishLaunch;
  setTimeout(finishLaunch,enabled('reduceMotion')||matchMedia('(prefers-reduced-motion:reduce)').matches?0:1300);
}
window.addEventListener('wallet:order-complete',async e=>{state=await load();render();const indices=e.detail.map(id=>cafeMenu.products.findIndex(p=>p.id===id)).filter(i=>i>=0);if(indices.length){pulse('success');rewardPopup(indices[0],indices.slice(1))}});
if(live)window.addEventListener('focus',()=>{if(!modal.open)boot()});

function updateGreeting(){if(document.hidden||screen!=='dashboard')return;const heading=app.querySelector('.dashboard h1'),text=greeting();if(heading&&heading.textContent!==text)heading.textContent=text}
setInterval(updateGreeting,30000);document.addEventListener('visibilitychange',updateGreeting);

function tickRewards(){
 if(document.hidden)return;const now=Date.now();
 document.querySelectorAll('[data-end]').forEach(el=>{el.textContent=timeLeft(Number(el.dataset.end),now)});
 if(!loading&&state.rewards?.some(t=>t.status==='ready'&&t.expires<=now))boot();
}
setInterval(tickRewards,1000);document.addEventListener('visibilitychange',tickRewards);

// Synchronously tell the native dispatcher whether this committed Back action
// was consumed, needs an exit hint, or confirms the second root gesture.
window.tableClubBack=()=>{
  if(modal.open){modal.close();navigation.clearExit();return 'handled'}
  if(screen==='order'&&backOrder()){navigation.clearExit();return 'handled'}
  const result=navigation.back();if(!result.page)return result;
  const page=result.page;screen=page.screen;filter=page.filter;render();
  if(page.order)restoreOrder(page.order);window.scrollTo(0,page.scroll);return 'handled';
};
document.addEventListener('pointerdown',()=>navigation.clearExit(),{passive:true});
document.addEventListener('visibilitychange',()=>navigation.clearExit());
