import { bindPull } from './pull.mjs';
import { score } from './progress.mjs';
import { androidAlerts, sendPracticeAlerts } from './phone-alerts';

import './style.css';import QRCode from 'qrcode';import {items,load,live,progress} from './data';const icons=import.meta.glob('./icons/*.svg',{eager:true,query:'?raw',import:'default'});const I=n=>icons[`./icons/${n}.svg`]||'';let state,filter='All cards';const modal=document.querySelector('dialog');function sheet(content,kind=""){modal.className=kind;modal.removeAttribute("aria-labelledby");modal.innerHTML=`<button class="close" aria-label="Close">${I('x')}</button>${content}`;modal.showModal();modal.querySelector('.close').onclick=()=>modal.close()}modal.onclick=e=>{if(e.target===modal)modal.close()};function pass(){
  if(!state.id)return;
  sheet(`<div class="pass-grip" aria-hidden="true"></div><div class="pass-body"><small>TABLE CLUB / MEMBER PASS</small><h2 id="pass-title">Scan my pass</h2><p>Show this code at the counter.</p><div class="pass-code"><canvas role="img" aria-label="Your scannable member QR code"></canvas></div><div class="pass-id">${live?'Member':'Practice member'} · ${state.id.slice(0,8).toUpperCase()}</div><button class="pass-done">Done</button></div>`, 'pass-sheet');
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
function settings(){
  panel('Settings','TABLE CLUB / PREFERENCES',`
    <p>Make this wallet feel like yours.</p>
    <div class="pref-group"><label><span><strong>Reduce motion</strong><em>Skip app animations on this device.</em></span><input type="checkbox" role="switch" data-pref="reduceMotion" ${enabled('reduceMotion')?'checked':''}></label>
    <label><span><strong>Hide unread badge</strong><em>Keep the bell without its red count.</em></span><input type="checkbox" role="switch" data-pref="hideBadge" ${enabled('hideBadge')?'checked':''}></label></div>
    <small>MEMBERSHIP</small><p>${!state.id?'Wallet offline':live?'Member wallet':'Practice wallet · sample cards only'}${state.id?' · '+state.id.slice(0,8).toUpperCase():''}</p>`);
  modal.querySelectorAll('[data-pref]').forEach(input=>input.onchange=()=>{
    localStorage.setItem(prefKey(input.dataset.pref),input.checked?'on':'off');applyMotion();
    const bell=app.querySelector('.inbox');bell.innerHTML=bellContent();bell.setAttribute('aria-label',bellLabel());
  });
}
function stamps(n,i){if(n==null)return '<p class="offlineBalance">Stamp balance unavailable</p>';return `<div class="stamps">${Array.from({length:6},(_,j)=>`<span class="${j<n?'filled':''}">${I(j===5?'gift':items[i][2])}</span>`).join('')}</div>`}function cards(){return items.map(([name,cat,icon],i)=>{const n=state.id?progress(state.counts[i]).marks:null;if(filter!=='All cards'&&(filter==='Reward ready')!==(n===6))return '';return `<button class="card c${i}" data-id="${i}"><div class="photo"><img src="/item-${i}.webp" alt=""><b>${I(icon)} ${cat}</b><em>NO. 0${i+1}</em></div><section><h3>${name}</h3><p>Collect 6 stamps for a free ${['cappuccino','croissant','matcha'][i]}.</p>${stamps(n,i)}<footer><strong>${n===null?'Balance offline':n===6?I('gift')+' Reward ready':n+' / 6 stamps'}</strong><span>View card ${I('chevron-right')}</span></footer></section></button>`}).join('')||'<p>No cards in this view yet.</p>'}const app=document.querySelector('#app');
let screen='dashboard';
const options=['All cards','In progress','Reward ready'];
function visit(next, selected='All cards') {
  screen=next;filter=selected;render();window.scrollTo(0,0);
}
// Keep navigation mounted so selection animates between screens, not on every render.
function updateDock(){
  let dock=document.querySelector('.dock');
  if(!dock){
    dock=document.createElement('nav');dock.className='dock';dock.setAttribute('aria-label','Wallet navigation');
    const tab=(id,label,icon)=>`<button data-screen="${id}"><i aria-hidden="true">${I(icon)}</i><span>${label}</span></button>`;
    dock.innerHTML=`<div class="dock-track" aria-hidden="true"><i></i></div>${tab('dashboard','Dashboard','store')}<button class="scan" aria-haspopup="dialog"><i aria-hidden="true">${I('qr-code')}</i><span>My QR</span></button>${tab('rewards','Rewards','gift')}`;
    app.after(dock);
    dock.onclick=e=>{const btn=e.target.closest('button');if(!btn||btn.disabled)return;if(btn.dataset.screen)visit(btn.dataset.screen,btn.dataset.screen==='rewards'?'Reward ready':'All cards');else pass()};
  }
  dock.dataset.active=screen;
  for(const btn of dock.querySelectorAll('[data-screen]')){
    if(btn.dataset.screen===screen)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
  }
  dock.querySelector('.scan').disabled=!state.id;
}
function help(){sheet('<small>THE REGULARS GUIDE</small><h2>How stamps work</h2><p>1. Order one of the three house favorites.</p><p>2. Show your member QR at the counter. Each paid item earns a stamp on its own card.</p><p>3. Six stamps earn one more of that item. Show your QR to staff to claim it.</p>')}
// Local practice messages only; never imply a real offer or credit a balance.
const inboxKey='tableclub.practice.inbox.v1.seen';
function unreadCount(){return !live && !localStorage.getItem(inboxKey)?2:0}
function bellContent(){return I('bell')+(!enabled('hideBadge')&&unreadCount()?'<b aria-hidden="true">2</b>':'')}
function bellLabel(){return 'Notifications'+(!enabled('hideBadge')&&unreadCount()?', 2 unread':'')}
function openInbox(){
  if(!live)localStorage.setItem(inboxKey,'yes');
  const bell=app.querySelector('.inbox');
  bell.querySelector('b')?.remove();
  bell.setAttribute('aria-label','Notifications');
  panel('Notifications','THE REGULARS CLUB / INBOX',`${live?'<p>No notifications yet.</p>':`
    <p>Practice messages · not real offers or rewards.</p>
    ${androidAlerts?'<div class="alert-opt"><strong>Phone notifications</strong><p>Send these two examples to your Android notification shade.</p><button class="qr" id="send-alerts">Send test notifications</button><p role="status" id="alert-status"></p></div>':''}
    <article class="message"><i>${I('ticket')}</i><div><small>DEMO OFFER</small><h3>A new offer has arrived</h3><p>Try a cappuccino and butter croissant pairing on your next café visit.</p></div></article>
    <article class="message"><i>${I('gift')}</i><div><small>DEMO REWARD</small><h3>Congratulations!</h3><p>Six sample stamps earned you a free Iced Matcha in your practice wallet.</p><button class="qr" id="see-reward">View practice reward</button></div></article>`}`);
  const send=modal.querySelector('#send-alerts');
  if(send)send.onclick=async()=>{
    const status=modal.querySelector('#alert-status');
    send.disabled=true;
    send.setAttribute('aria-busy','true');
    send.textContent='Sending…';
    status.classList.remove('confirmed');status.textContent='';
    try{
      const result=await sendPracticeAlerts();
      status.textContent=result.message;
      status.classList.toggle('confirmed',result.sent);
    }catch{status.textContent='Could not send. Check Android notification settings and retry.'}finally{send.disabled=false;send.removeAttribute('aria-busy');send.textContent='Send test notifications'}
  };
  modal.querySelector('#see-reward')?.addEventListener('click',()=>visit('rewards','Reward ready'));
}
function detail(i){const n=state.counts[i];sheet(`<img class="detailimg" src="/item-${i}.webp" alt=""><small>LOYALTY CARD / 0${i+1}</small><h2>${items[i][0]}</h2>${stamps(n,i)}<p>${!state.id?'Reconnect to view your balance.':n>=6?'Your reward is ready. Show your QR to staff.':`${6-n} more purchases until your free ${items[i][0].toLowerCase()}.`}</p><button class="qr" ${state.id?'':'disabled'}>Show member QR</button>`);modal.querySelector('.qr').onclick=()=>{modal.close();pass()}}
function render(){
 if(modal.open)modal.close();
 const dash=screen==='dashboard';
 const totals=score(state.counts);
 const ready=state.counts.filter(n=>n>=6).length;
 const mode=!state.id?'Offline wallet':live?'Member wallet':'Practice wallet';
 app.innerHTML=`<header><div><button class="brand" data-screen="dashboard"><img class="house-mark" src="/table-club.webp" alt="">Table Club</button><div class="tools"><button class="inbox" aria-label="${bellLabel()}">${bellContent()}</button><button class="help" aria-label="How stamps work">${I('circle-help')}</button><button class="profile" aria-label="Settings">${I('settings')}</button></div></div></header>
 <main><div class="pull-cue" hidden></div><div class="eyebrow"><b></b> THE REGULARS CLUB</div><h1>${dash?'Loyalty dashboard':'My rewards'}<span>.</span></h1><p class="intro">${dash?'Your usual order, a little more rewarding.':'Your next treat is waiting at the counter.'}</p>
 ${!state.id?'<div class="status"><div><strong>Member wallet offline</strong><br>Browse the menu or retry to load your stamps.</div><button id="retry">Retry</button></div>':''}
 ${dash?`<section class="hero"><div class="heroText"><small>✦ &nbsp; ${!live?'PRACTICE SCORECARD':'MEMBER SCORECARD'}</small><h2>${state.id?totals.stamps:'—'} <em>stamps</em></h2><p>Your current balance across all three cards.</p><div class="metrics"><div><b>${state.id?totals.rewards:'—'}</b> Rewards ready</div><div><b>${state.id?totals.collecting:'—'}</b> Cards collecting</div></div><button class="how">How it works ${I('arrow-up-right')}</button></div><div class="seal" aria-hidden="true"><b>TABLE CLUB</b>${I('coffee')}<small>CAFÉ REGULAR</small></div></section>`:''}
 <div class="collection"><div><div class="eyebrow">${dash?'FROM THE COUNTER':'READY TO CLAIM'}</div><h2>${dash?'Your stamp cards':'Reward cards'} <sup>${dash?'03':state.id?ready:'—'}</sup></h2></div>${dash?`<div class="filters">${(state.id?options:[options[0]]).map(f=>`<button aria-pressed="${filter===f}" class="${filter===f?'active':''}" data-filter="${f}">${f}${f==='Reward ready'?` <b>${ready}</b>`:''}</button>`).join('')}</div>`:''}</div>
 <div class="grid">${!dash&&!state.id?'<p>Reconnect to see rewards.</p>':cards()}</div><div class="note">${I('stamp')} ${mode}${live?'':' · Sample stamps only'}</div><div class="refresh-row"><button id="refresh-wallet">Refresh wallet</button><span role="status" id="refresh-status"></span></div></main>`;
 app.querySelectorAll('[data-screen]').forEach(b=>b.onclick=()=>visit(b.dataset.screen,b.dataset.screen==='rewards'?'Reward ready':'All cards'));
 updateDock();
 const refresh=async()=>{
   if(loading)return;
   app.querySelector('#refresh-status').textContent='Refreshing…';
   await boot();
   app.querySelector('#refresh-status').textContent=state.id?'Wallet refreshed.':'Unable to refresh. Check your connection.';
 };
 app.querySelector('#refresh-wallet').onclick=refresh;
 bindPull(app.querySelector('main'),app.querySelector('.pull-cue'),refresh);
 app.querySelector('.inbox').onclick=openInbox;
 app.querySelector('.help').onclick=help;
 app.querySelector('.profile').onclick=settings;
 if(dash)app.querySelector('.how').onclick=help;
 if(!state.id)app.querySelector('#retry').onclick=boot;
 const grid=app.querySelector('.grid');
 grid.onclick=e=>{const card=e.target.closest('[data-id]');if(card)detail(+card.dataset.id)};
 const filters=app.querySelectorAll('[data-filter]');
 filters.forEach(b=>b.onclick=()=>{
   if(filter===b.dataset.filter)return;
   filter=b.dataset.filter;
   filters.forEach(tab=>{const selected=tab===b;tab.classList.toggle('active',selected);tab.setAttribute('aria-pressed',String(selected))});
   grid.innerHTML=cards();grid.classList.add('filtered');
 });
}
let loading=false;
async function boot(){if(loading)return;loading=true;try{state=await load();render()}catch{state={id:null,counts:[]};filter=screen==='rewards'?'Reward ready':'All cards';render()}finally{loading=false}}boot();if(live)window.addEventListener('focus',()=>{if(!modal.open)boot()});
