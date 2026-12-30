// Lock to a downward gesture only after a short dead zone.
const threshold = 112;
export const pullProgress = distance => Math.max(0, Math.min(1, distance / threshold));
export function pullPhase(dx, dy) {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return 'idle';
  if (dy <= Math.abs(dx) * 1.4) return 'cancel';
  return dy >= threshold ? 'ready' : 'pull';
}

export function bindPull(surface, label, refresh, onArmed=()=>{}, busy=()=>false) {
  let origin, ready=false, ticked=false;
  const reset=()=>{origin=null;ready=false;ticked=false;label.hidden=true};
  surface.addEventListener('touchstart', e=>{
    if(busy())return;
    reset();
    if(window.scrollY>0 || e.touches.length!==1 || e.target.closest('input,textarea,select,dialog') || document.querySelector('dialog[open]'))return;
    const t=e.touches[0];origin=[t.clientX,t.clientY];
  },{passive:true});
  surface.addEventListener('touchmove',e=>{
    if(!origin)return;
    if(!e.cancelable||e.touches.length!==1||window.scrollY>0)return reset();
    const t=e.touches[0],phase=pullPhase(t.clientX-origin[0],t.clientY-origin[1]);
    if(phase==='cancel')return reset();
    ready=phase==='ready';if(ready&&!ticked){ticked=true;onArmed()}label.hidden=phase==='idle';
    if(!label.hidden){
      e.preventDefault();
      const progress=pullProgress(t.clientY-origin[1]);
      label.style.setProperty('--arc', `${progress*360}deg`);
      label.style.setProperty('--drop', `${progress*16}px`);
      label.setAttribute('aria-label',ready?'Release to refresh':'Pull to refresh');
    }
  },{passive:false});
  surface.addEventListener('touchcancel',()=>{if(!busy())reset()});
  surface.addEventListener('touchend',()=>{if(busy())return;const run=ready;reset();if(run)refresh()});
}
