export const workshopScenes = [
 {id:'season',nav:'Сезонная замена',title:'Время переобуться',person:'Ника',line:'На мосту ещё сухо, а во дворе уже ледок. Покажу, какой комплект ставим.',after:'Вот этот рисунок нам и нужен. Балансировка уже входит в сезонную замену.',action:'Примерить зимний комплект',reset:'Вернуть дорожный комплект',fee:'4 280 ₽',basis:'Легковой R16 · четыре колеса',work:'Сезонный шиномонтаж',afterLabel:'Зимний комплект'},
 {id:'paint',nav:'Покраска',title:'Цвет на вечер',person:'Ника',line:'Когда на улице гаснут фонари, на спицах всё равно остаётся свет. Какой цвет берём?',after:'Посмотри на ребро спицы. На грани оттенок совсем другой.',fee:'8 500 ₽',basis:'R16 · четыре литых диска',work:'Порошковая покраска дисков'},
 {id:'balance',nav:'Балансировка',title:'Поймать биение',person:'Семён',line:'В руках колесо вроде ровное. На оборотах стенд покажет точнее.',after:'Вот теперь линия ровная. И на руле этого биения больше не почувствуешь.',action:'Запустить стенд',reset:'Повторить замер',fee:'1 680 ₽',basis:'Легковой R16 · четыре колеса',work:'Балансировка колёс'},
 {id:'repair',nav:'Ремонт прокола',title:'По следу прокола',person:'Семён',line:'Снаружи всего точка. Сначала осмотрим шину изнутри.',after:'Ножка закрыла канал прокола. Роликом прижимаю шляпку от центра к краям.',action:'Осмотреть повреждение',reset:'Вернуться к общему плану',fee:'760 ₽',basis:'Ремонт грибком · одно повреждение',work:'Ремонт прокола грибком'},
 {id:'store',nav:'Хранение',title:'До следующей весны',person:'Ника',line:'Весь ряд на одно лицо. Поэтому каждый комплект у нас с биркой.',after:'Бирка на месте. Все четыре шины дождутся хозяина на одном стеллаже.',action:'Передать на хранение',reset:'Вернуть на тележку',fee:'2 400 ₽',basis:'R16 · хранение комплекта за сезон',work:'Сезонное хранение шин'}
];
const root=document.querySelector('#shift');
const amountLabel = s=>s.fee+' · '+s.basis;
const finishes=[['silver','Серебро','#e2ddd5'],['bronze','Бронза','#d49363'],['graphite','Графит','#686375']];
root.innerHTML=`<div class="shift-head"><p>ШМ58 / Услуги мастерской</p><h2>Миссии мастерской<span>.</span></h2></div>
<div class="shift-tabs" role="group" aria-label="Работы мастерской"></div>
<div class="shift-film"><div class="shift-screen"><canvas aria-label="Рабочий эпизод" role="img"></canvas>
<span class="shift-take"></span><div class="shift-tag" hidden><b>ШМ58</b><small>Сезонное хранение</small><strong>R16 / 4 шт.</strong></div>
<div class="shift-meter" hidden><span>Стенд · динамический замер</span><canvas width="260" height="70" aria-label="График биения"></canvas></div>
<div class="shift-sub"><b></b><p></p></div></div>
<div class="shift-ledger"><div class="shift-entry"><div class="post-author"><img alt=""><b></b></div><span class="shift-service"></span><h3></h3><div class="shift-controls"></div><div class="proof-line"><output aria-live="polite"></output><button type="button" hidden aria-pressed="false">Показать до</button></div></div><div class="shift-book"><strong></strong><small></small><a target="_blank" rel="noopener">К записи ↗</a></div></div></div><dialog class="visit-slip" aria-labelledby="slip-title"><div class="slip-cover"><img alt=""><button type="button" aria-label="Закрыть">×</button></div><div class="slip-body"><p>ШМ58 / Запись на сервис</p><h3 id="slip-title"></h3><div class="slip-detail"></div><strong></strong><p>Передайте выбранную услугу диспетчеру. Адрес и время согласуете в переписке.</p><a class="slip-send" target="_blank" rel="noopener">Продолжить в WhatsApp ↗</a><a href="tel:+79022031058">Позвонить +7 902 203-10-58</a></div></dialog>`;
const $=s=>root.querySelector(s), menu=$('.shift-tabs'),panel=$('.shift-screen'),canvas=panel.querySelector('canvas'),gfx=canvas.getContext('2d'),controls=$('.shift-controls');
const states=workshopScenes.map(()=>({applied:false,finish:'silver',progress:0,repairStep:0}));
let index=0,version=0,art=null,raf=0,animationStarted=0;
let comparing=false;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motionPreference.matches;
let elapsed = 0;
let lastFrame = 0;
let visible = false;
const pauseButton = button(controls, '', () => {
 paused = !paused;
 syncPlayback();
});
pauseButton.className = 'shift-action';
function syncPlayback(){
 cancelAnimationFrame(raf);
 lastFrame = 0;
 pauseButton.textContent = paused ? 'Воспроизвести сцену' : 'Пауза';
 if (visible && !document.hidden && !paused && art?.naturalWidth) raf = requestAnimationFrame(playFrame);
}
function playFrame(now){
 if (lastFrame) elapsed += now - lastFrame;
 lastFrame = now;
 const phase = elapsed % 6000 / 6000;
 const progress = (1 - Math.cos(phase * Math.PI * 2)) / 2;
 const scene = workshopScenes[index];
 states[index].progress = scene.id === 'repair' ? 2 * progress : progress;
 render();
 raf = requestAnimationFrame(playFrame);
}
new IntersectionObserver(([entry]) => {
 visible = entry.isIntersecting;
 syncPlayback();
}).observe(panel);
document.addEventListener('visibilitychange', syncPlayback);
motionPreference.addEventListener('change', () => { paused = motionPreference.matches; syncPlayback(); });
const slip=$('.visit-slip');
$('.shift-book a').addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();const s=workshopScenes[index],state=states[index];
 const finalPhoto=state.applied&&(['season','store'].includes(s.id)||s.id==='repair'&&state.repairStep===2);
 $('.slip-cover img').src='media/'+s.id+(finalPhoto?'-applied':'')+'.webp';
 if(s.id==='paint'&&state.applied){const wasComparing=comparing;comparing=false;render();$('.slip-cover img').src=canvas.toDataURL('image/jpeg',.8);comparing=wasComparing;render()}
 $('#slip-title').textContent=s.work;$('.slip-detail').textContent=s.basis;
 $('.slip-body strong').textContent=s.fee;$('.slip-send').href=booking();slip.showModal();
});
$('.slip-cover button').onclick=()=>slip.close();
const sources=new Map();
function photo(url){if(!sources.has(url)){const image=new Image();image.src=url;sources.set(url,image)}return sources.get(url)}
function button(parent,text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);parent.append(b);return b}
workshopScenes.forEach((s,i)=>{const tab=button(menu,s.nav,()=>show(i));tab.dataset.ep=s.id;});
function booking(){const s=workshopScenes[index],state=states[index];
 let message='Здравствуйте! Хочу записаться в ШМ58. '+s.work+' — '+amountLabel(s)+'.';
 
 message+=' Подскажите свободное время.';return 'https://api.whatsapp.com/send?phone=79022031058&text='+encodeURIComponent(message)}
function show(i){
 comparing=false;
 panel.querySelector('.shift-outgoing')?.remove();
 let outgoing;
 if(i!==index && art?.naturalWidth && !matchMedia('(prefers-reduced-motion:reduce)').matches){
  outgoing=document.createElement('canvas');outgoing.className='shift-outgoing';outgoing.setAttribute('aria-hidden','true');
  outgoing.width=canvas.width;outgoing.height=canvas.height;
  outgoing.getContext('2d').drawImage(canvas,0,0);canvas.after(outgoing);
 }
 cancelAnimationFrame(raf);animationStarted=0;index=i;version++;const s=workshopScenes[index],state=states[index];state.progress=s.id==='repair'?state.repairStep:Number(state.applied);art=photo('media/'+s.id+'.webp');
 root.dataset.episode=s.id;$('.post-author img').src='media/'+(s.person==='Ника'?'nika':'semen')+'.webp';$('.post-author b').textContent=s.person;
 [...menu.children].forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===i))); menu.children[i].scrollIntoView && keepTabInRow(menu.children[i]);
 $('.shift-take').textContent=('0'+(i+1)).slice(-2)+' / 05';$('.shift-service').textContent=s.nav;$('.shift-entry h3').textContent=s.title;$('.shift-sub b').textContent=s.person;$('.shift-book strong').textContent=s.fee;$('.shift-book small').textContent=s.basis;canvas.setAttribute('aria-label',s.nav+' в мастерской ШМ58');$('.shift-meter').hidden=s.id!=='balance';$('.shift-tag').hidden=true;
 elapsed=0; state.progress=0; $('.shift-sub p').textContent=s.line; $('.shift-book a').href=booking(); syncPlayback(); render();const ticket=version;art.decode().then(()=>{
  if(ticket!==version)return;
  syncPlayback();render();
  if(outgoing)outgoing.animate([{opacity:1},{opacity:0}],{duration:320,fill:'forwards'}).finished.then(()=>outgoing.remove());
 }).catch(()=>outgoing?.remove());
 if(s.id==='season'||s.id==='repair'||s.id==='store'){const variant=photo('media/'+s.id+'-applied.webp');variant.decode().then(()=>{if(ticket===version)render()}).catch(()=>{})}
}
function keepTabInRow(el){if(menu.scrollWidth<=menu.clientWidth)return;const a=el.getBoundingClientRect(),b=menu.getBoundingClientRect();if(a.left<b.left||a.right>b.right)menu.scrollLeft+=a.left-b.left}
function cover(ctx,img,w,h,zoom=1,target=[.5,.5]){const iw=img.naturalWidth,ih=img.naturalHeight,scale=Math.max(w/iw,h/ih)*zoom;
 const dx=Math.min(0,Math.max(w-iw*scale,w/2-iw*scale*target[0])),dy=Math.min(0,Math.max(h-ih*scale,h/2-ih*scale*target[1]));
 ctx.drawImage(img,dx,dy,iw*scale,ih*scale);return {dx,dy,sw:iw*scale,sh:ih*scale}}
function drawGraph(p){const c=$('.shift-meter canvas'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle='#132c31';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#395559';g.lineWidth=1;
 for(let x=0;x<c.width;x+=20){g.beginPath();g.moveTo(x,0);g.lineTo(x,c.height);g.stroke()}for(let y=5;y<c.height;y+=15){g.beginPath();g.moveTo(0,y);g.lineTo(c.width,y);g.stroke()}
 g.strokeStyle='#acfac9';g.lineWidth=2.4;g.beginPath();for(let x=0;x<c.width;x++){const cy=35+(1-p)*17*Math.sin(x*.074+p*36)*(1+.28*Math.sin(x*.14));x?g.lineTo(x,cy):g.moveTo(x,cy)}g.stroke()}
function render(){const w=panel.clientWidth,h=panel.clientHeight;if(!w||!h)return;const density=Math.min(devicePixelRatio||1,1.5);if(canvas.width!==Math.round(w*density)||canvas.height!==Math.round(h*density)){canvas.width=Math.round(w*density);canvas.height=Math.round(h*density)}
 gfx.setTransform(density,0,0,density,0,0);gfx.fillStyle='#322740';gfx.fillRect(0,0,w,h);if(!art?.naturalWidth)return;
 const s=workshopScenes[index],state=states[index],p=comparing?0:state.progress;const rec=sceneLayout[s.id];
 const inspection=Math.min(1,p);const z=s.id==='repair'?1+inspection*.65:1;const target=rec.focus.map((v,j)=>s.id==='repair'?v+(rec.detail[j]-v)*inspection:v);
 const map=cover(gfx,art,w,h,z,target);
 if((s.id==='season'||s.id==='store')&&p){const alt=photo('media/'+s.id+'-applied.webp');if(alt.naturalWidth){gfx.save();gfx.globalAlpha=p;cover(gfx,alt,w,h,1,rec.focus);gfx.restore()}}
 if(s.id==='paint' && p>0){gfx.save();gfx.globalAlpha=p;paintRim(gfx,map,'bronze');gfx.restore()}
 if(s.id==='balance'){
 drawGraph(p);if(p>0&&p<1)spinRim(gfx,map,art,p);
 if(p>0){gfx.save();gfx.translate(map.dx,map.dy);gfx.scale(map.sw/900,map.sh/507);
 gfx.transform(69/260,-2/260,-7/70,44/70,533,278);
 gfx.drawImage($('.shift-meter canvas'),0,0);gfx.restore()}
 }
 if(s.id==='repair'&&p){
 if(p<=1)inspectDamage(gfx,map,rec.detail,p);
 else{const alt=photo('media/repair-applied.webp');if(alt.naturalWidth){gfx.save();gfx.globalAlpha=p-1;cover(gfx,alt,w,h,z,target);gfx.restore()}}
 }
 if(s.id==='store'){const tag=$('.shift-tag');tag.hidden=p<.02;tag.style.setProperty('--tag-x',Math.max(9,Math.min(88,100*(map.dx+map.sw*rec.detail[0])/w))+'%');tag.style.setProperty('--tag-y',Math.max(12,Math.min(70,100*(map.dy+map.sh*rec.detail[1])/h))+'%');tag.style.opacity=p;tag.style.transform='rotate('+(-8+3*p)+'deg) translateY('+(-15+15*p)+'px)'}
}
function inspectDamage(g,map,point,p){const x=map.dx+map.sw*point[0],y=map.dy+map.sh*point[1],r=Math.max(15,map.sw*.026);g.save();g.globalAlpha=p*.9;g.strokeStyle='#ffdc98';g.lineWidth=Math.max(2,r*.063);g.setLineDash([r*.7,r*.12]);g.beginPath();g.ellipse(x,y,r*1.2,r, -.35,0,Math.PI*2*p);g.stroke();g.restore()}
window.addEventListener('district-service',({detail})=>{const i=workshopScenes.findIndex(({id})=>id===detail);if(i>=0)show(i)});
menu.addEventListener('keydown',e=>{
 const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!delta)return;
 e.preventDefault();const next=(index+delta+workshopScenes.length)%workshopScenes.length;show(next);menu.children[next].focus({preventScroll:true});
});
function spinRim(ctx,map,img,p){const {wheel}=sceneLayout.balance;if(!wheel)return;
 const [cx,cy,rx,ry,angle]=wheel;const x=map.dx+map.sw*cx,y=map.dy+map.sh*cy;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(map.sw*rx,map.sh*ry);ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip();ctx.rotate((p*p*(3-2*p))*Math.PI*8);
 ctx.scale(1/(map.sw*rx),1/(map.sh*ry));ctx.rotate(-angle);ctx.drawImage(img,-map.sw*cx,-map.sh*cy,map.sw,map.sh);ctx.restore();
 // Fixed spindle and cone mask the moving wheel face.
 ctx.save();ctx.translate(map.dx,map.dy);ctx.scale(map.sw/900,map.sh/507);ctx.beginPath();
 [[741,343],[747,337],[753,335],[758,340],[788,340],[790,343],[820,345],[823,364],[794,366],[789,372],[752,373],[749,379],[742,372]].forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();ctx.clip();ctx.drawImage(img,0,0,900,507);ctx.restore();
}
new ResizeObserver(()=>{if(art)render()}).observe(panel);
const paintPlates=new Map();
function paintRim(g,map,finish){if(!art.naturalWidth)return;let plate=paintPlates.get(finish);
 if(!plate){const [cx,cy,rx,ry,angle]=sceneLayout.paint.wheel;
 const w=art.naturalWidth,h=art.naturalHeight;plate=document.createElement('canvas');plate.width=w;plate.height=h;
 const pc=plate.getContext('2d',{willReadFrequently:true});pc.drawImage(art,0,0);const raw=pc.getImageData(0,0,w,h);const data=raw.data;
 const cs=Math.cos(angle),sn=Math.sin(angle);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=4*(y*w+x),xx=x-cx*w,yy=y-cy*h,u=(cs*xx+sn*yy)/(rx*w),v=(-sn*xx+cs*yy)/(ry*h),r=u*u+v*v;
  if(r>=1){data[k+3]=0;continue}
  const R=data[k],G=data[k+1],B=data[k+2],l=.24*R+.58*G+.18*B;
  // Preserve the cavity, deep brake shadows and saturated paint behind the rim.
  const chroma=Math.max(R,G,B)-Math.min(R,G,B);
  const mask=Math.max(0,Math.min(1,(l-26)/45))*Math.max(0,Math.min(1,(1-r)*36))*(1-.72*Math.max(0,Math.min(1,(chroma-46)/60)));
  const v0=finish==='graphite'?l*.57:l;
  const glow=Math.max(0,(l-190)/65);
  const factor=finish==='graphite'?[.97,.94,1.04]:[1.22,.82,.51];
  for(let ch=0;ch<3;ch++) data[k+ch]=Math.max(0,Math.min(255,v0*factor[ch]+glow*22));
  data[k+3]=Math.round(mask*255);
 }
 pc.putImageData(raw,0,0);
 // Register the openings of this particular casting so the workshop behind it keeps its colour.
 pc.save();pc.scale(w/900,h/507);pc.globalCompositeOperation='destination-out';
 const openings=[
 [[425,152],[463,152],[450,196],[444,204],[439,193]],
 [[470,154],[507,166],[473,220],[461,233],[451,232],[455,203]],
 [[516,170],[546,199],[506,217],[486,220]],
 [[552,207],[563,249],[508,266],[489,265],[486,258],[494,244]],
 [[569,255],[575,289],[533,279],[520,274]],
 [[570,297],[558,339],[513,311],[502,304],[499,295],[510,288]],
 [[555,347],[532,379],[505,339],[501,321],[512,328]],
 [[525,385],[493,405],[473,349],[476,332],[485,330]],
 [[486,405],[470,409],[467,367],[469,352]],
 [[462,411],[434,412],[438,356],[444,337],[453,337],[460,353]],
 [[426,412],[392,402],[419,348],[427,341],[429,352]],
 [[385,400],[360,382],[398,341],[416,327],[413,345]],
 [[352,376],[330,347],[383,329],[395,325],[393,337]],
 [[326,338],[313,298],[379,289],[392,293],[394,302],[383,314]],
 [[313,291],[315,253],[368,274],[363,279]],
 [[319,246],[336,209],[388,242],[399,252],[398,263],[382,266]],
 [[341,201],[373,171],[394,215],[392,222],[383,221]],
 [[379,166],[418,149],[429,218],[426,230],[419,233],[406,230],[397,219]]
 ];
 for(const shape of openings){pc.beginPath();shape.forEach(([x,y],i)=>i?pc.lineTo(x,y):pc.moveTo(x,y));pc.closePath();pc.fill()}
 pc.restore();paintPlates.set(finish,plate)}
 g.drawImage(plate,map.dx,map.dy,map.sw,map.sh);
}
const sceneLayout={
 season:{focus:[.58,.49]},
 paint:{focus:[.53,.51],wheel:[.486,.561,.181,.321,0]},
 balance:{focus:[.72,.52],wheel:[.854,.702,.038,.208,-.022]},
 repair:{focus:[.59,.48],detail:[.694,.762]},
 store:{focus:[.61,.5],detail:[.552,.587]}
};
const requestedMission = new URLSearchParams(location.search).get('mission');
show(Math.max(0, workshopScenes.findIndex(scene => scene.id === requestedMission)));
