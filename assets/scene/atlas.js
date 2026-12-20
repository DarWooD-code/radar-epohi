/* Небесный атлас. Никаких растровых фонов. Карта рассчитывается при смене размера. */
(function(){
 const TAU=2*Math.PI;
 window.engraveAtlas=function(canvas,width,height,dpr=1){
   const scale=Math.min(dpr,1.65,3050/width);
   canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
   const g=canvas.getContext('2d',{alpha:false}),w=width,h=height;
   const unit=Math.min(h/900,w/1275),portrait=w/h<1.1;
   g.setTransform(scale,0,0,scale,0,0);
   let seed=975319;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
   const rand=new Float32Array(65536);
   for(let i=0;i<rand.length;i++)rand[i]=random();
   function smooth(n){return n*n*(3-2*n);}
   function noise(x,y){
     const a=Math.floor(x),b=Math.floor(y);
     const u=smooth(x-a),v=smooth(y-b);
     const i=(a&255)+((b&255)<<8);
     return (1-v)*((1-u)*rand[i]+u*rand[(i+1)&65535])+v*((1-u)*rand[(i+256)&65535]+u*rand[(i+257)&65535]);
   }
   function cloud(x,y){
     let k=.55,n=0;
     for(let i=0;i<6;i++){
       n+=noise(x,y)*k;k*=.48;
       const nx=x*1.72-y*1.24;x=nx+4.79;y=y*1.7+nx*.69;
     }
     return n;
   }
   const mist=document.createElement('canvas');
   const a=mist.width=Math.min(820,Math.round(w*.65)),b=mist.height=Math.round(a*h/w);
   const c=mist.getContext('2d'),pixels=c.createImageData(a,b),values=pixels.data;
   for(let j=0,i=0;j<b;j++){
     const y=j/b,dy=(y-.324)*1.24;
     for(let k=0;k<a;k++,i+=4){
       const x=k/a-.5,dx=x*1.53;
       const q=cloud(x*3.07+19.9,y*3.3+7);
       const s=cloud(x*6.8+1.26*q+5,y*6.9+.67*q+6);
       const arc=dy+x*.55+.35*(q-.53);
       const distant=Math.exp(-arc*arc*18)*Math.abs(s-.31)*Math.max(0,1-Math.abs(x)*.48);
       const band=(.61+q*.44)*Math.exp(-(dx*dx+dy*dy)*3.44);
       const haze=band*1.02+Math.pow(Math.abs(distant),1.22)*2.2;
       const ray=Math.pow(Math.max(0,1-Math.abs(x)/(y+.8)*3),1.7)*(1-y)*(.18+noise(.9+x/(y+.23)*12,0)*.26);
       const tone=.91+(random()-.5)*.19;
       values[i]=(3.3+10*haze+19*ray+4*s)*tone;
       values[i+1]=(7.5+26*haze+33*ray+7*s)*tone;
       values[i+2]=(15.5+46*haze+48*ray+12*s)*tone;
       values[i+3]=255;
     }
   }
   c.putImageData(pixels,0,0);
   g.imageSmoothingQuality='high';g.drawImage(mist,0,0,w,h);
   function glow(x,y,r,color){
     const halo=g.createRadialGradient(x,y,0,x,y,r);halo.addColorStop(0,color);halo.addColorStop(1,color.slice(0,7)+'00');
     g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2);
   }
   function point(x,y,r,a=1,warm=true){
     g.globalAlpha=a;g.fillStyle=warm?'#ffda9f':'#b9dafe';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1;
   }
   function star(x,y,r){
     glow(x,y,r*4.5,'#d8933629');glow(x,y,r*1.95,'#ffca6891');point(x,y,r*.22,1);
     g.fillStyle='#ffdfaa';g.beginPath();g.moveTo(x,y-r*1.57);
     for(const [a,b,c,d] of [[.092,-.09,r,0],[.092,.09,0,1.57*r],[-.092,.09,-r,0],[-.092,-.09,0,-1.57*r]])g.quadraticCurveTo(x+a*r,y+b*r,x+c,y+d);
     g.fill();
   }
   const count=Math.min(3800,w*h/520);
   for(let i=0;i<count;i++){
     const x=w*random(),y=h*random(),z=random();
     const fade=y>h*.54&&Math.abs(x/w-.5)<.33?.09:.85;
     point(x,y,.18+.65*(z**3),(.15+random()*.8)*fade,random()>.68);
   }
   // Кривые внешних меридианов, градусная шкала и редкие золотые деления.
   function ring(cx,cy,rx,ry,angle,strength,marked,accent){
     g.save();g.translate(cx,cy);g.rotate(angle);g.lineWidth=.8;
     const path=(f,o)=>{
       g.beginPath();g.ellipse(0,0,rx*f,ry*f,0,0,TAU);g.strokeStyle='rgba(218,182,113,'+o+')';g.stroke();
     };
     path(1,strength);
     if(marked){
       path(1.018,strength*.47);
       g.beginPath();
       for(let j=0;j<540;j++){
         const t=TAU*j/540,X=Math.cos(t),Y=Math.sin(t),d=j%15===0?14:j%3===0?7:3;
         g.moveTo(X*rx,Y*ry);g.lineTo(X*(rx+d*unit),Y*(ry+d*unit));
       }
       g.lineWidth=.72;g.strokeStyle='rgba(217,180,113,'+strength*.9+')';g.stroke();
     }
     if(accent)for(let i=0;i<2700;i++){
       const t=TAU*random(),dist=(random()-.5)*random()**3*54*unit;
       const x=(rx+dist)*Math.cos(t),y=(ry+dist)*Math.sin(t);
       point(x,y,random()**3*.88+.15,.095+.62*random());
     }
     g.restore();
   }
   const Y=h*(portrait?.30:.324);
   if(!portrait){
     ring(w*.5,Y,w*.459,h*.651,-.135,.33,true,false);
     ring(w*.5,Y,w*.518,h*.71,-.135,.145,false,false);
     ring(w*.5,Y,w*.747,h*.346,-.283,.25,false,true);
     ring(w*.5,Y,w*.749,h*.349,-.283,.12,false,false);
     ring(w*.5,Y,w*.781,h*.367,.364,.174,false,false);
   }else{
     ring(w*.5,Y,w*.709,h*.348,-.28,.27,true,false);
     ring(w*.5,Y,w*.755,h*.348,-.28,.148,false,false);
     ring(w*.5,Y,w*.859,h*.195,-.35,.195,false,true);
   }
   function constellation(list,bright){
     g.save();g.lineWidth=.74;g.strokeStyle='#ccaf7852';g.beginPath();
     for(const [x,y] of list)g.lineTo(w*x,h*y);g.stroke();
     list.forEach(([x,y],n)=>{
       if(n===bright)star(x*w,y*h,8.3*Math.max(.68,unit));
       else {glow(x*w,y*h,11*unit,'#efb96c47');point(x*w,y*h,Math.max(1.1,unit*1.9),.94);}
     });
     g.restore();
   }
   if(!portrait){
     constellation([[.047,.527],[.09,.452],[.14,.465],[.161,.401],[.204,.36],[.243,.375],[.259,.31]],3);
     constellation([[.788,.268],[.837,.223],[.883,.251],[.92,.205],[.937,.303],[.883,.251]],2);
     constellation([[.81,.61],[.845,.552],[.877,.601],[.916,.589],[.932,.686]],3);
     constellation([[.085,.211],[.14,.179],[.179,.233],[.14,.255],[.14,.179]],2);
     for(const [x,y,r] of [[.207,.697,6],[.74,.41,4],[.057,.316,5],[.951,.413,5],[.128,.609,3.7],[.77,.183,4.6]])star(x*w,y*h,r*unit);
   }else {
     constellation([[.0,.37],[.08,.35],[.089,.275],[.15,.224]],1);
     constellation([[.82,.195],[.885,.226],[.989,.18]],1);
   }
   // Лёгкая виньетка, светлее к центру.
   const rim=g.createRadialGradient(w/2,Y,w*.17,w/2,Y,w*.64);
   rim.addColorStop(0,'#00061500');rim.addColorStop(1,'#00061250');g.fillStyle=rim;g.fillRect(0,0,w,h);
 };
})();
