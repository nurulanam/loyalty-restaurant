import './reward-party.css';
const cap=`<svg class="party-cap" viewBox="0 0 90 90" fill="none"><defs><clipPath id="party-cone"><path d="M46 10 16 72Q43 84 74 69Z"/></clipPath></defs><g clip-path="url(#party-cone)"><rect width="90" height="90" fill="#ffc65d"/><path d="m6 51 66-37M7 71l70-39m-61 60 68-41" stroke="#e75842" stroke-width="9"/></g><path d="M16 72Q43 84 74 69" stroke="#f8e4ab" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="10" r="6" fill="#fa8366"/></svg>`;
export function rewardStage(photo){
  const confetti=Array.from({length:24},(_,i)=>`<i style="--x:${(i*37)%100}%;--y:${(i*23)%86}%;--turn:${i*29}deg;--drift:${i%2?24:-28}px;--delay:${(i%6)*65}ms;--ink:${['#f9c75a','#ff9276','#84ceb3','#fff1c8'][i%4]}"></i>`).join('');
  return `<div class="party-stage" aria-hidden="true"><div class="party-confetti">${confetti}</div><div class="party-medal"><img src="${photo}" alt="">${cap}</div></div>`;
}
