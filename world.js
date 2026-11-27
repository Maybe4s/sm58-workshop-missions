const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const cover=document.querySelector('.hero'), image=cover.querySelector('.key-art');
let pending=false;
function compose(){
 pending=false;
 if(reduce.matches){image.style.transform='';return}
 const travel=Math.min(1,Math.max(0,scrollY/cover.offsetHeight));
 image.style.transform='translateY('+Math.round(travel*43)+'px) scale('+(1+travel*.035)+')';
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(compose)}}
addEventListener('scroll',schedule,{passive:true});reduce.addEventListener('change',schedule);
const shift=document.querySelector('#shift');
shift.addEventListener('click',event=>{
 if(!event.target.closest('.shift-controls button,.shift-tabs button'))return;
 const film=shift.querySelector('.shift-film'),frame=shift.querySelector('.shift-screen');
 const rect=frame.getBoundingClientRect(), available=innerHeight;
 if(rect.top< -12 || rect.bottom>available-20){
  const group=film.offsetHeight+64<=available?shift.querySelector('.shift-tabs'):frame;
  window.scrollBy({top:group.getBoundingClientRect().top-12,behavior:reduce.matches?'instant':'smooth'});
 }
});
// Land on the conversation's working shot, with its service controls in reach.
document.querySelector('#crew').addEventListener('click',event=>{
 const link=event.target.closest('.crew-service');
 if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 if(location.hash!=='#shift')history.pushState(null,'','#shift');
 const active=shift.querySelector('.shift-tabs button[aria-pressed=true]');
 active?.focus({preventScroll:true});
 shift.querySelector('.shift-tabs').scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
});
