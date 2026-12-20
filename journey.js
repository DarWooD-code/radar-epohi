'use strict';
// Latent coordinates follow named GLB pivots as the moving parts open, lift and turn.
const objectNotes={
  portal:[
    ['Prism',[0,.773,.038],'Многоугольники','В отражениях повторяется один и тот же контур. В Диптауне человек тоже может выбрать себе множество обликов. По чему Леонид узнаёт, кто перед ним?'],
    ['GateL',[0,.745,.077],'Порог','Дверь легко открыть снаружи. В романе гораздо труднее понять, хочет ли тот, кто остался внутри, переступить порог.']
  ],
  lantern:[
    ['Keeper',[0,.433,.426],'Стекло и пламя','Между огнём и страницей мы поставили стекло. Эта тонкая преграда позволяет огню стать светом, при котором можно читать.'],
    ['Keeper',[-.524,-1.231,.821],'Переплёты','Уцелевшие книги на нашей подставке напоминают о людях, которых встречает Монтэг. Каждый из них хранит в памяти прочитанный текст.']
  ],
  izba:[
    ['Woodhouse',[-.286,.414,.48],'Окно Дарьи','За освещённым окном ещё угадывается жизнь. Даже в последний день Дарья продолжает заботиться об избе, как о живом существе.'],
    ['Boat',[.023,.098,.064],'Лодка','Подними воду и проследи за лодкой. Она останется на плаву, а знакомый берег исчезнет. Что можно увезти с собой, покидая дом?']
  ],
  bloom:[
    ['Api',[.328,.147,.067],'Опылитель','Связь крошечного насекомого с жизнью людей становится видна через судьбу Тао. От её работы в саду зависит будущее семьи.'],
    ['Corolla',[-.548,.187,.404],'Лепесток','Мы привыкли любоваться цветком. В саду будущего Тао смотрит на него иначе. Для неё каждый цветок означает ещё одно точное движение руки.']
  ],
  pawns:[
    ['Outcast',[0,.721,.079],'В центре круга','Красным мы выделили место, которое класс отводит изгою. После признания Димы эту роль предлагают ему. Почему Лена не соглашается?'],
    ['Ally',[0,.656,.137],'Первый шаг','Светлая пешка обозначает возможность отказаться от бойкота. Важнее всего здесь момент, когда один человек перестаёт действовать заодно со всеми.']
  ],
  carousel:[
    ['Prize',[.11,.03,0],'Золотое кольцо','До кольца можно дотянуться, только наклонившись. Сэлинджер даёт Фиби возможность рискнуть, а Холдену — возможность довериться сестре.'],
    ['Round',[-.711,1.005,.506],'Движение по кругу','Карусель возвращается в исходную точку. Холден за это время успевает изменить своё решение. Что отличает его от человека, мечтавшего ловить детей у пропасти?']
  ],
  plane:[
    ['Aero',[-.859,.126,.118],'Винт','Полёт помогает нам представить скачки во времени. В дневнике Платонов за несколько строк может перенестись из больничной палаты в своё детство.'],
    ['Aero',[.169,.298,.012],'Кабина','Представь, что видишь город глазами одного человека. Из множества улиц он запомнит лишь несколько. Именно такой личный отбор и происходит в дневнике.']
  ],
  bridge:[
    ['Block7',[0,-.086,.309],'Замковый камень','В нашей модели центральный камень появляется последним. Какая подробность из истории родителей помогла бы братьям понять друг друга?'],
    ['Clay',[1.28,.339,.183],'Дальний берег','С одного берега видна цель, но между берегами течёт река. Совместное строительство даёт Клэю и отцу время снова привыкнуть быть рядом.']
  ]
};
// Four WebGL contexts at most: globe, hall and two reusable displays for all nine further scenes.
function setupJourney(){
  const pool=[],final=sections.findIndex(el=>el.id==='compass');
  const zoom=$('#sceneZoom');
  const data=readings.map((d,i)=>({...d,b:exhibits[i>>1][i%2?'world':'local'],hall:exhibits[i>>1]}));
  const records=new Map(),light=atmosphere();
  let enlarged=null,direction=0;
  const pace={duration:770,easing:ease,fill:'backwards'};
  const varying=(node,frames,options={})=>{
    if(!node||reduced.matches)return;
    for(const a of node.getAnimations())if(a.constructor.name==='Animation')a.cancel();
    return node.animate(frames,{...pace,...options});
  };
  const views=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)target.classList.toggle('alive',isIntersecting);
  },{rootMargin:'4% 0px'});
  sections.forEach((section,n)=>{
    views.observe(section);
    const bay=$('.model-bay',section);
    if(!bay)return;
    records.set(n,{n,section,bay,key:bay.dataset.object,figure:$('.specimen',section),active:false,yaw:0,tilt:0});
  });
  function screen(r){
    const i=r.n%2;
    if(!pool[i]){
      const host=element('div','viewer reading-view');
      host.setAttribute('role','group');host.tabIndex=0;
      pool[i]=new Sculpture(host);
    }
    return pool[i];
  }
  function prepare(n){
    const r=records.get(n);
    if(!r)return;
    const slot=screen(r);
    if(slot.record!==r)slot.prepare(r.key).catch(()=>{});
  }
  function mount(n,arrival=false){
    const r=records.get(n);
    if(!r||enlarged&&r!==enlarged)return;
    const v=screen(r);
    if(v.record===r){
      if(arrival)v.appear();
      return v;
    }
    if(v.record){
      v.record.yaw=v.yaw;v.record.tilt=v.tilt;
      v.record.bay.classList.remove('loaded');
    }
    v.record=r;
    r.bay.append(v.host);v.host.classList.add('loading-shape');
    v.host.setAttribute('aria-label',r.bay.dataset.label+'. Поворачивайте мышью, пальцем или стрелками. Двойной щелчок возвращает исходный ракурс.');
    v.show(r.key).then(()=>{
      if(v.record!==r||v.name!==r.key)return;
      v.yaw=r.yaw;v.tilt=r.tilt;v.goal=v.progress=Number(r.active);
      if(r.key==='compass'){
        v.angularSpeed=0;v.bearing=v.desired=direction*Math.PI*.5;v.aim(direction);
      }
      v.resize();v.draw(0);
      if(enlarged===r)addPoints(r,v);
      if(arrival)v.appear();
      r.bay.classList.add('loaded');
    });
    return v;
  }
  function nearby(){
    if(autoTravel||enlarged)return;
    // At a boundary only the two actual neighbours need a renderer.
    const vh=innerHeight;
    light.attach(records.get(section));
    for(const r of records.values()){
      const b=r.section.getBoundingClientRect();
      if(b.bottom>0&&b.top<vh)mount(r.n);
      else if(b.top<1.46*vh&&b.bottom>-.46*vh)prepare(r.n);
    }
  }
  function arrive(n){
    const r=records.get(n);light.attach(r);if(!r)return;
    mount(n,true);
    if(reduced.matches)return;
    const reverse=r.section.classList.contains('world')||n===final;
    const elems=$$('.waypoint,h2,.signature,.storyline,.inquiry,.scene-links,.reflection>p,.direction,.destinations',r.section);
    elems.forEach((node,i)=>varying(node,[
      {opacity:0,transform:'translate3d('+(reverse?22:-22)+'px,24px,0)'},
      {opacity:1,transform:'translate3d(0,0,0)'}
    ],{delay:48*i,duration:620+22*i}));
    varying($('.sketch',r.bay.parentElement),[{opacity:0,transform:'scale(.64)'},{opacity:.77,transform:'none'}],{duration:1420});
    varying($('.etching',r.figure),[{opacity:0},{opacity:.89}],{duration:1130});
    varying($('.turns,.epilogue-end',r.section),[{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],{delay:265,duration:520});
  }
  function switchState(r){
    const v=mount(r.n);if(!v)return;
    const btn=$('.perform',r.figure);
    r.active=!r.active;light.attach(r);light.pulse();
    if(v.name===r.key&&v.goal!==+r.active)v.trigger();
    r.section.classList.toggle('transformed',r.active);
    r.figure.classList.toggle('transformed',r.active);
    btn.setAttribute('aria-pressed',String(r.active));
    const label=$('span',btn);
    txt(label,r.active?btn.dataset.off:btn.dataset.on);
    varying(label,[{opacity:.42,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:257});
    const p=$('.before',r.section),q=$('.after',r.section);
    p.setAttribute('aria-hidden',String(r.active));q.setAttribute('aria-hidden',String(!r.active));
    varying(r.active?q:p,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:560,delay:125});
    varying($('.brilliance',r.figure),[{transform:'scale(.932)',opacity:.67},{transform:'scale(1.17)',opacity:1,offset:.49},{transform:'scale(1)',opacity:.72}],{duration:1420});
    const hues=['#fbde97','#f8f2d3','rgb('+r.figure.style.getPropertyValue('--tone')+')'];
    const target=$('.dream',r.figure);
    if(!reduced.matches)for(let i=0;i<24;i++){
      const a=i*2.39996,rad=(.239+Math.random()*.25)*target.clientWidth;
      const x=Math.cos(a)*rad,y=Math.sin(a)*rad*.846;
      const f=element('i','splash');f.style.background=hues[i%3];f.setAttribute('aria-hidden','true');target.append(f);
      const flash=f.animate([
        {opacity:.09,transform:'translate('+(x*.43)+'px, '+(y*.43)+'px) scale(.5)'},
        {opacity:1,transform:'translate('+(x*.86)+'px, '+(y*.86)+'px) scale(1.18)',offset:.42},
        {opacity:0,transform:'translate('+x+'px, '+(y-42)+'px) scale(.15)'}
      ],{duration:680+Math.random()*736,delay:i*21,fill:'backwards',easing:'cubic-bezier(.27,.57,.45,1)'});
      flash.onfinish=flash.oncancel=()=>f.remove();
    }
  }
  // Anchored annotations are only present in the large view.
  const labelSwitch=element('button','label-switch');
  labelSwitch.append(icon('Scan'),element('span','','Детали'));
  labelSwitch.setAttribute('aria-pressed','true');
  const labelBox=element('aside','detail-card');
  labelBox.setAttribute('aria-live','polite');
  const internal=element('div','annotation');
  const noteCap=element('p','annotation-index'),noteTitle=element('h3'),noteText=element('p','annotation-text');
  const next=element('button','text-button'),hide=element('button','text-button','Скрыть подпись');
  const footer=element('div','annotation-footer');
  footer.append(next,hide);internal.append(noteCap,noteTitle,noteText,footer);labelBox.append(internal);
  zoom.append(labelSwitch,labelBox);
  let picked=-1;
  function fitZoom(){
    if(!enlarged)return;
    const v=screen(enlarged);v.resize();if(v.cfg)v.draw(v.time);
  }
  function showPoint(i){
    const r=enlarged;if(!r)return;
    const spec=objectNotes[r.key];
    if(!spec)return;
    picked=i;
    const items=$$('[data-pin]',r.figure);
    items.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    zoom.classList.toggle('with-note',i>=0);
    if(i>=0){
      const [,point,title,text]=spec[i];
      txt(noteCap,'Деталь '+two(i+1)+' / 02');
      txt(noteTitle,title);txt(noteText,text);
      next.replaceChildren(element('span','',spec[1-i][2]),icon('ArrowRight'));
      varying(internal,[{opacity:.08,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:420});
    }
    fitZoom();
  }
  next.onclick=()=>showPoint(1-picked);
  hide.onclick=()=>{
    if(!enlarged)return;
    const current=$$('[data-pin]',enlarged.figure)[picked];showPoint(-1);current?.focus({preventScroll:true});
  };
  labelSwitch.onclick=()=>{
    if(!enlarged)return;
    const flag=labelSwitch.getAttribute('aria-pressed')!=='true';
    labelSwitch.setAttribute('aria-pressed',String(flag));zoom.classList.toggle('no-pins',!flag);
    if(!flag)showPoint(-1);
  };
  function addPoints(r,v){
    if(!r||v.name!==r.key||enlarged!==r)return;
    const spec=objectNotes[r.key];
    if(!spec||$('[data-pin]',r.figure))return;
    spec.forEach(([,point,title],i)=>{
      const b=element('button');b.dataset.pin=String(i);
      b.setAttribute('aria-label','Деталь «'+title+'»');b.setAttribute('aria-pressed','false');
      b.append(icon('Plus'),element('span','',title));
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')v.pointerPin=b;});
      b.addEventListener('pointerleave',()=>{if(v.pointerPin===b)v.pointerPin=null;});
      b.onclick=()=>showPoint(picked===i?-1:i);
      v.host.append(b);
    });
    v.anchors(spec);
  }
  function unpin(r,v){
    v.pointerPin=null;
    $$('[data-pin]',r.figure).forEach(b=>b.remove());
    v.anchors([]);
    zoom.classList.remove('no-pins','with-note');
    picked=-1;
  }
  function enlarge(r){
    const v=mount(r.n);if(!v)return;
    enlarged=r;
    labelSwitch.hidden=!objectNotes[r.key];labelSwitch.setAttribute('aria-pressed','true');picked=-1;
    const slot=r.figure.parentElement;slot.style.height=slot.offsetHeight+'px';
    zoom.append(r.figure);showSheet(zoom);
    zoom.setAttribute('aria-label',r.bay.dataset.label+'. Крупный план');
    zoom.style.setProperty('--tone',r.figure.style.getPropertyValue('--tone'));
    addPoints(r,v);
    v.resize();if(v.cfg)v.draw(v.time);
    $('.close',zoom).focus({preventScroll:true});
  }
  $('.close',zoom).onclick=()=>zoom.close();
  zoom.addEventListener('click',outside);
  zoom.addEventListener('close',()=>{
    const r=enlarged;if(!r)return;
    const v=screen(r),slot=$('.exhibit-shadow',r.section);
    unpin(r,v);
    slot.append(r.figure);slot.style.removeProperty('height');
    enlarged=null;v.resize();if(v.cfg)v.draw(v.time);
    $('.expand-scene',r.figure).focus({preventScroll:true});
  });
  function glance(i){
    const first=i-i%2,hall=data[first].hall;
    const kicker=element('div','note-heading');
    kicker.append(icon('Star'),element('span','','Перекличка книг'));
    const items=element('div','compare-pair');
    for(let k=first;k<=first+1;k++){
      const {b,key}=data[k];
      const jump=element('button','comparison');
      const heading=element('h3','','«'+b.title+'»');
      const jumpIcon=icon('ArrowUpRight');jumpIcon.classList.add('jump-icon');jump.append(jumpIcon);
      jump.append(element('div','pair-by',b.author+'  ·  '+b.year),heading,element('p','',b.conflict));
      jump.onclick=()=>{dialog.close();go(k+2);};items.append(jump);
    }
    const question=element('p','choose-question',data[first].pair);
    showDialog('connection',[kicker,dialogTitle(hall.name),items,question]);
  }
  for(const [n,r] of records){
    $('.orient',r.figure).onclick=()=>{const v=mount(n);r.yaw=r.tilt=0;v?.reset();if(v?.cfg)v.draw(v.time);};
    $('.expand-scene',r.figure).onclick=()=>enlarge(r);
    if(n===final)continue;
    const i=n-2;
    $('.perform',r.figure).onclick=()=>switchState(r);
    $('.more',r.section).onclick=()=>episode(data[i].b,i>>1,i%2,true);
    $('.counterpart',r.section).onclick=()=>glance(i);
    $('.directory',r.section).onclick=pickBook;
  }
  // The compass and the printed reflection always point to the same topic.
  const destinations=$$('.destination'),bearings=$$('[data-direction]');
  function aim(n){
    direction=n;light.aim(n);
    mount(final)?.aim(n);
    bearings.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    const compass=records.get(final);
    txt($('.direction-label',compass.figure),exhibits[n].name);
    destinations.forEach((d,i)=>{
      d.setAttribute('aria-hidden',String(i!==n));
      $('button',d).tabIndex=i===n?0:-1;
    });
    varying(destinations[n],[{opacity:.02,transform:'translateY(13px)'},{opacity:1,transform:'translateY(0)'}],{duration:520});
  }
  const switchBearing=$('.direction-label');
  switchBearing.onclick=()=>aim((direction+1)%4);
  bearings.forEach((b,n)=>{
    b.onclick=()=>aim(n);
    b.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.stopPropagation();e.preventDefault();
      const next=(n+4+(e.key==='ArrowRight'?1:-1))%4;
      bearings[next].focus({preventScroll:true});aim(next);
    };
  });
  for(const btn of $$('[data-compare]'))btn.onclick=()=>glance(Number(btn.dataset.compare));
  for(const btn of $$('[data-room]'))btn.onclick=()=>{
    chooseRoom(Number(btn.dataset.room),Number(btn.dataset.side||0),false);go(1);
  };
  function pickBook(){
    const links=data.map(({b,hall},i)=>{
      const item=element('button','index-link volume '+(i%2?'foreign':'domestic'));
      const label=element('span','directory-label');
      label.append(element('b','',b.title),element('small','',b.author+'  ·  '+b.year));
      item.append(element('span','number',two(i+1)),markBook(b.year),label,icon('ArrowUpRight'));
      item.onclick=()=>{dialog.close();go(i+2);};return item;
    });
    showDialog('sources book-menu',[dialogTitle('Внутри книг'),...links]);
  }
  $('#chooseBook').onclick=pickBook;
  $('#bibliography').onclick=()=>{
    const links=catalogue.map(({b,idx,side})=>{
      const item=element('button','index-link');
      item.append(element('span','',b.year),element('span','',b.author+'. «'+b.title+'»'),icon('ArrowUpRight'));
      item.onclick=()=>episode(b,idx,side,true);
      return item;
    });
    showDialog('sources',[dialogTitle('Книги и источники'),...links]);
  };
  return {prepare,arrive,mount,nearby,aim,pickBook,zoom};
}
