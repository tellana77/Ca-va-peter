// L'orage : chaque éclair est une vraie ligne brisée avec ses branches et ses décharges successives
'use strict';
const Orage=(()=>{
let on=false,next=0,sol=()=>0,act=1,cel=0;const r=Math.random,rr=(a,b)=>a+r()*(b-a);
const NOMS={foudre:'Coup de foudre',ramifie:'Éclair ramifié',araignee:'Éclair araignée',interne:'Lueur dans le nuage'};
function ligne(A,B,amp,prof,w,F,br,t,n,gap,out,pb){let P=[A,B];for(let i=0;i<prof;i++){const Q=[P[0]];for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],m=[(a[0]+b[0])/2+rr(-amp,amp),(a[1]+b[1])/2+rr(-amp,amp)*.45,(a[2]+b[2])/2+rr(-amp,amp)*.5];Q.push(m,b);}P=Q;amp*=.56;}
 for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k];out.push(a[0],a[1],a[2],w,b[0],b[1],b[2],F,t,n,gap,br);
  if(pb>0&&r()<pb&&k<P.length*.9){const L=Math.hypot(B[0]-A[0],B[1]-A[1])*rr(.12,.38)*(1-k/P.length*.5),an=Math.atan2(b[1]-a[1],b[0]-a[0])+rr(.35,.95)*(r()<.5?-1:1);ligne(b,[b[0]+Math.cos(an)*L,Math.max(sol(b[0],b[2])+12,b[1]+Math.sin(an)*L),b[2]+rr(-40,40)],L*.13,Math.max(2,prof-2),w*.5,F*rr(.16,.4),1,t,n,gap,out,pb*.42);}}return P;}
function tir(t,type,az0,z0){const az=az0??cel+rr(-.34,.34),z=z0??rr(750,1750),x=Math.tan(az)*z,h=rr(430,560),n=1+(r()*4|0),gap=rr(.055,.11),out=[];let p,R,Rx,I=260,pl;
 if(type==='interne'){p=[x,h+60,z];R=130;Rx=240;I=rr(90,210);pl=[x,h+90,z];}
 else if(type==='araignee'){const d=r()<.5?-1:1,L=rr(480,900);ligne([x-d*L/2,h-rr(0,50),z],[x+d*L/2,h-rr(0,70),z+rr(-100,100)],85,6,1.1,105,0,t,n,gap,out,.16);p=[x,h-20,z];R=90;Rx=L*.5;I=210;pl=[x,h+40,z];}
 else{const x1=x+rr(-120,120),y=Math.max(0,sol(x1,z));ligne([x,h,z],[x1,y,z],type==='ramifie'?92:70,6,1.5,type==='ramifie'?165:190,0,t,n,gap,out,type==='ramifie'?.34:.09);p=[(x+x1)/2,(h+y)/2,z];R=(h-y)/2;Rx=type==='ramifie'?170:80;I=300;pl=[x,h*.75,z];}
 const D=Math.hypot(x,z);if(out.length)Moteur.addEclair(new Float32Array(out));
 Feux.events.push({t0:t,p,R,Rx,dur:Math.min(.5,(n-1)*gap+.16),type,col:[.74,.82,1],I,n,gap,pl});
 Feux.sounds.push({t:t+Math.min(6,D/340)-.85,k:'tonnerre',v:clampv(1500/D*.55)*(type==='interne'?.5:1),pres:D<1000&&type!=='interne'});}
const clampv=v=>Math.max(.2,Math.min(1,v));
function step(t){if(!on)return;cel+=(.26*Math.sin(t*.021)-cel)*.02;while(t>=next){const x=r();tir(next,x<.30?'interne':x<.52?'foudre':x<.84?'ramifie':'araignee');if(r()<.14)tir(next+rr(.25,.9),r()<.6?'foudre':'interne');next+=Math.max(.5,-Math.log(1-r()*.96)*4.3)/act;if(next<t-1)next=t;}}
return{NOMS,step,tir,get on(){return on},debut(t,f,a=1){on=true;next=t+1.2;sol=f||(()=>0);act=a;cel=0;},fin(){on=false;}};
})();
