// Les cinq lieux : chaque fonction renvoie la géométrie, les lumières, les repères et la position du tir
'use strict';
const Lieux=(()=>{
let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647;},rr=(a,b)=>a+R()*(b-a),pk=a=>a[R()*a.length|0];
const W=[1,.62,.30],ROUGE=[1,.08,.05];
function base(seed){s=seed;const o={b:[],l:[],p:[],nb:[],np:[],bat:[],rep:{},terr:null};
 const B=a=>(x,y,z,w,h,d,st)=>a.push(x,y,z,h,w,d,R(),st),Q=a=>(A,ra,C,rb,c,f=0)=>a.push(...A,ra,...C,rb,...c,f);
 o.box=B(o.b);o.nbox=B(o.nb);o.part=Q(o.p);o.npart=Q(o.np);o.lamp=(x,y,z,c,f,k=0,m=[0,0,0])=>o.l.push(x,y,z,k,...c,f,...m,0);return o;}
function roue(o,cx,cy,cz,r){const om=.085;for(let i=0;i<84;i++)o.lamp(cx,cy,cz,i%6?[1,.22,.5]:[1,.95,.85],i%6?24:60,1,[om,r,i/84*6.2832]);
 for(let i=0;i<14;i++)for(let j=1;j<9;j++)o.lamp(cx,cy,cz,[.35,.75,1],10,1,[om,r*j/9,i/14*6.2832]);
 for(const x of[-1,1]){o.part([cx+x*12,cy-r-7,cz],.9,[cx,cy,cz],.7,[.5,.55,.65]);}o.lamp(cx,cy,cz,[1,.95,.9],90);o.rep.roue=[cx,cy,cz,r];}
function arbre(P,x,y,z,h,c=[.16,.2,.08]){P([x,y,z],h*.035,[x,y+h*.5,z],h*.025,[.16,.12,.09]);for(let i=0;i<7;i++){const a=R()*6.28,q=h*.2*R();P([x+Math.cos(a)*q,y+h*(.5+R()*.4),z+Math.sin(a)*q],h*rr(.13,.2),[x+Math.cos(a)*q*1.3,y+h*(.55+R()*.4),z+Math.sin(a)*q*1.3],h*rr(.1,.17),c.map(v=>v*rr(.8,1.25)),2);}}
function sapin(P,x,y,z,h,neige){P([x,y,z],h*.03,[x,y+h*.3,z],h*.03,[.14,.1,.07]);for(let i=0;i<4;i++){const b=y+h*(.16+i*.2),r=h*(.21-i*.045);P([x,b,z],r,[x,b+h*.26,z],.02,[.05,.1,.06],2);if(neige)P([x,b+h*.05,z],r*.72,[x,b+h*.25,z],.02,[.62,.68,.76],2);}}
function palmier(P,x,y,z,h){let p=[x,y,z];for(let i=1;i<6;i++){const q=[x+.35*Math.sin(i*.5),y+h*i/5,z];P(p,.2-i*.015,q,.19-i*.015,[.3,.23,.16]);p=q;}for(let i=0;i<11;i++){const a=i/11*6.28,c=Math.cos(a),n=Math.sin(a);let q=p;for(let j=1;j<4;j++){const e=[p[0]+c*j*.85,p[1]+[.45,.35,-.45][j-1],p[2]+n*j*.85];P(q,.13,e,.1-.02*j,[.1,.2,.08],2);q=e;}}}
function lampadaire(o,x,z,y){o.npart([x,y,z],.09,[x,y+.5,z],.07,[.09,.1,.11]);o.npart([x,y+.5,z],.05,[x,y+4.2,z],.04,[.09,.1,.11]);o.npart([x,y+4.35,z],.17,[x,y+4.45,z],.17,[1,.68,.36],1);}
function garde(o,z,y,c){for(let x=-62;x<62;x+=.14)o.nbox(x,y+.12,z,.022,.9,.022,6);for(const h of[.1,1.02])o.nbox(0,y+h,z,126,.05,.06,6);for(let x=-62;x<62;x+=2.2){o.nbox(x,y,z,.09,1.14,.09,6);o.npart([x,y+1.2,z],.065,[x,y+1.21,z],.065,[.2,.21,.23]);}}
function banc(o,x,z,y){o.nbox(x,y+.42,z,1.7,.06,.42,11);o.nbox(x,y+.62,z-.22,1.7,.34,.05,11);for(const d of[-.7,.7])o.nbox(x+d,y,z,.06,.44,.4,6);}
function bateau(o,x,z,v,L=34){const b=[];const B=(X,y,Z,w,h,d,st)=>b.push(X,y,Z,h,w,d,R(),st),f=v>0?1:-1;
 B(0,-.3,0,L,2,6.4,9);for(let i=1;i<6;i++)B(f*(L/2+i*.8-.4),-.3+i*.1,0,.8,2,6.4-i*1.15,9);B(-f*1.5,1.7,0,L*.84,2.5,5.2,7);B(-f*2,4.2,0,L*.8,.18,5.6,9);B(f*L*.18,4.38,0,3.4,1.9,3,7);for(const d of[-2.7,2.7])B(-f*2,4.4,d,L*.76,.7,.05,6);
 o.bat.push({b:new Float32Array(b),x,z,v});
 for(let i=0;i<9;i++)o.lamp(x-L*.4+i*L*.1,6.1,z,W,5,2,[v,420,0]);o.lamp(x+f*L*.58,3,z,f>0?[.1,1,.3]:ROUGE,16,2,[v,420,0]);}
function immeubles(o,x0,x1,z,y,toits){for(let x=x0;x<x1;){const w=14+R()*14,h=17+R()*8;if(R()>.05){o.box(x+w/2,y,z,w,h,16,0);o.box(x+w/2,y+h-.1,z,w*.96,2.6,14,12);for(let i=0;i<w/5;i++)o.box(x+2.4+i*4.8,y+h-4.6,z-8.2,1.7,2.6,1,13);for(let i=0;i<2;i++)o.box(x+w*R(),y+h,z+rr(-4,4),1.6,rr(3.4,4.6),1,9);}x+=w+(R()<.12?9:0);}}
function tours(o,n,c1,c2,z0,z1,y=4){for(let i=0;i<n;i++){const c=R()<.55?c1:c2,x=c+(R()+R()+R()-1.5)*520,e=Math.exp(-(((x-c)/190)**2)),h=42+R()*50+e*R()*150,w=20+R()*18,z=rr(z0,z1),st=R()<.72?1:2;o.box(x,y,z,w,h,20+R()*16,st);if(R()<.5)o.box(x,y+h,z,w*.5,rr(5,16),9,st);if(R()<.25){o.box(x,y+h,z,.7,rr(14,26),.7,4);}}}
function relief(x0,x1,z0,z1,h,seed,rough=1){const nx=150,nz=44,P=[];s=seed;const g=Array.from({length:4096},R),v=(x,y)=>{const a=Math.floor(x),b=Math.floor(y);let u=x-a,w=y-b;u=u*u*(3-2*u);w=w*w*(3-2*w);const q=(i,j)=>g[((i&63)+(j&63)*64)];return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-w)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*w;};
 const H=(x,z)=>{const k=(z-z0)/(z1-z0);let a=0,m=1,f=1/620;for(let i=0;i<6;i++){const n=1-Math.abs(v(x*f+i*9+40,z*f+i*5+40)*2-1);a+=n*n*m;m*=.47;f*=2.05;}const bx=Math.max(0,Math.min(1,Math.min(x-x0,x1-x)/420));return h*bx*bx*(3-2*bx)*(a/1.5)*Math.pow(Math.max(0,Math.min(1,k*1.5)),rough)*(.55+.45*v(x/900+3,1));};
 const pt=(i,j)=>{const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;return[x,H(x,z),z];},nm=(x,z)=>{const e=14,a=H(x-e,z)-H(x+e,z),b=H(x,z-e)-H(x,z+e),l=Math.hypot(a,2*e,b);return[a/l,2*e/l,b/l];};
 const G=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const p=pt(i,j);G.push([...p,...nm(p[0],p[2])]);}const ix=(i,j)=>G[j*(nx+1)+i];
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)P.push(...ix(i,j),...ix(i+1,j),...ix(i+1,j+1),...ix(i,j),...ix(i+1,j+1),...ix(i,j+1));return{v:new Float32Array(P),H};}

const L={
quai(){const o=base(7);Object.assign(o,{n:'Le quai',sol:3.3,garde:15,eau:[-2600,2600,15.5,432],tir:[0,2.5,290],typ:0,yaw:-.04,ciel:[1,.25,0]});
 o.box(0,-2,440,4400,6.5,16,3);immeubles(o,-1150,1150,458,4.5);
 for(let x=-1300;x<1300;){const w=18+R()*20,h=24+R()*26,z=520+R()*90;o.box(x+w/2,4,z,w,h,20,2);if(R()<.5)o.box(x+w/2,4+h,z,5,4,5,9);x+=w*.8;}
 tours(o,115,-300,330,640,1120);o.box(-330,4,700,40,120,40,1);o.box(-330,124,700,28,46,28,1);o.box(-330,170,700,14,22,14,1);o.box(-330,192,700,3,34,3,8);o.lamp(-330,227,700,ROUGE,160);
 for(let x=-1000;x<1000;x+=23)o.lamp(x,10.5,433,W,95+R()*30);for(let x=-520;x<520;x+=11.5)if(R()<.85)arbre(o.part,x,4.5,441,rr(7,10));
 for(let i=0;i<50;i++)o.lamp(-900+R()*1800,30+R()*60,505,R()<.5?W:[.8,.9,1],12+R()*20);
 const X=205;for(let z=30;z<430;z+=16)o.box(X,10,z+8,13,2.4,16,3);for(const z of[140,335]){for(const q of[-6,6])o.box(X+q,-3,z,3,70,4,4);for(const y of[24,44,62])o.box(X,y,z,12,2.4,3,4);for(const q of[-6,6])o.lamp(X+q,68,z,ROUGE,60);}
 const cab=z=>{const t=z<140?(140-z)/110:z>335?(z-335)/95:0;if(t>0)return 66-t*52;const u=(z-237.5)/97.5;return 18+48*u*u;};
 for(let z=32;z<430;z+=5)for(const q of[-6.2,6.2])o.lamp(X+q,cab(z),z,[.72,.84,1],16);for(let z=40;z<428;z+=9)for(const q of[-6.2,6.2]){const h=cab(z)-12;if(h>1)o.box(X+q,12.4,z,.22,h,.22,4);}for(let z=36;z<430;z+=24)for(const q of[-6.5,6.5])o.lamp(X+q,17,z,W,42);
 o.rep.pont=[X,40,237,60];roue(o,-158,44,436,33);
 for(let i=0;i<26;i++){const d=i%2?1:-1;for(const q of[0,1.5])o.lamp(i*77+q,6.2,431.5,d>0?[1,.95,.8]:[1,.06,.03],d>0?34:22,2,[d*(9+i%5),1000,0]);}
 bateau(o,0,215,3.1);bateau(o,260,150,-2.2,28);garde(o,15,3.3);for(const x of[-27,-9,9,27])lampadaire(o,x,13.6,3.3);banc(o,-5,13.4,3.3);banc(o,16,13.4,3.3);arbre(o.npart,-17,3.3,12,7.5);arbre(o.npart,19.5,3.3,12,7);return o;},
mer(){const o=base(21);Object.assign(o,{n:'Le bord de mer',sol:4,garde:13,eau:[-6000,6000,13.5,9000],tir:[20,2.5,330],typ:2,yaw:-.05,ciel:[.55,.6,0]});
 const T=relief(-2600,-250,250,1900,210,5,.8);o.terr=T;for(let i=0;i<330;i++){const x=rr(-1500,-290),z=rr(330,1500),y=T.H(x,z);if(y>95)continue;const st=R()<.3?2:0,h=rr(8,20);o.box(x,y-3,z,rr(10,22),h,12,st);if(R()<.5)o.lamp(x,y+h*.6,z-8,W,rr(15,55));}
 for(let i=0;i<24;i++){const k=i/24,x=-150-k*330,z=90+k*620;o.box(x-16,2,z,24,rr(18,34),22,i%3?0:2);o.lamp(x+4,8,z,W,70);o.part([x+1,2,z+9],.35,[x+1,9,z+9],.2,[.3,.24,.17]);}
 o.part([165,-2,390],22,[172,1,396],17,[.16,.15,.15]);for(let i=0;i<6;i++)o.part([168,5+i*5,392],3.9-i*.22,[168,9+i*5,392],3.7-i*.22,i%2?[.8,.1,.07]:[.8,.78,.74]);o.part([168,36,392],3.3,[168,36.5,392],3.3,[.2,.2,.22]);o.part([168,39,392],1.5,[168,40,392],1.5,[1,.9,.7],1);o.lamp(168,39.5,391,[1,.9,.7],3800,3,[.9,0,1]);for(let i=0;i<6;i++)o.lamp(168,3+i*5.5,387,W,15);o.rep.phare=[168,24,392,20];
 for(let x=-170;x<-62;x+=4){o.box(x,3,300,4.2,.9,20,11);for(const d of[-8,8])o.box(x,-3,300+d,.5,6.5,.5,11);if(x%12<4)o.lamp(x,8,291,W,38);}roue(o,-112,37,304,27);for(let i=0;i<5;i++)o.box(-160+i*9,3.9,306,6,4,6,7);
 for(let i=0;i<9;i++){const x=rr(-60,420),z=rr(170,620);o.box(x,-.2,z,7,1.3,2.2,9);o.box(x,1,z,.14,11,.14,4);o.lamp(x,12.3,z,[1,.97,.9],20);}
 bateau(o,120,250,-1.8,42);garde(o,13,4);for(const x of[-22,-7.5,7.5,22])lampadaire(o,x,11.8,4);for(const x of[-31,-14,14.5,30])palmier(o.npart,x,4,10.5,7.5);banc(o,-3.4,11.6,4);return o;},
toit(){const o=base(33);Object.assign(o,{n:'Le toit-terrasse',sol:92,garde:9,eau:[-3000,3000,250,420],tir:[0,2.5,335],typ:3,plan:[-2600,2600,14,250,3],yaw:0,pitch:.1,ciel:[1.25,.15,0]});
 o.box(0,-2,430,6000,6,16,3);for(let z=34;z<238;z+=30)for(let x=-620;x<620;x+=27){if(Math.abs(x)<16&&z<60)continue;if(R()<.1)continue;const h=rr(16,38)+(R()<.08?34:0),w=rr(17,22);o.box(x,0,z,w,h,20,R()<.5?0:2);o.box(x,h,z,w*.5,2.4,6,9);if(R()<.3)o.box(x+4,h,z,2,4,2,9);}
 for(let z=19;z<250;z+=30)for(let x=-500;x<500;x+=20)o.lamp(x,6,z,W,20);immeubles(o,-1150,1150,452,4);tours(o,135,-260,300,600,1200);
 o.box(-150,4,560,34,190,34,1);o.box(-150,194,560,20,40,20,1);o.box(-150,234,560,2.6,40,2.6,8);o.lamp(-150,276,560,ROUGE,160);o.rep.tour=[-150,120,560,60];for(let x=-900;x<900;x+=23)o.lamp(x,10,427,W,95);roue(o,175,44,436,33);
 for(let i=0;i<40;i++){const d=i%2?1:-1;o.lamp(i*50,1.5,64+30*(i%5),d>0?[1,.95,.8]:[1,.06,.03],9,2,[d*(6+i%5),600,0]);}bateau(o,40,300,2.6,38);
 for(let x=-60;x<60;x+=2.4){for(let h=.18;h<1;h+=.16)o.nbox(x,92+h,9,2.4,.014,.014,6);o.nbox(x-1.2,92,9,.07,1.1,.07,6);}o.nbox(0,93.05,9,126,.06,.1,6);
 for(const[x,z]of[[-15,7],[17,6.5],[-24,8]]){o.nbox(x,92,z,2.4,1.5,1.6,9);o.npart([x,93.5,z],.45,[x,93.7,z],.45,[.2,.2,.22]);}for(const x of[-9,0,9])o.nbox(x,92,7.9,.07,3.4,.07,6);
 for(let i=0;i<=46;i++){const x=-18+i*.8,u=((x+18)%9)/9*2-1;o.npart([x,94.7+.65*u*u,7.9],.05,[x,94.72+.65*u*u,7.9],.05,[1,.7,.36],1);}for(const x of[-6,6.5]){o.nbox(x,92,7.6,1.8,.5,.5,11);for(let i=0;i<5;i++)arbre(o.npart,x-.7+i*.35,92.4,7.6,rr(.8,1.3));}return o;},
pont(){const o=base(44);Object.assign(o,{n:'Le pont',sol:13,garde:7,eau:[-112,112,7.5,900],tir:[0,2.5,300],typ:0,yaw:0,pitch:.2,ciel:[.95,.3,0]});
 for(const c of[-1,1]){o.box(c*121,-2,470,18,7,930,3);for(let z=16;z<920;){const d=rr(15,26),h=rr(18,26);o.box(c*143,5,z+d/2,16,h,d,0);o.box(c*143,5+h-.1,z+d/2,13,2.4,d*.96,12);if(R()<.7)o.box(c*(141+rr(0,6)),5+h,z+d*R(),1.2,4,1.6,9);z+=d+(R()<.1?10:0);}
  for(let z=14;z<900;z+=17){o.lamp(c*114,11,z,W,60);arbre(o.part,c*118,5,z+8,rr(7,10));}for(let z=40;z<900;z+=60)o.box(c*175,4,z,34,rr(28,60),30,2);}
 const Z=560;o.box(0,11,Z,232,2.6,12,3);for(let i=-2;i<=2;i++){o.box(i*44,-2,Z,7,13.5,14,3);for(let j=0;j<8;j++)o.lamp(i*44-22+j*6.2,10.5-3.5*((j-3.5)/3.5)**2+1,Z-7,[1,.7,.35],26);}for(let x=-108;x<109;x+=12)o.lamp(x,17,Z,W,42);o.rep.arches=[0,8,Z,40];
 tours(o,70,-210,230,960,1400);o.box(0,-2,925,900,8,40,3);o.box(-34,6,930,26,26,26,9);o.box(-34,32,930,9,32,9,9);o.box(-34,64,930,9,26,9,8);o.box(34,6,930,30,22,26,9);o.part([34,30,930],13,[34,34,930],11,[.25,.42,.36]);o.lamp(-34,92,930,W,60);for(const x of[-44,-24,20,48])o.lamp(x,8,912,W,200);
 bateau(o,0,0,0,1);o.bat=[];o.l.splice(-10*12);for(const[z,v]of[[190,2.4],[430,-2]])bateau(o,30,z,v,30);o.bat.forEach(b=>b.R=70);
 for(let i=0;i<o.l.length;i+=12)if(o.l[i+3]===2)o.l[i+9]=70;garde(o,7,13);for(const x of[-22,-11,11,22])lampadaire(o,x,6.3,13);return o;},
montagne(){const o=base(55);Object.assign(o,{n:'Le village de montagne',sol:34,garde:11,eau:null,tir:[0,4,330],typ:1,plan:[-3000,3000,11,1100,1],yaw:0,pitch:.17,ciel:[.16,1.7,1],froid:1,neige:1});
 const T=relief(-3200,3200,560,3000,1150,12,1.25);o.terr=T;
 const mai=(x,z,k=1)=>{const w=rr(9,13)*k,h=rr(6,9)*k,d=rr(10,14)*k;o.box(x,0,z,w,h,d,10);o.box(x,h,z,w*1.28,w*.46,d*1.16,5);if(R()<.7)o.box(x+w*.25,h,z,1,w*.46+1.4,1,9);if(R()<.55)o.lamp(x+rr(-4,4),4,z-d*.6,W,rr(14,40));};
 for(let i=0;i<190;i++){const a=rr(-1,1),z=rr(70,470),x=a*(60+z*.75);if(Math.hypot(x-10,z-190)<30)continue;mai(x,z);}
 o.box(10,0,196,15,13,30,15);o.box(10,13,196,19,10,33,5);o.box(10,0,176,8.5,30,8.5,15);o.box(10,30,176,9.4,22,9.4,8);o.lamp(10,53,176,[1,.9,.7],12);for(const x of[-6,26])o.lamp(x,1.5,164,W,260);for(const q of[-4,4])o.lamp(10+q,23,171,[1,.85,.55],20);o.rep.clocher=[10,28,176,24];
 for(let i=0;i<170;i++){const z=rr(60,600),x=(R()<.5?-1:1)*rr(40+z*.35,160+z*.9);sapin(o.part,x,0,z,rr(10,20),1);}for(let z=62;z<460;z+=17)o.lamp(-26+8*Math.sin(z*.03),6,z,W,36);
 for(let i=0;i<16;i++)o.lamp(rr(-700,700),T.H(0,900)*0+rr(30,90),620,W,rr(15,40));for(let i=0;i<9;i++)o.lamp(330+i*42,60+i*46,760+i*80,[.9,.95,1],60);
 for(let x=-60;x<60;x+=2.6)o.npart([x,34,11],.09,[x,35.15,11],.08,[.24,.16,.1]);for(const y of[.5,1])for(let x=-60;x<60;x+=2.6){o.npart([x,34+y,11],.06,[x+2.6,34+y,11],.06,[.24,.16,.1]);if(y===1)o.npart([x,35.08,11],.05,[x+2.6,35.08,11],.05,[.72,.78,.86]);}
 for(const[x,h]of[[-12.5,7],[-16,9],[13,8],[18,6.5]])sapin(o.npart,x,34,10,h,1);for(const x of[-8,8])lampadaire(o,x,9.8,34);banc(o,4.4,9.2,34);return o;}};
L.orage=()=>{const o=base(77);Object.assign(o,{n:'La falaise sous l’orage',sol:26,garde:11,eau:[-9000,9000,11.5,9000],tir:[0,2.5,330],typ:0,yaw:0,pitch:.17,ciel:[.22,.15,0],orage:1,vide:1});
 const T=relief(-3000,-170,300,2100,230,31,.9);o.terr=T;for(let i=0;i<150;i++){const x=rr(-1100,-260),z=rr(420,1300),y=T.H(x,z);if(y>70||y<2)continue;const h=rr(6,11);o.box(x,y-2,z,rr(9,15),h,11,2);o.box(x,y-2+h,z,rr(11,16),4,12,5);if(R()<.6)o.lamp(x,y+h*.5,z-7,W,rr(12,40));}
 o.part([104,-4,300],26,[112,3,306],19,[.13,.12,.12]);o.part([126,-3,314],14,[130,1,318],9,[.12,.11,.11]);for(let i=0;i<7;i++)o.part([109,5+i*5,303],4.3-i*.24,[109,9.4+i*5,303],4.1-i*.24,i%2?[.82,.10,.07]:[.82,.80,.76]);o.part([109,41,303],3.5,[109,41.5,303],3.5,[.2,.2,.22]);o.part([109,44,303],1.6,[109,45.4,303],1.6,[1,.9,.7],1);o.lamp(109,44.6,302,[1,.9,.7],4200,3,[.8,0,1]);for(let i=0;i<7;i++)o.lamp(109,4+i*5.4,298,W,16);o.box(122,4,303,9,5,7,2);o.box(122,9,303,10.5,3.4,8,5);o.rep.phare=[109,26,303,22];
 for(let i=0;i<5;i++){const x=rr(-90,420),z=rr(600,1500);o.box(x,-.2,z,22,4,6,9);o.lamp(x-6,7,z,[1,.9,.7],70);o.lamp(x+8,5,z,ROUGE,22);}
 for(let x=-60;x<60;x+=2.4)o.npart([x,26,11],.075,[x+rr(-.05,.05),27.1,11],.06,[.26,.19,.13]);for(const y of[.55,.98])for(let x=-60;x<60;x+=2.4)o.npart([x,26+y,11],.045,[x+2.4,26+y+rr(-.04,.04),11],.045,[.26,.19,.13]);
 for(let i=0;i<260;i++){const x=rr(-26,26),z=rr(9.6,11.6),h=rr(.14,.42);o.npart([x,26,z],.014,[x+rr(-.14,.02),26+h,z],.003,[.10,.14,.06]);}banc(o,-5,9.6,26);return o;};
return{L,NOMS:{quai:'Le quai',mer:'Bord de mer',toit:'Toit-terrasse',pont:'Le pont',montagne:'Montagne',orage:'Falaise, orage'},faire(k){const o=L[k]();o.k=k;o.pitch??=.25;return o;}};
})();
