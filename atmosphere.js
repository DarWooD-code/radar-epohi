'use strict';
// A single transparent plane of light travels between the models.
// Everything in this layer is drawn from vector primitives and the visitor's actions.
function atmosphere(){
  const sky=element('canvas','weather');
  sky.setAttribute('aria-hidden','true');
  const g=sky.getContext('2d',{alpha:true});
  if(!g)return {attach(){},pulse(){},aim(){}};
  const PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
  let seed=5946;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const pts=Array.from({length:94},()=>({a:rand(),b:rand(),c:rand(),d:rand(),s:.5+rand()*1.7,f:.6+rand()*.78}));
  const tint={portal:'#78d6ff',lantern:'#f7a359',izba:'#66dcd9',bloom:'#fff095',pawns:'#f9a5ac',carousel:'#fecc7f',plane:'#badffb',bridge:'#f9bf81',compass:'#f7dc9b'};
  const paint=(x,y,r,a,color,halo=false)=>{
    if(a<.018)return;
    g.globalAlpha=Math.min(.99,a);g.fillStyle=color;
    if(halo){g.shadowBlur=9;g.shadowColor=color;}
    g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    if(halo)g.shadowBlur=0;
  };
  const stroke=(x,y,X,Y,w,a,color)=>{
    if(a<.024)return;
    g.globalAlpha=a;g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  };
  let target=null,frame=0,last=0,clock=0,action=-9,aim=0,show=false;
  function fit(){
    const r=sky.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio,1.48,1040/Math.max(1,r.width));
    sky.width=Math.max(1,Math.floor(r.width*dpr));sky.height=Math.max(1,Math.floor(r.height*dpr));
    g.setTransform(sky.width/1000,0,0,sky.height/1000,sky.width/2,sky.height/2);
  }
  function draw(now){
    frame=0;
    if(document.hidden||reduced.matches||!target||!show)return;
    start();
    if(now-last<33)return;
    clock+=Math.min(.102,(now-last)/1000);
    last=now;
    const t=clock,d=t-action,k=target.active?1:0,name=target.key,col=tint[name];
    g.clearRect(-501,-501,1002,1002);
    const pulse=Math.max(0,1-d*.553);
    if(name==='portal'){
      for(let j=0;j<68;j++){
        const p=pts[j],u=(t*.084*p.s+p.a+.34*(1-pulse))%1;
        const rad=62+389*u*u,theta=TAU*p.b+t*.014;
        const x=rad*C(theta),y=rad*S(theta)-18;
        const len=(3+10*p.c)*u*(1+pulse*5.2);
        const lum=S(PI*u)*(.29+p.c*.562);
        stroke(x,y,x-len*C(theta),y-len*S(theta),p.s,lum*.52,col);
        paint(x,y,p.s,lum,j%3?col:'#ffdb9d',j%3===0);
      }
    }else if(name==='lantern'){
      for(let i=0;i<56;i++){
        const p=pts[i],u=(p.a+t*.104*p.f)%1,drift=S(p.a*TAU+u*5+t*.822);
        const h=(48+p.b*245+u*96)*(i%2?1:-1)+26*drift;
        paint(h,244-u*644,p.s*1.14,S(u*PI)*(.43+.48*p.d)*(k?.13:1),i%3?col:'#ffe9ad',i%3===0);
      }
      if(!k)for(let i=0;i<3;i++){
        const a=t*.406+i*2.016;
        const x=93*S(a),y=-115+47*C(a);
        const bloom=g.createRadialGradient(x,y,0,x,y,216);bloom.addColorStop(0,'#ffb747');bloom.addColorStop(1,'#ff890000');
        g.globalAlpha=.061+.022*S(t*4.82+i);g.fillStyle=bloom;g.fillRect(x-216,y-216,432,432);
      }
    }else if(name==='izba'){
      for(let i=0;i<8;i++){
        const p=pts[i],u=(p.a+t*.137*p.f)%1;
        g.lineWidth=1.6;g.strokeStyle=i%2?col:'#cfdbbe';g.globalAlpha=S(u*PI)*(.116+.29*pulse);
        g.beginPath();g.ellipse((i%2?-1:1)*(221+83*p.a),157+118*p.c,108*u,31*u,0,0,TAU);g.stroke();
      }
      for(let i=0;i<47;i++){
        const p=pts[i],u=(p.a+.063*t*p.f)%1;
        const x=(p.b-.5)*854+23*S(p.d*TAU+t*1.006);
        const y=243-u*557;
        paint(x,y,p.s,S(PI*u)*(.29+.29*S(t*1.62+p.d*32)),i%2?col:'#f7dda1',i%7===0);
      }
    }else if(name==='bloom'){
      for(let i=0;i<66;i++){
        const p=pts[i],a=p.a*TAU+t*(.134+.054*p.d)+(1-pulse)*.274;
        const r=(.82+p.c*.32)*(214+116*p.b)+14*S(t*1.42+p.a*31);
        const y=r*S(a)*.819+S(t*1.74+p.b*TAU)*46+30;
        paint(C(a)*r,y,p.s*(1+.29*k),(.399+.367*S(t*1.73+i))*(.579+.52*k),i%4?col:'#fff4dc',i%5===0);
      }
    }else if(name==='pawns'){
      for(let i=0;i<4;i++){
        const u=(t*.116+i/4)%1;
        g.globalAlpha=.276*S(PI*u);g.lineWidth=1.58;g.strokeStyle=i%2?col:'#ffdd97';
        g.beginPath();g.ellipse(0,58,224+188*u,106+146*u,-.164,.38-k*.21,TAU-.95+k*.4);g.stroke();
        paint((224+188*u)*C(.38-k*.21),58+(106+146*u)*S(.38-k*.21)-53,2.4,.51*S(PI*u),col,true);
      }
      for(let i=0;i<35;i++){
        const p=pts[i],u=(t*.07+p.c)%1;
        paint((p.a-.5)*764+28*S(p.a+t),241-537*u,p.s,S(u*PI)*.74,i%2?col:'#ffeaba');
      }
    }else if(name==='carousel'){
      for(let i=0;i<94;i++){
        const p=pts[i],u=(p.a+.41*t*p.f)%1,x=(p.b-.5)*837-u*78,y=u*834-408;
        stroke(x,y,x+1.6,y-17*p.s,.88,.259*S(PI*u),'#a6cfff');
      }
      for(let i=0;i<36;i++){
        const a=i/36*TAU+t*.083;
        paint(356*C(a),356*S(a),2.68,.329+(.148+k*.138)*S(t*(k?5:1)+i*1.51),i%2?col:'#fff1c8',i%4===0);
      }
    }else if(name==='plane'){
      for(let i=0;i<43;i++){
        const p=pts[i],u=(p.a+t*.137*p.f+(1-pulse)*.46)%1,x=(u-.5)*848,y=(p.b-.5)*635+k*(u-.5)*116+23*S(i+t*.48);
        stroke(x,y,x-13-33*p.d-k*25,y-.23*k*(12+29*p.d),p.s*.652,S(PI*u)*(.271+.469*pulse),col);
      }
      const a=t*.251,x=-327*C(a),y=-283*S(a);
      paint(x,y,3.8,.78,'#f9dfa6',true);
      g.globalAlpha=.317;g.lineWidth=1.16;g.strokeStyle=col;g.beginPath();
      g.ellipse(0,0,327,283,0,PI+a-.9,PI+a);g.stroke();
    }else if(name==='bridge'){
      for(let i=0;i<58;i++){
        const p=pts[i],u=(p.a+t*.076*p.f)%1,x=(i%2?-1:1)*(360-355*u),h=p.b*133;
        const y=96-109*S(PI*u*.59)-h*S(u*PI)-u*(226*p.d+13);
        paint(x,y,p.s*1.17,S(PI*u)*(.526+.383*pulse),i%3?col:'#fff6ca',i%5===0);
      }
      for(let i=0;i<5;i++){
        const u=(i/5+t*.102)%1;
        stroke(-148+29*i,319+23*u,149-i*22,319+23*u,1.2,.292*S(PI*u),'#82c8da');
      }
    }else if(name==='compass'){
      for(let j=0;j<4;j++){
        const a=j*PI*.5-PI*.5,active=j===aim;
        const color=active?'#ffde84':'#9abade';
        for(let i=0;i<6;i++){
          const u=(i/6+.196*t)%1,r=227+159*u;
          paint(r*C(a),r*S(a),2.32+active*2.19,S(u*PI)*(active?.95:.36),color,active);
        }
      }
      for(let j=0;j<38;j++){
        const p=pts[j],ang=p.a*TAU+t*.073;
        paint(376*C(ang),376*S(ang),p.s,.316+.247*S(t*1.11+j),col,j%4===0);
      }
    }
    g.globalAlpha=1;
  }
  function start(){
    if(!frame&&show&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);
  }
  new ResizeObserver(fit).observe(sky);
  new IntersectionObserver(([entry])=>{show=entry.isIntersecting;start();}).observe(sky);
  reduced.addEventListener('change',()=>{sky.hidden=reduced.matches;start();});
  document.addEventListener('visibilitychange',start);
  return {
    attach(r){
      if(r===target)return;
      target=r;
      if(r){
        $('.dream',r.figure).append(sky);sky.hidden=reduced.matches;
        clock=0;action=-9;fit();start();
      }else sky.remove();
    },
    pulse(){action=clock;start();},
    aim(i){aim=i;action=clock;start();}
  };
}
