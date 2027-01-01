// Artificier : bombes tirées au hasard, tout est calculé à la mise à feu (montée, éclatement, traînes, son)
'use strict';
const Feux = (() => {
const G=9.8, r=Math.random, rr=(a,b)=>a+r()*(b-a), pick=a=>a[r()*a.length|0];
const C={rouge:[1,.13,.07],vert:[.2,1,.26],bleu:[.2,.36,1],or:[1,.56,.17],blanc:[1,.92,.8],violet:[.62,.2,1],orange:[1,.34,.06],turquoise:[.1,.9,.85],citron:[.85,1,.2],rose:[1,.25,.55]};
const THE={classique:null,juillet:['bleu','blanc','rouge'],nouvelan:['or','blanc','or','violet','turquoise'],halloween:['orange','violet','orange','vert'],ete:['rose','turquoise','citron','orange']};let vives=['rouge','vert','bleu','violet','orange','turquoise','citron','rose'];
const NOMS={pivoine:'Pivoine',chrysantheme:'Chrysanthème',saule:'Saule doré',palmier:'Palmier',anneau:'Anneau',coeur:'Cœur',crossette:'Crossette',crepitant:'Crépitant',scintillant:'Scintillant',marron:'Marron d’air',dahlia:'Dahlia',double:'Bombe à pistil',mine:'Mines',cascade:'Cascade',toits:'Tirs des toits',drones:'Drones'};
let base=[0,2.5,290],prog=[],mode='fin',besoin=[],tBes=0,finShow=0,t0Show=0,finFete=0;let q=1,buf=[],events=[],sounds=[],puffs=[],next=1.5,phase='normal',phaseEnd=25,intensite=1,wind=[3.5,1];
const star=(p,t0,v,life,c,flux,c2,tc,k,g,type,size=.25,w=1)=>buf.push(p[0],p[1],p[2],t0,v[0],v[1],v[2],life,c[0],c[1],c[2],flux,c2[0],c2[1],c2[2],tc,k,g,type,r()*50,size,w);
const at=(p,v,k,g,t)=>{const x=(1-Math.exp(-k*t))/k,l=t-x;return[p[0]+v[0]*x+wind[0]*l,p[1]+v[1]*x-g/k*l,p[2]+v[2]*x+wind[1]*l];};
const vel=(v,k,g,t)=>{const e=Math.exp(-k*t);return[v[0]*e,v[1]*e-g/k*(1-e),v[2]*e];};
function trail(p,t0,v,life,k,g,c,n,flux,sl){n=Math.round(n*q);for(let j=0;j<n;j++){const t=life*.93*(j+r())/n,a=at(p,v,k,g,t),w=vel(v,k,g,t);star(a,t0+t,[w[0]*.12+rr(-1.4,1.4),w[1]*.12+rr(-1.4,1.4),w[2]*.12+rr(-1.4,1.4)],sl*rr(.5,1.2),c,flux,c,99,1.6,3.4,2,.12,.8);}}
function sphere(n){const o=[],s=r()*6;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,h=Math.sqrt(1-y*y),a=i*2.39996+s;o.push([Math.cos(a)*h+rr(-.06,.06),y+rr(-.06,.06),Math.sin(a)*h+rr(-.06,.06)]);}const x=r()*3,c=Math.cos(x),z=Math.sin(x);return o.map(v=>[v[0]*c-v[1]*z,v[0]*z+v[1]*c,v[2]]);}
const mul=(v,s)=>[v[0]*s,v[1]*s,v[2]*s];
function eclat(type,p,t,co){let col=co||pick(vives),col2=!co&&r()<.45?pick([...vives,'blanc','or']):col,R=rr(46,72),life=1.7,k=1.9,main=C[col],I=1;const A=C[col],B=C[col2];
  star(p,t,[0,0,0],.09,C.blanc,5200,C.blanc,99,1,0,3,2.2,0);
  if(type==='pivoine'){for(const d of sphere(120*q|0))star(p,t,mul(d,R*k*rr(.93,1.05)),life*rr(.85,1.1),A,300,B,.75,k,5,0,.3);}
  else if(type==='double'){for(const d of sphere(110*q|0))star(p,t,mul(d,R*k),life*rr(.9,1.1),A,290,A,99,k,5,0,.3);for(const d of sphere(50*q|0))star(p,t,mul(d,R*k*.45),life*.9,C[col2===col?'blanc':col2],300,B,99,k,5,0,.3);}
  else if(type==='chrysantheme'){life=2.1;k=1.5;const tc=r()<.6?C.or:A;for(const d of sphere(84)){const v=mul(d,R*k*1.1),l=life*rr(.9,1.05);star(p,t,v,l,A,260,B,1.1,k,6,0,.28);trail(p,t,v,l,k,6,tc,9,85,.55);}}
  else if(type==='saule'){R=rr(58,78);life=4.3;k=1.05;main=C.or;for(const d of sphere(54)){const v=mul(d,R*k*rr(.9,1.05)),l=life*rr(.85,1.05);star(p,t,v,l,C.or,95,C.or,99,k,7.5,4,.25);trail(p,t,v,l,k,7.5,C.or,30,62,1.05);}}
  else if(type==='palmier'){R=rr(56,74);life=2.7;k=1.25;main=C.or;const n=11+(r()*5|0);for(let i=0;i<n;i++){const a=i/n*6.283+rr(-.15,.15),e=rr(.05,.95),v=mul([Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)],R*k*1.15);star(p,t,v,life,C.or,240,A,1.7,k,8,4,.5);trail(p,t,v,life,k,8,C.or,58,100,.85);}}
  else if(type==='anneau'){const a=rr(-.9,.9),b=rr(-.7,.7);for(let i=0;i<64;i++){const u=i/64*6.283;let x=Math.cos(u),y=Math.sin(u)*Math.cos(b),z=Math.sin(u)*Math.sin(b);star(p,t,mul([x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z],R*k*1.05),life,A,330,A,99,k,5,0,.3);}for(const d of sphere(60*q|0))star(p,t,mul(d,R*k*.5),life*.95,C.blanc,230,B,.6,k,5,0,.28);}
  else if(type==='coeur'){main=C.rouge;life=2;for(let i=0;i<76;i++){const u=i/76*6.283,x=16*Math.sin(u)**3,y=13*Math.cos(u)-5*Math.cos(2*u)-2*Math.cos(3*u)-Math.cos(4*u);star(p,t,[x/16*R*k,(y+2)/16*R*k,rr(-2,2)],life,C.rouge,380,C.rose,1.1,k,4,0,.32);}}
  else if(type==='crossette'){k=1.1;const n=15;life=2;for(const d of sphere(n)){const v=mul(d,R*k*.95),l=.95+rr(-.08,.08);star(p,t,v,l,C.or,240,C.or,99,k,5,4,.4);trail(p,t,v,l,k,5,C.or,14,80,.5);const a=at(p,v,k,5,l),w=vel(v,k,5,l),s=r()*3;for(let j=0;j<4;j++){const an=s+j*1.5708,ve=[w[0]*.4+Math.cos(an)*34,w[1]*.4+Math.sin(an)*34,rr(-9,9)];star(a,t+l,ve,.95,A,330,A,99,1.7,5,0,.3);trail(a,t+l,ve,.9,1.7,5,A,5,60,.3);}}}
  else if(type==='crepitant'){main=C.or;life=2.6;for(const d of sphere(70)){const v=mul(d,R*k*.95),l=rr(1.1,1.4);star(p,t,v,l,A,230,C.or,.8,k,5,0,.28);const a=at(p,v,k,5,l);for(let j=0;j<7*q;j++)star([a[0]+rr(-7,7),a[1]+rr(-7,6),a[2]+rr(-7,7)],t+l+r()*1.1,[0,0,0],rr(.03,.06),C.blanc,1500,C.or,99,1,2,3,.35);}sounds.push({t:t+1.2,k:'crepite',v:.5});}
  else if(type==='scintillant'){life=3.4;k=1.5;main=C.blanc;const cc=r()<.6?C.blanc:A;for(const d of sphere(110*q|0))star(p,t,mul(d,R*k*rr(.55,1.05)),life*rr(.8,1.1),cc,250,cc,99,k,5,1,.3);}
  else if(type==='marron'){life=.7;R=26;main=C.blanc;I=3.2;star(p,t,[0,0,0],.14,C.blanc,42000,C.blanc,99,1,0,3,5,0);for(const d of sphere(46))star(p,t,mul(d,R*3.4),.65,C.blanc,190,C.or,.3,3.4,4,2,.2);}
  else{life=2.2;k=1.35;for(const d of sphere(30)){star(p,t,mul(d,R*k*1.12),life*rr(.92,1.05),A,760,B,1.2,k,7,0,.6);}main=A;}
  events.push({t0:t,p,R:type==='saule'?R*1.05:R,dur:life,type,col:main,I});
  sounds.push({t,k:type==='marron'?'marron':'boum',v:type==='marron'?1:rr(.45,.85)});
  if(type==='chrysantheme'&&r()<.5||type==='scintillant')sounds.push({t:t+.9,k:'crepite',v:.22});
  puffs.push({t0:t,p:[...p],r:R*.42,s:r()*9,d:type==='marron'?.10:.055});if(R>50)puffs.push({t0:t+.3,p:[p[0]+rr(-25,25),p[1]+rr(-18,18),p[2]],r:R*.36,s:r()*9,d:.04});
}
function tir(t,type,x,h,co){const p=[(x??rr(-85,85))+base[0],base[1],base[2]+rr(-14,14)];h=h??rr(105,215);if(type==='saule'||type==='palmier')h=Math.max(h,150);if(type==='marron')h=rr(90,190);
  const T=1.55+h/150+rr(-.1,.1),k=.42,x1=(1-Math.exp(-k*T))/k,v=[rr(-7,7),(h+G/k*(T-x1))/x1,rr(-3,3)];const w=wind;wind=[0,0];
  const pale=r()<.5;star(p,t,v,T,C.or,pale?70:150,C.or,99,k,G,4,.3,0);trail(p,t,v,T,k,G,C.or,pale?18:44,pale?26:60,.5);const e=at(p,v,k,G,T);wind=w;
  star(p,t,[0,30,0],.16,C.orange,1500,C.or,99,3,0,3,1.5,0);puffs.push({t0:t,p:[p[0],p[1]+6,p[2]],r:7,s:r()*9,d:.09});
  sounds.push({t,k:'mortier',v:.35});if(r()<.2)sounds.push({t:t+.15,k:'siffle',v:rr(.12,.3),d:T-.3});
  eclat(type,e,t+T,co);return t+T;}
function mines(t,x1,co){const n=5+2*(r()*3|0),c=C[co||pick(vives)],x0=(x1??rr(-40,40))+base[0];for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*1.25,p=[x0+(i-n/2)*7,base[1],base[2]],s=rr(62,72),v=[Math.sin(a)*s,Math.cos(a)*s,0];const dt=r()<.5?0:i*.07;star(p,t+dt,v,2.1,c,330,c,99,.55,G,4,.4,0);trail(p,t+dt,v,2.05,.55,G,r()<.6?C.or:c,24,75,.55);}
  events.push({t0:t,p:[x0,48,base[2]],R:52,dur:2,type:'mine',col:c,I:.7});sounds.push({t,k:'boum',v:.4});puffs.push({t0:t,p:[x0,16,base[2]],r:22,s:r()*9,d:.07});}
const tous=['pivoine','pivoine','double','double','chrysantheme','chrysantheme','saule','saule','palmier','anneau','coeur','crossette','crepitant','crepitant','scintillant','marron','dahlia','dahlia'];
// Grand spectacle de 5 minutes : neuf tableaux écrits, avec montée, respiration et bouquet
function spectacle(t0){const P=[],a=(t,f)=>P.push({t:t0+t,f});let t,i;t0Show=t0;finShow=t0+300;
 for(t=0,i=0;t<24;t+=3,i++){const c=vives[i%8];a(t,u=>{mines(u,-62,c);mines(u,62,c);});if(i>3)a(t+1.4,u=>tir(u,'double',0,170,c));}
 for(t=26,i=0;t<64;t+=2.7,i++){const c=vives[(i*3)%8],y=i%2?'double':'pivoine',x=35+(i%4)*14,h=125+(i%3)*28;a(t,u=>{tir(u,y,-x,h,c);tir(u,y,x,h,c);});}
 for(t=67,i=0;t<104;t+=4.1,i++){const x=[0,-45,45][i%3],y=i%3===1?'palmier':'saule';a(t,u=>tir(u,y,x,190));if(i>5)a(t+.5,u=>tir(u,'saule',-x,175));}
 for(t=108,i=0;t<138;t+=3.3,i++){const y=i%2?'anneau':'coeur',x=i%4<2?-35:35;a(t,u=>{tir(u,y,x,165);if(i>5)tir(u+.3,y,-x,150);});}
 a(140,u=>cascade(u));for(t=150;t<163;t+=5.5)a(t,u=>tir(u,'scintillant',rr(-40,40),195,'blanc'));
 for(t=166;t<204;t+=1.9){const y=pick(['crossette','crepitant','dahlia','chrysantheme']);a(t,u=>tir(u,y));}
 for(t=207,i=0;t<243;t+=6,i++){const c=vives[(i*5+1)%8],d=i%2?-1:1,y=['pivoine','dahlia','chrysantheme'][i%3];for(let k=0;k<6;k++)a(t+k*.32,u=>tir(u,y,d*(-80+k*32),130+k*9,c));}
 a(243,u=>toits(u));a(262,u=>toits(u));for(t=246;t<269;t+=.95+(269-t)*.02)a(t,u=>tir(u,pick(tous)));
 for(t=272;t<295;t+=.34){const k=(t-272)/23;a(t,u=>tir(u,pick(['chrysantheme','double','pivoine','dahlia','crepitant','crossette']),rr(-90,90),rr(100,205)));if(r()<.25+k*.3)a(t,u=>mines(u));}
 for(i=0;i<5;i++)a(293+i*.35,u=>tir(u,'saule',-80+i*40,205));for(i=0;i<9;i++)a(296+i*.16,u=>tir(u,'marron'));a(300.5,()=>sounds.push({t:finShow+1.5,k:'bravo',v:1}));
 besoin.forEach((b,i)=>{for(t=30+i*9;t<268;t+=27)a(t,u=>tir(u,b,rr(-25,25),165));});return P.sort((x,y)=>x.t-y.t);}
function cascade(t){const y=50,n=58;for(let i=0;i<n;i++){const x=-62+124*i/(n-1);for(let j=0;j<15*q;j++)star([x+base[0]+rr(-.6,.6),y,base[2]+20],t+j*.42/q+rr(0,.3),[rr(-1.2,1.2),rr(-2,1),rr(-1,1)],rr(1.9,2.7),C.or,46,C.blanc,99,.5,9.8,4,.22,.7);}events.push({t0:t,p:[base[0],30,base[2]+20],R:64,dur:7,type:'cascade',col:C.or,I:.8});sounds.push({t,k:'crepite',v:.25},{t:t+2,k:'crepite',v:.25},{t:t+4,k:'crepite',v:.2});}
function toits(t){const c=C[pick(vives)];for(let i=0;i<9;i++){const x=-160+40*i,d=Math.abs(i-4)*.16;for(const a of[-.28,0,.28]){const p=[x+base[0],34,base[2]+190],v=[Math.sin(a)*62,Math.cos(a)*62,0];star(p,t+d,v,2,c,520,c,99,.6,G,4,.4,0);trail(p,t+d,v,1.9,.6,G,C.or,14,90,.5);}}events.push({t0:t,p:[base[0],75,base[2]+190],R:70,dur:2.4,type:'toits',col:c,I:.6});sounds.push({t,k:'boum',v:.5});}
// Ballet de drones : des points qui volent d'une figure à l'autre
function drones(t){const n=Math.round(150*q),F=[u=>{const y=1-2*(u+.5)/n,h=Math.sqrt(1-y*y),a=u*2.4;return[Math.cos(a)*h,y,Math.sin(a)*h*.6];},u=>{const a=u/n*6.283*3,k=1-(u%3)*.16;return[16*Math.sin(a)**3/16*k,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2)/16*k,0];},u=>{const a=u/n*6.283,k=(Math.abs((a*5/6.283+.25)%1-.5)*2*.55+.45);return[Math.sin(a)*k,Math.cos(a)*k,0];},u=>{const i=u%5,a=u/n*6.283*2;return i<3?[Math.cos(a)*.42,Math.sin(a)*.42,0]:i<4?[((u*7)%n/n*2-1)*1.05,(u%2?.68:-.68),0]:[(u%2?1.05:-1.05),((u*7)%n/n*2-1)*.68,0];}];
 const co=[C.turquoise,C.rouge,C.or,C.blanc],P=(s,u)=>{const v=F[s](u);return[base[0]+v[0]*46,150+v[1]*46,base[2]+v[2]*40];};
 for(let u=0;u<n;u++){let T=t,p=[base[0]+rr(-60,60),6,base[2]];for(let s=0;s<4;s++){const e=P(s,u),d=3.2,c=co[s];star(p,T,[(e[0]-p[0])/d*1.032,(e[1]-p[1])/d*1.032,(e[2]-p[2])/d*1.032],d,c,16,c,99,.02,0,5,.3,0);T+=d;star(e,T,[0,0,0],4.2,c,7,c,99,.02,0,5,.3,0);T+=4.2;p=e;}star(p,T,[rr(-12,12),-30,0],3.4,C.blanc,12,C.blanc,99,.02,0,5,.3,0);}
 events.push({t0:t+3,p:[base[0],150,base[2]],R:50,dur:27,type:'drones',col:C.blanc,I:.12});return t+33;}
function rate(t){const x=rr(-50,50),h=rr(38,60);tir(t,'pivoine',x,h);}
function perso(t0,g){const P=[];g.forEach((c,i)=>c.forEach((y,l)=>{if(y)P.push({t:t0+i*2.5,f:u=>y==='mine'?mines(u,[-50,0,50][l]):y==='cascade'?cascade(u):y==='drones'?drones(u):y==='toits'?toits(u):tir(u,y,[-55,0,55][l],[150,180,150][l])});}));return P.sort((a,b)=>a.t-b.t);}
function programme(m,t,b=[],d=300){finFete=0;if(m==='perso'){mode='perso';prog=perso(t+3,b);besoin=[];finShow=t+3+b.length*2.5+4;t0Show=t+3;next=1e9;return;}if(m==='orage'){mode='orage';prog=[];besoin=[];finShow=0;next=1e9;return;}if(m==='fete'){programme('fin',t,b);mode='fete';finFete=t+d;return;}mode=m;besoin=b;tBes=t+9;prog=[];next=t+1.5;finShow=0;phase='normal';phaseEnd=t+25;if(m==='show')prog=spectacle(t+4);if(m==='soiree')prog=spectacle(t+d);}
function step(t){while(prog.length&&prog[0].t<=t)prog.shift().f(t);
  if(mode==='fete'&&t>finFete-24&&phase!=='bouquet'){phase='bouquet';phaseEnd=finFete+1;}if(mode==='perso'&&t>finShow+4)programme('fin',t);
  const libre=mode==='fin'||mode==='fete'&&t<finFete||mode==='soiree'&&t<t0Show-6||mode==='show'&&t>finShow+9;
  if(besoin.length&&(mode==='soiree'||mode==='fete')&&libre&&t>tBes){tBes=t+rr(16,24)/besoin.length;tir(t,pick(besoin),rr(-25,25),165);}
  if(!libre)next=mode==='orage'?1e9:t+2;
  else if(t>phaseEnd){const x=r();phase=x<.28?'calme':x<.68?'normal':x<.9?'salve':'bouquet';phaseEnd=t+(phase==='bouquet'?rr(9,14):phase==='calme'?rr(8,16):rr(14,34));}
  while(libre&&t>=next){const x=r();
    if(phase==='salve'&&x<.4){const ty=pick(tous),n=3+(r()*3|0);for(let i=0;i<n;i++)tir(next+i*(r()<.5?0:.28),ty,-70+140*i/(n-1),rr(120,190));}
    else if(x<.08)mines(next);else if(x<.105)cascade(next);else if(x<.13)toits(next);else tir(next,pick(tous));
    const m={calme:3.4,normal:mode==='soiree'?3:1.9,salve:2.1,bouquet:.42}[phase]/intensite;next+=Math.max(.12,-Math.log(1-r()*.97)*m);if(next<t-1)next=t;}
  if(buf.length){let a=new Float32Array(buf);buf=[];Moteur.add(a);}
  events=events.filter(e=>t<e.t0+40);puffs=puffs.filter(p=>t<p.t0+34).slice(-46);}
const env=(e,t,dt=.016)=>{if(e.n){let E=0;const b=t-e.t0,a=b-dt;if(b<=0||a>.9)return 0;for(let k=0;k<e.n;k++){const s=k*e.gap;if(b<=s)break;E+=(Math.exp(-Math.max(a-s,0)/.045)-Math.exp(-(b-s)/.045))*(k?.75:1);}return e.I*E*.045/dt;}const a=t-e.t0;if(a<0||a>e.dur)return 0;return e.I*((a<.12?2.2:0)+(1-a/e.dur)*.9);};
function lights(t,gain,dt){const a=events.map(e=>({e,i:env(e,t,dt)})).filter(x=>x.i>0).sort((x,y)=>y.i-x.i).slice(0,4),pos=new Float32Array(16),col=new Float32Array(12);
  a.forEach(({e,i},n)=>{pos.set([...(e.pl||e.p),i*.75*gain],n*4);col.set(e.col.map(c=>c*.85+.15),n*3);});return{pos,col};}
const sm=new Float32Array(48*9);
function smoke(t,gain,amount,dt){let n=0;const L=events.map(e=>({e,i:env(e,t,dt)})).filter(x=>x.i>0);
  for(const p of puffs){const a=t-p.t0;if(a<.05||!amount)continue;const P=[p.p[0]+wind[0]*a,p.p[1]+a*.7,p.p[2]+wind[1]*a],c=[.030,.021,.018];
    for(const{e,i}of L){const d=(P[0]-e.p[0])**2+(P[1]-e.p[1])**2+(P[2]-e.p[2])**2,f=i*gain*2.2/(1+d/900);for(let k=0;k<3;k++)c[k]+=e.col[k]*f;}
    const d=p.d*8*amount*Math.min(1,a*1.4)*Math.exp(-a/11);sm.set([...P,p.r*(1+a*.11),...c,Math.min(.85,d),p.s],n*9);n++;}
  return n;}
return{THE,set theme(v){vives=THE[v]||['rouge','vert','bleu','violet','orange','turquoise','citron','rose'];},cascade,toits,drones,rate,get prog(){return prog},get monte(){return buf.monte||0},programme,passer(t){if(mode==='soiree'&&t<t0Show)prog=spectacle(t+4);},set base(v){base=v},get mode(){return mode},get finShow(){return finShow},get t0Show(){return t0Show},vider(){events=[];puffs=[];sounds=[];},step,lights,smoke,sm,NOMS,get events(){return events},get sounds(){return sounds},set sounds(v){sounds=v},get wind(){return wind},set wind(v){wind=v},set q(v){q=v},set intensite(v){intensite=v},get phase(){return phase},tir,mines};
})();
