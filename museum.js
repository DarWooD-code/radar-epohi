'use strict';
// Все пути относительные. Архив открывается и с флешки, и из подпапки сайта.
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const reduced=window.museumMotion;
const ease='cubic-bezier(.21,.74,.21,1)';
const txt=(el,text)=>{(typeof el==='string'?$(el):el).textContent=text;};
const element=(tag,cl='',value='')=>{
  const el=document.createElement(tag);if(cl)el.className=cl;if(value)el.textContent=value;return el;
};
const icon=name=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const glyph=document.createElementNS(el.namespaceURI,'use');
  el.setAttribute('aria-hidden','true');el.classList.add('icon');
  glyph.setAttribute('href','#i-'+name);el.append(glyph);
  return el;
};
function setIcon(button,name,label){
  $('use',button).setAttribute('href','#i-'+name);
  button.setAttribute('aria-label',label);button.title=label;
}
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const two=n=>String(n).padStart(2,'0');
function showIn(node,dist=20,ms=630,delay=0){
  if(!node||reduced.matches)return;
  node.animate([{opacity:.04,transform:'translateY('+dist+'px)'},{opacity:1,transform:'none'}],{duration:ms,delay,easing:ease,fill:'backwards'});
}
let noticeTimer;
function notice(message){
  const el=$('#notice');txt(el,message);el.classList.add('showing');
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('showing'),3700);
}
let journey;
const sections=$$('main > section'),links=$$('#menu a'),header=$('#header');
const dialog=$('#detail'),large=$('#focusObject');
const globe=new Sculpture($('#globe'));
const stage=$('#stage');
const art=new Sculpture($('#sculpture'));
const arrived=globe.show('radar');
const toggleMenu=$('#menuToggle');
const motionToggle=$('#motionToggle');
function syncMotion(){
  setIcon(motionToggle,reduced.matches?'Play':'Pause',reduced.matches?'Включить анимацию':'Остановить анимацию');
  motionToggle.setAttribute('aria-pressed',String(reduced.matches));
}
motionToggle.onclick=()=>reduced.set(!reduced.matches);
syncMotion();reduced.addEventListener('change',syncMotion);
let section=0;
function menu(open){
  header.classList.toggle('expanded',open);
  toggleMenu.setAttribute('aria-expanded',String(open));
  setIcon(toggleMenu,open?'X':'Menu',open?'Закрыть меню':'Открыть меню');
}
toggleMenu.onclick=()=>menu(!header.classList.contains('expanded'));
document.addEventListener('click',e=>{if(header.classList.contains('expanded')&&!e.target.closest('#header'))menu(false);});
function mark(n){
  const active=document.activeElement,origin=active?.closest('main > section');
  if(origin&&origin!==sections[n]&&!$('dialog[open]')){
    const r=active.getBoundingClientRect();
    if(autoTravel||r.bottom<0||r.top>innerHeight)active.blur();
  }
  section=n;
  const page=n<2?n:n<10?2:n-7;
  links.forEach((l,i)=>{if(i===page)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');});
  header.dataset.area=sections[n].id;
  progress();
}
function progress(){
  const n=section===0?0:section===1?room+1:section+3;
  $('.progress-gold i').style.transform='scaleX('+n/(sections.length+2)+')';
}
function showSection(n){
  const target=sections[n];
  if(!target||!journey)return;
  journey.arrive(n);
  if(reduced.matches)return;
  if(n===0)globe.appear();
  if(n===1){
    art.appear();
    showIn($('.tracker'),-12,620);
    showIn($('.story'),22,750,95);
  }
  if(n===10){
    const axis=$('.axis');
    if(axis)axis.animate([{transform:'scaleX(.28)',opacity:.24},{transform:'none',opacity:1}],{duration:790,easing:ease});
    $$('.entry').forEach((el,i)=>showIn(el,el.classList.contains('foreign')?-25:25,640,i*49+50));
  }
}
let frame,autoTravel=false;
function where(){
  frame=null;
  const half=innerHeight*.48;
  let index=0;
  sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<=half)index=i;});
  header.classList.toggle('filled',scrollY>55);
  if(section!==index&&!autoTravel){mark(index);showSection(index);}
  journey?.nearby();
}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(where);},{passive:true});
window.addEventListener('resize',()=>{if(innerWidth>980)menu(false);where();});
const veil=element('div','veil');
veil.setAttribute('aria-hidden','true');
veil.append(icon('Star'));document.body.append(veil);
let transitionId=0;
function go(n,{instant=false,focus=false}={}){
  if(n<0||n>=sections.length)return;
  const id=++transitionId;
  const target=sections[n],top=target.offsetTop,distance=top-window.scrollY;
  const origin=document.activeElement?.closest('main > section');
  if(origin&&origin!==target&&!$('dialog[open]'))document.activeElement.blur();
  menu(false);
  journey?.prepare(n);
  const skip=Math.abs(distance)>innerHeight*1.32;
  veil.getAnimations().forEach(a=>a.cancel());veil.classList.remove('moving');
  document.documentElement.classList.remove('travel');
  const finish=()=>{
    if(id!==transitionId)return;
    autoTravel=false;mark(n);where();
    try{history.replaceState(null,'','#'+target.id);}catch{}
    if(focus){target.tabIndex=-1;target.focus({preventScroll:true});}
  };
  if(reduced.matches||instant||Math.abs(distance)<4){
    journey?.mount(n);window.scrollTo({top,behavior:'instant'});finish();return;
  }
  mark(n);autoTravel=true;
  document.documentElement.classList.add('travel');
  const start=scrollY,began=performance.now();
  if(skip){
    veil.classList.add('moving');
    const wipe=veil.animate([{opacity:0},{opacity:1,offset:.38},{opacity:1,offset:.49},{opacity:0}],{duration:780,easing:'ease-in-out'});
    setTimeout(()=>{
      if(id!==transitionId)return;
      window.scrollTo({top:target.offsetTop,behavior:'instant'});showSection(n);
    },331);
    wipe.onfinish=()=>{
      if(id!==transitionId)return;
      veil.classList.remove('moving');document.documentElement.classList.remove('travel');finish();
    };
  }else{
    journey?.mount(n);
    let shown=false;
    const animate=now=>{
      if(id!==transitionId)return;
      const t=clamp((now-began)/850);
      const s=t*t*t*(t*(t*6-15)+10);
      window.scrollTo({top:start+distance*s,behavior:'instant'});
      if(!shown&&t>.37){shown=true;showSection(n);}
      if(t<1)requestAnimationFrame(animate);
      else{document.documentElement.classList.remove('travel');finish();}
    };requestAnimationFrame(animate);
  }
}
function stopTravel(){
  if(!autoTravel||veil.classList.contains('moving'))return;
  transitionId++;document.documentElement.classList.remove('travel');autoTravel=false;where();
}
for(const evt of ['wheel','touchstart'])addEventListener(evt,stopTravel,{passive:true});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  const i=sections.findIndex(s=>'#'+s.id===a.hash);
  if(i<0)return;e.preventDefault();go(i,{focus:e.detail===0});
}));

// Фоновую музыку включает посетитель.
const sound=$('#audioToggle');
const music=new Audio(window.MuseumMusic||'assets/audio/score.mp3');
music.preload='none';music.loop=true;music.volume=.46;
let soundOn=false;
async function updateMusic(){
  const wanted=soundOn&&!document.hidden;
  if(wanted){
    try{await music.play();}catch(e){if(e.name!=='AbortError'){soundOn=false;notice('Не удалось включить музыку.');}}
  }else music.pause();
  setIcon(sound,soundOn?'Volume2':'VolumeX',soundOn?'Выключить музыку':'Включить музыку');
  sound.setAttribute('aria-pressed',String(soundOn));
}
sound.onclick=()=>{soundOn=!soundOn;updateMusic();};
document.addEventListener('visibilitychange',updateMusic);
const full=$('#fullToggle');
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{notice('Для просмотра на весь экран нажмите F11.');}
}
function updateFull(){
  const page=!!document.fullscreenElement;
  setIcon(full,page?'Minimize':'Maximize',page?'Выйти из полноэкранного режима':'На весь экран');
}
if(!document.fullscreenEnabled)full.hidden=true;
full.onclick=fullscreen;
document.addEventListener('fullscreenchange',updateFull);

// Частицы в переднем и дальнем планах. Движение прекращается за пределами первого экрана.
function illuminate(){
  const canvas=$('#dust'),ctx=canvas.getContext('2d'),back=$('.scene-back');
  const sparks=[],pointer={x:0,y:0,dx:0,dy:0};let width=0,height=0,request,visible=false;
  let seed=2803;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<390;i++)sparks.push({x:random(),y:random(),r:.32+random()**2*1.47,phase:random()*Math.PI*2,depth:random()});
  const sprite=document.createElement('canvas');sprite.width=sprite.height=82;
  const brush=sprite.getContext('2d'),shine=brush.createRadialGradient(41,41,1,41,41,41);
  shine.addColorStop(0,'#fff6c3');shine.addColorStop(.07,'#ffd682');shine.addColorStop(.18,'#f6b04980');shine.addColorStop(.48,'#ef962d26');shine.addColorStop(1,'#e8812300');
  brush.fillStyle=shine;brush.fillRect(0,0,82,82);
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    engraveAtlas(back,width,height,devicePixelRatio);
    const scale=Math.min(devicePixelRatio,1.65);
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);ctx.setTransform(scale,0,0,scale,0,0);queue();
  }
  function draw(ms){
    request=0;if(!visible||document.hidden)return;
    const t=reduced.matches?0:ms/1000;
    ctx.clearRect(0,0,width,height);
    pointer.dx+=(pointer.x-pointer.dx)*.052;pointer.dy+=(pointer.y-pointer.dy)*.052;
    back.style.setProperty('--x',(-pointer.dx*3.3)+'px');back.style.setProperty('--y',(-pointer.dy*2.4)+'px');
    const count=Math.min(sparks.length,Math.round(width*height/6780)+43);
    for(let i=0;i<count;i++){
      const {x,y,r,phase,depth}=sparks[i];
      const py=(((y*height-t*(5.2+depth*11))%(height+36)+height+36)%(height+36))-18+pointer.dy*depth*14;
      const px=x*width+Math.sin(t*.38+phase)*(13+depth*16)+pointer.dx*depth*21;
      const dim=py>height*.53&&Math.abs(px-width*.5)<width*.29?.34:1;
      const alpha=(.26+.74*(.5+.5*Math.sin(t*.97+phase)))*dim;
      const size=r*9.6;
      ctx.globalAlpha=alpha;
      if(r>1.04)ctx.drawImage(sprite,px-size,py-size,size*2,size*2);
      ctx.fillStyle=r>1.04?'#ffdf9c':'#ffc46d';ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();
      if(r>1.61&&phase<3.25){
        ctx.fillStyle='#ffe9ad';ctx.beginPath();ctx.moveTo(px,py-6*r);ctx.lineTo(px+.52*r,py-.53*r);ctx.lineTo(px+4*r,py);ctx.lineTo(px+.52*r,py+.53*r);ctx.lineTo(px,py+6*r);ctx.lineTo(px-.52*r,py+.53*r);ctx.lineTo(px-4*r,py);ctx.lineTo(px-.52*r,py-.53*r);ctx.closePath();ctx.fill();
      }
    }
    // A brief meteor on either side keeps the type in the centre unobstructed.
    if(!reduced.matches){
      for(let j=0;j<2;j++){
        const cycle=12+j*4,u=((t+2.7+j*6.37)%cycle)/1.44;
        if(u>=1)continue;
        const dx=width*(j?-.133:.156),dy=height*.181;
        const x=width*(j?.96:.086)+u*dx,y=height*(j?.191:.09)+u*dy;
        const fx=x-.624*dx,fy=y-.624*dy,grad=ctx.createLinearGradient(fx,fy,x,y);
        grad.addColorStop(0,'#e7c99000');grad.addColorStop(.83,'#d7ad7188');grad.addColorStop(1,'#ffecb6');
        ctx.globalAlpha=Math.sin(u*Math.PI)*.84;ctx.strokeStyle=grad;ctx.lineWidth=1.16;
        ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(x,y);ctx.stroke();ctx.drawImage(sprite,x-9,y-9,18,18);
      }
      queue();
    }
  }
  function queue(){if(visible&&!document.hidden&&!request)request=requestAnimationFrame(draw);}
  $('#home').addEventListener('pointermove',e=>{
    if(!reduced.matches&&e.pointerType==='mouse'){pointer.x=e.clientX/width*2-1;pointer.y=e.clientY/height*2-1;}
  },{passive:true});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue();}).observe(canvas);
  reduced.addEventListener('change',queue);document.addEventListener('visibilitychange',queue);
  resize();
}
illuminate();

// Четыре зала. Для каждой темы сначала показываем отечественную книгу.
let room=0,tradition=0,change=0;
const roomNav=$('#rooms'),tbs=$$('[data-tradition]');
const sculpture=$('#sculpture'),pins=$$('[data-pin]',sculpture),panel=$('.dialog-content');
const backHere=document.createComment('Подставка экспоната');
stage.before(backHere);
for(let n=0;n<4;n++)$('.aura').append(icon('Star'));
function closeBox(d){
  if(d.open)d.close();
}
// Browser autofocus must never take a class to a different exhibit while closing a sheet.
function showSheet(d){
  const y=window.scrollY,travel=transitionId;
  const keep=()=>{
    if(travel===transitionId&&!autoTravel&&Math.abs(window.scrollY-y)>.4)window.scrollTo({top:y,behavior:'instant'});
  };
  d.showModal();
  keep();
  d.addEventListener('close',()=>{if(!d.open){keep();requestAnimationFrame(keep);}},{once:true});
}
function outside(e){
  if(e.target!==this)return;
  const r=this.getBoundingClientRect();
  if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)this.close();
}
for(const d of [large,dialog]){
  $('.close',d).onclick=()=>closeBox(d);
  d.addEventListener('click',outside);
}
dialog.addEventListener('close',()=>{
  stage.classList.remove('inspecting');
});
function showDialog(kind,contents){
  dialog.className=kind;panel.replaceChildren(...contents);
  if(!dialog.open){showSheet(dialog);$('.close',dialog).focus({preventScroll:true});}
  dialog.scrollTop=0;
}
function dialogTitle(s){
  const title=element('h2','',s);title.id='detailTitle';return title;
}
function newNote(heading,topic,description){
  const ornament=element('div','note-heading');ornament.append(icon('Star'),element('span','',heading));
  showDialog('note',[ornament,dialogTitle(topic),element('p','note-text',description)]);
}
function sourceLink(b){
  const link=element('a','text-button','Источник в интернете');
  link.href=b.source;link.target='_blank';link.rel='noopener noreferrer';link.append(icon('ArrowUpRight'));
  link.setAttribute('aria-label','Открыть источник о книге «'+b.title+'» в новой вкладке');return link;
}
function episode(b,idx,side,canReturn=false){
  const left=element('div','leaf-left'),right=element('div','leaf-right');
  const folio=element('div','folio');
  folio.append(icon(['Radio','Leaf','Heart','Hourglass'][idx]),element('span','',b.genre+', '+b.year));
  left.append(folio,element('div','leaf-author',b.author),dialogTitle('«'+b.title+'»'),element('p','leaf-conflict',b.conflict));
  const foot=element('div','footnotes');
  const record=readings[2*idx+side];
  if(section!==2+2*idx+side){
    const access=element('button','text-button','Открыть 3D-сцену');
    access.append(icon('Box'));access.onclick=()=>{dialog.close();go(2+2*idx+side);};foot.append(access);
  }
  foot.append(sourceLink(b));
  if(record.sceneSource){
    const extra=sourceLink({source:record.sceneSource,title:b.title});
    extra.firstChild.nodeValue='О сцене «'+record.insight+'»';foot.append(extra);
  }
  const atScene=section===2+idx*2+side;
  right.append(element('h3','',atScene?record.insight:'Разбор эпизода'),element('p','',atScene?record.closeReading:b.detail),foot);
  if(canReturn){
    const open=element('button','text-button','Перейти в зал «'+exhibits[idx].name+'»');open.append(icon('ArrowRight'));
    open.onclick=()=>{dialog.close();chooseRoom(idx,side,false);go(1);};foot.append(open);
  }
  showDialog('pages',[left,right]);
}
function detailPin(index){
  const data=exhibits[room],spot=data.spots[index];
  stage.classList.add('inspecting');
  newNote('Зал «'+data.name+'»',spot[0],spot[1]);
}
pins.forEach((button,index)=>{
  button.append(icon('Plus'),element('span'));
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')art.pointerPin=button;});
  button.addEventListener('pointerleave',()=>{if(art.pointerPin===button)art.pointerPin=null;});
  button.onclick=()=>detailPin(index);
});
$('#resetObject').onclick=()=>{art.reset();};
const special=$('#flipObject');
function syncAction(){
  const labels=[
    ['Radio','Выключить экран','Включить экран'],
    ['Leaf','Показать осень','Вернуть лето'],
    ['Heart','Разделить сердце','Соединить сердце'],
    ['Hourglass','Перевернуть часы','Перевернуть часы']
  ];
  const a=labels[room],title=a[art.goal?2:1];
  special.hidden=!art.gl&&!art.strip;
  $('#stageHint').hidden=!special.hidden;
  setIcon(special,a[0],title);txt($('span',special),title);
}
special.onclick=()=>{
  if(art.name!==exhibits[room].id||art.flip)return;
  art.trigger();syncAction();
};
new MutationObserver(syncAction).observe(sculpture,{childList:true});
$('#zoomObject').onclick=()=>{
  const h=stage.offsetHeight;backHere.parentNode.style.minHeight=h+'px';
  large.append(stage);showSheet(large);art.resize();art.draw(art.time);
  $('.close',large).focus({preventScroll:true});
};
large.addEventListener('close',()=>{
  backHere.after(stage);backHere.parentNode.style.removeProperty('min-height');
  art.resize();art.draw(art.time);$('#zoomObject').focus({preventScroll:true});
});
function tabLine(){
  const parent=$('.switch'),current=tbs[tradition];
  parent.style.setProperty('--offset',current.offsetLeft+'px');
  parent.style.setProperty('--width',String(current.offsetWidth/(parent.offsetWidth||1)));
}
new ResizeObserver(tabLine).observe($('.switch'));
document.fonts.ready.then(tabLine);
function readBook(side,animate=true){
  const previous=tradition;
  tradition=side;
  tbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===side)));
  const book=exhibits[room][side?'world':'local'];
  txt('#author',book.author);txt('#year',book.year);txt('#bookTitle','«'+book.title+'»');txt('#storyText',book.story);
  $('#bookInfo').onclick=()=>episode(book,room,side);
  $('#insideBook').onclick=()=>go(2+2*room+side);
  $('#insideBook').title=readings[2*room+side].insight;
  tabLine();
  if(animate&&previous!==side&&!reduced.matches){
    const block=$('#book');
    block.getAnimations().forEach(a=>a.cancel());
    block.animate([{opacity:.18,transform:'translateX('+(side?14:-14)+'px)',filter:'blur(3px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:345,easing:ease});
  }
}
tbs.forEach((b,i)=>{b.onclick=e=>readBook(i,e.detail!==0);});
exhibits.forEach((ex,i)=>{
  if(i)roomNav.append(element('i'));
  const button=element('button');
  button.append(element('strong','',two(i+1)),element('span','',ex.name));
  button.setAttribute('aria-label','Зал '+(i+1)+'. '+ex.name);
  button.onclick=e=>{if(i!==room)chooseRoom(i,0,e.detail!==0);};
  roomNav.append(button);
});
const roomButtons=$$('button',roomNav);
let shownRoom=-1;
async function chooseRoom(number,side=0,animate=true){
  if(number<0){go(0);return;}
  if(number>=exhibits.length){go(2);return;}
  const version=++change;
  const data=exhibits[number],from=room;
  room=number;progress();
  const motion=animate&&!reduced.matches&&from!==number;
  roomButtons.forEach((b,i)=>{
    if(i===room)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  });
  $$('i',roomNav).forEach((l,i)=>l.classList.toggle('complete',i<room));
  const obj=$('.stage-inner'),story=$('.story');
  [...obj.getAnimations(),...story.getAnimations()].forEach(a=>a.cancel());
  if(motion){
    art.prepare(data.id).catch(()=>{});
    obj.animate([{opacity:1},{opacity:0,transform:'scale(.964)'}],{duration:145,easing:'cubic-bezier(.6,0,.85,.35)'});
    const exit=story.animate([{opacity:1},{opacity:0,transform:'translateY(-5px)'}],{duration:145,easing:'cubic-bezier(.6,0,.85,.35)'});
    await exit.finished.catch(()=>{});
    if(version!==change)return;
  }
  stage.style.setProperty('--tone',data.color);
  sculpture.setAttribute('aria-label',data.label+'. Поверните модель мышью или стрелками. Выберите одну из трёх деталей.');
  pins.forEach((b,i)=>{txt($('span',b),data.spots[i][0]);b.setAttribute('aria-label','Рассмотреть деталь «'+data.spots[i][0]+'»');});
  txt('#roomQuestion',data.question);txt('#together',data.synthesis);
  txt('#prevRoom span',number?exhibits[number-1].name:'Главный зал');
  txt('#nextRoom span',number<3?exhibits[number+1].name:'Внутри книг');
  special.disabled=true;
  syncAction();
  readBook(side,false);
  if(motion){
    story.animate([{opacity:0,transform:'translateX('+(number>from?13:-13)+'px)',filter:'blur(3px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{duration:420,easing:ease});
  }
  if(shownRoom!==number||art.host.classList.contains('loading-shape')){
    await art.show(data.id);
    if(version!==change)return;
    shownRoom=number;
  }
  syncAction();special.disabled=false;
  if(motion){
    art.appear();
    obj.animate([{opacity:.05,transform:'scale(.925)'},{opacity:1,transform:'none'}],{duration:640,easing:ease});
    $('.aura').animate([{transform:'rotate('+(number>from?-22:22)+'deg)'},{transform:'none'}],{duration:825,easing:ease});
  }
}
function adjacent(delta,motion=true){
  const dest=room+delta;
  chooseRoom(dest,0,motion);
  if(dest>=0&&dest<4&&Math.abs($('#exhibition').getBoundingClientRect().top)>55)go(1,{instant:!motion});
}
$('#prevRoom').onclick=e=>adjacent(-1,e.detail!==0);
$('#nextRoom').onclick=e=>adjacent(1,e.detail!==0);
chooseRoom(0,0,false);

// Авторские виньетки для восьми переплётов. Все контуры остаются векторными.
const stamps={
  1951:[
    'M14 63 Q28 51 46 56 L66 51 L59 58 L65 69 M48 55 Q44 41 35 22 M34 51 Q32 42 23 35 M51 55 Q51 41 56 28',
    'M35 24 Q23 20 25 12 Q36 16 35 24 M35 24 Q44 15 38 8 Q32 14 35 24 M34 18 Q24 12 29 5 Q35 10 34 18 M39 32 Q28 31 27 23 Q35 25 39 32 M39 32 Q47 25 43 18 Q37 21 39 32 M43 40 Q33 40 30 33 Q39 33 43 40 M43 40 Q51 33 48 26 Q42 31 43 40',
    'M55 31 Q50 26 55 19 Q60 22 55 31 M55 31 Q64 29 65 23 Q59 22 55 31 M53 38 Q60 38 64 30 Q57 31 53 38 M53 38 Q47 35 48 29 Q53 31 53 38 M22 35 Q16 32 16 25 Q24 28 22 35 M22 35 Q28 29 24 23',
    'M68 21 Q74 20 76 25 Q79 19 85 20 M63 11 Q68 10 71 14 Q72 10 77 9 M74 44 Q81 44 84 47'
  ],
  1953:[
    'M49 66 C38 58 24 62 12 56 V39 L20 37 V52 Q42 47 49 66 M49 66 C60 58 74 62 86 56 V39 L78 37 V52 Q56 47 49 66 M49 66 Q43 55 16 54 M49 66 Q57 55 82 54',
    'M43 49 C25 41 37 31 36 22 Q44 26 42 31 C52 19 41 12 51 3 Q49 12 59 20 Q65 29 59 34 Q68 32 65 25 Q77 43 57 50',
    'M49 51 C36 44 53 36 51 24 Q65 40 49 51 M30 33 L25 30 M27 22 L20 17 M70 17 L77 11 M61 12 L64 7 M75 37 L81 32'
  ],
  1976:[
    'M7 51 H93 M17 55 H40 M48 55 H78 M23 60 H48 M59 60 H83 M40 65 H58',
    'M28 50 V36 L45 22 L63 36 V50 M24 37 L45 19 L67 37 M55 27 V20 H60 V31 M35 42 H43 V50 H35 Z M49 38 H57 V45 H49 Z M53 38 V45 M49 41 H57 M32 33 H58 M34 30 H55 M38 27 H52',
    'M14 50 V25 M6 44 L14 31 L22 44 M6 38 L14 23 L22 38 M9 29 L14 18 L20 29 M76 51 V15 M67 43 L76 29 L85 43 M68 34 L76 21 L84 34 M71 24 L76 11 L81 24',
    'M29 18 A20 20 0 0 1 63 16 M26 13 A25 25 0 0 1 66 11'
  ],
  1981:[
    'M42 6 L60 6 Q60 11 65 12 L72 39 L78 60 L60 58 L49 64 L42 60 L25 63 L31 40 L37 14 Q43 11 42 6Z',
    'M37 14 L43 21 L50 15 L58 22 L65 12 M43 6 Q50 17 60 6 M50 15 V60 M34 27 L43 28 L41 37 H33 M67 28 H57 L59 37 H69',
    'M42 22 L38 56 M58 22 L63 53 M27 52 L72 51 M26 56 L76 55 M18 18 L23 23 M22 30 L15 29 M74 12 L79 5 M76 23 L85 19 M86 32 H79',
    'M52 23 h1 M52 30 h1 M52 37 h1 M52 44 h1'
  ],
  1997:[
    'M13 64 V28 A36 25 0 0 1 85 28 V64 Z M19 59 V28 A30 21 0 0 1 79 28 V59 H19 Z M25 54 V29 A24 17 0 0 1 73 29 V54 H25 Z M31 49 V30 A18 13 0 0 1 67 30 V49 H31 Z M37 44 V31 A12 10 0 0 1 61 31 V44 H37 Z',
    'M49 26 L50 32 L56 33 L50 34 L49 40 L48 34 L42 33 L48 32 Z M13 63 L37 44 M85 63 L61 44 M49 64 V44',
    'M13 29 L37 31 M85 29 L61 31 M49 3 V21 M23 11 L40 24 M75 11 L58 24'
  ],
  2015:[
    'M44 26 Q49 21 55 26 Q66 37 58 51 L49 62 L40 51 Q32 37 44 26 Z M39 32 Q49 36 60 32 M37 39 Q49 43 62 39 M38 46 Q49 50 61 46 M42 53 Q49 56 57 53 M43 26 Q42 16 49 16 Q57 16 56 26 M47 16 Q45 10 39 9 M52 16 Q55 9 61 8',
    'M41 31 C10 -9 -13 40 37 39 C4 57 29 65 38 44 M58 31 C87 -9 111 40 62 39 C95 57 70 65 61 44 M9 21 L38 37 L15 34 M89 21 L61 37 L84 34 M41 49 L36 58 L31 60 M58 49 L63 58 L68 60',
    'M19 13 L27 6 L34 11 M65 11 L72 6 L80 13'
  ],
  2016:[
    'M9 35 L43 30 L48 10 Q50 4 52 11 L55 30 L88 35 L91 40 H56 L53 52 L63 57 V60 L50 59 L36 60 V57 L46 52 L42 40 H7 Z M47 31 L50 54 L52 31 M44 29 L54 29 M13 35 L13 40 M85 35 V40',
    'M26 39 L31 30 M35 39 L38 30 M73 39 L69 30 M64 39 L61 30 M23 26 A29 29 0 0 1 41 9 M58 9 A29 29 0 0 1 76 26 M24 46 A29 29 0 0 0 36 58 M75 46 A29 29 0 0 1 63 58',
    'M15 17 H32 M67 17 H84 M39 24 H21 M60 24 H78 M27 48 H13 M73 48 H87'
  ],
  2018:[
    'M7 31 H92 M10 27 H88 M12 31 V54 H20 Q22 37 36 37 Q51 37 52 54 H60 Q62 42 73 42 Q84 42 85 54 H89 V31 M14 27 V22 M23 27 V22 M32 27 V22 M41 27 V22 M50 27 V22 M59 27 V22 M68 27 V22 M77 27 V22 M87 27 V22 M10 22 H90',
    'M7 58 H36 M43 58 H65 M71 58 H92 M17 63 H53 M62 63 H80 M39 68 H62 M35 22 A15 15 0 0 1 65 22 M28 22 A22 22 0 0 1 72 22',
    'M17 35 H24 M16 40 H20 M17 45 H18 M48 35 H66 M54 41 H60 M55 47 H58 M69 36 H86'
  ]
};
function markBook(year){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('stamped');svg.setAttribute('viewBox','0 0 100 70');svg.setAttribute('aria-hidden','true');
  for(const d of stamps[year]){
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path);
  }return svg;
}
const catalogue=exhibits.flatMap((entry,idx)=>[0,1].map(side=>({idx,side,b:entry[side?'world':'local']}))).sort((a,c)=>a.b.year-c.b.year);
function chronology(){
  const shelf=$('#chronology'),windowEl=$('.timeline-window'),rows=[0,0],cards=[];
  const axis=element('div','axis');shelf.append(axis);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('join');svg.setAttribute('viewBox','0 0 1000 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  shelf.append(svg);
  let active=null,wasRevealed=true,touch=false;
  const hide=()=>{if(active){for(const node of active)node.classList.remove('reveal','active');active=null;}};
  catalogue.forEach(({b,idx,side},n)=>{
    const cl=side?'foreign':'domestic',col=rows[side]++;
    const coverX=125+250*col,yearX=62.5+125*n;
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.classList.add(cl);
    path.setAttribute('d',side?'M'+coverX+' 0 C'+coverX+' 18 '+yearX+' 7 '+yearX+' 37':'M'+coverX+' 100 C'+coverX+' 82 '+yearX+' 93 '+yearX+' 63');svg.append(path);
    const date=element('span','date '+cl,b.year);
    date.setAttribute('aria-hidden','true');date.style.setProperty('--x',yearX/10+'%');
    const item=element('button','entry '+cl);item.style.setProperty('--column',col+1);
    const cover=element('span','spread-cover');
    cover.append(markBook(b.year),element('span','cover-title',b.title),element('span','cover-author',b.author),element('span','cover-year',b.year));
    const leaf=element('span','inside'),more=element('span','read-more','Подробнее');more.append(icon('ArrowUpRight'));
    leaf.append(element('strong','',String(b.year)),element('span','conflict',b.conflict),more);item.append(leaf,cover);
    item.setAttribute('aria-label',b.year+' год. '+b.author+'. «'+b.title+'». '+b.conflict+' Разбор эпизода.');
    item.setAttribute('aria-haspopup','dialog');
    function reveal(){
      hide();active=[item,path,date];item.classList.add('reveal');path.classList.add('active');date.classList.add('active');
    }
    item.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')reveal();});
    item.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&active?.[0]===item)hide();});
    item.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse';wasRevealed=item.classList.contains('reveal');});
    item.addEventListener('focus',()=>{if(item.matches(':focus-visible'))reveal();});
    item.addEventListener('blur',()=>{if(active?.[0]===item)hide();});
    item.onclick=e=>{
      if(touch&&e.detail>0&&!wasRevealed){reveal();return;}
      episode(b,idx,side,true);
    };
    shelf.append(item,date);cards.push(item);
  });
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.entry'))hide();});
  const earlier=$('#earlier'),later=$('#later');
  const pan=direction=>windowEl.scrollBy({left:direction*shelf.clientWidth/4,behavior:reduced.matches?'instant':'smooth'});
  earlier.onclick=()=>pan(-1);later.onclick=()=>pan(1);
  const sync=()=>{earlier.disabled=windowEl.scrollLeft<3;later.disabled=windowEl.scrollLeft+windowEl.clientWidth>=windowEl.scrollWidth-3;};
  new ResizeObserver(sync).observe(windowEl);windowEl.addEventListener('scroll',sync,{passive:true});
  sync();
}
chronology();

journey=setupJourney();
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('expanded')){menu(false);toggleMenu.focus();return;}
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]')||dialog.open)return;
  if(e.code==='KeyP'){e.preventDefault();motionToggle.click();return;}
  if(e.code==='KeyM'){e.preventDefault();sound.click();return;}
  if(large.open||journey.zoom.open){
    if(e.code==='Space'&&!e.target.closest('button,a')){
      const action=large.open?special:$('.perform,.direction-label',journey.zoom);
      if(action){e.preventDefault();if(!e.repeat)action.click();}
    }
    return;
  }
  if(e.code==='KeyF'){e.preventDefault();full.click();return;}
  if(e.code==='KeyB'){e.preventDefault();journey.pickBook();return;}
  const num=e.code.match(/^(?:Digit|Numpad)([1-4])$/);
  if(num){e.preventDefault();chooseRoom(+num[1]-1,0,section===1);go(1);return;}
  const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:sections.length-1);return;}
  if(section===1&&delta&&tbs.includes(e.target)){e.preventDefault();readBook(1-tradition,true);tbs[tradition].focus({preventScroll:true});return;}
  if(e.code==='Space'&&!e.target.closest('button,a')){
    const action=section===1?special:$('.perform',sections[section]);
    if(action){e.preventDefault();if(!e.repeat)action.click();}
    return;
  }
  const step=delta||(e.key==='PageDown'?1:e.key==='PageUp'?-1:0);
  if(!step)return;
  e.preventDefault();
  if(e.repeat&&autoTravel)return;
  if(section===1)adjacent(step,true);
  else if(section===2&&step<0){chooseRoom(3,0,false);go(1);}
  else{if(section===0&&step>0)chooseRoom(0,0,false);go(section+step);}
});
window.addEventListener('hashchange',()=>{
  const key=sections.findIndex(el=>'#'+el.id===location.hash);
  if(key>=0)go(key,{instant:true});
});
document.fonts.ready.then(()=>{
  const key=sections.findIndex(el=>'#'+el.id===location.hash);
  if(key>0)go(key,{instant:true});
  else where();
  document.documentElement.dataset.ready='true';
});

