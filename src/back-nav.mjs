export function backNavigation(now=()=>performance.now()){
  let stack=[],deadline=null;
  return {
    clearExit(){deadline=null},
    visit(previous,next){deadline=null;if(next==='dashboard')stack=[];else if(next!==previous.screen)stack.push(previous)},
    back(){const page=stack.pop();if(page){deadline=null;return {page}}
      const time=now();if(deadline!==null&&time<deadline){deadline=null;return 'exit'}deadline=time+2000;return 'hint'}
  };
}
