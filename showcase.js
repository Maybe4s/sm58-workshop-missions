import {workshopScenes} from './scenes.js';

const deck=document.querySelector('.post-deck');
const strip=document.querySelector('.gallery-strip');
function serviceLink(scene, poster){
 const link=document.createElement('a');
 link.href='#shift';
 link.dataset.post=scene.id;
 link.className=poster?'episode-card':'post-card';
 const image=new Image();image.src='media/'+scene.id+'.webp';image.alt='';image.loading=poster?'lazy':'eager';
 const copy=document.createElement('span');copy.className='tile-copy';
 const heading=document.createElement('strong');heading.textContent=poster?scene.title:scene.nav;
 const line=document.createElement('small');line.textContent=poster?scene.person+' · '+scene.nav:scene.fee+' · '+scene.basis;
 copy.append(heading,line);
 const arrow=document.createElement('i');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';
 link.append(image,copy,arrow);return link;
}
for(const scene of workshopScenes){
 if(scene.id!=='season')deck.append(serviceLink(scene,false));
 strip.append(serviceLink(scene,true));
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[data-post]');
 if(link&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)window.dispatchEvent(new CustomEvent('district-service',{detail:link.dataset.post}));
});
const nav=document.querySelector('.gallery-controls');
function sync(){
 const max=strip.scrollWidth-strip.clientWidth;
 nav.querySelector('[data-delta="-1"]').disabled=strip.scrollLeft<2;
 nav.querySelector('[data-delta="1"]').disabled=strip.scrollLeft>=max-2;
}
nav.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 strip.scrollBy({left:Number(b.dataset.delta)*(strip.firstElementChild.offsetWidth+14),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
});
strip.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(strip);sync();
