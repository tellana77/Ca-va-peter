// Le public, le couple, le mentor, le rival et la danseuse. Modèles réalistes, poses mélangées en direct.
'use strict';
const Gens=(()=>{
const buf=new Float32Array(900*12),omb=new Float32Array(64);let n=0,P=[],pas=[],couple=null,G=null,tetes=[],hum=[],rival=null,mentor=null,danse=null,maries=null,dH=null;
const rr=(a,b)=>a+Math.random()*(b-a),pk=a=>a[Math.random()*a.length|0];
const AD=['Female_Adult_04','Female_Adult_05','Female_Adult_07','Female_Adult_09','Female_Adult_15','Male_Adult_03','Male_Adult_04','Male_Adult_05','Male_Adult_07','Male_Adult_12'],EN=['Female_Child_01','Male_Child_01'];
let duo=0;const DUOS=[['Male_Adult_07','Female_Adult_09'],['Male_Adult_12','Female_Adult_05']];
function init(g){G=g;P=[];pas=[];couple=null;rival=mentor=danse=maries=dH=null;if(g.vide)return;const z0=g.garde-4.6,z1=g.garde-.8;let i=Math.random()*10|0;
 for(let j=0;j<20;j++){const c=j<10?-1:1;let x,z,k=0;do{x=c*(1.5+14*Math.pow(Math.random(),1.2));z=rr(z0,z1);}while(k++<20&&P.some(p=>Math.hypot(p.x-x,p.z-z)<.75));P.push({x,z,h:rr(.96,1.04),a:rr(-.3,.3),f:Math.random()*9,tel:Math.random()<.4,k:AD[i++%10]});}
 for(let k=0;k<4;k++){const q=P[k*5+2];P.push({x:q.x+.62,z:q.z+.1,h:rr(.92,1.02),a:0,f:rr(0,9),tel:false,k:EN[k%2],en:1});}
 for(let j=0;j<4;j++)pas.push({x:rr(-30,30),z:rr(3.6,Math.max(4.4,z0-.5)),v:rr(.85,1.3)*(j%2?1:-1),h:rr(.96,1.03),k:AD[i++%10],f:rr(0,6)});}
function part(A,ra,B,rb,c,f=0){if(n>=895)return;buf.set([A[0],A[1],A[2],ra,B[0],B[1],B[2],rb,c[0],c[1],c[2],f],n*12);n++;}
const loc=(x,y,z,a,r,u,f)=>[x+r*Math.cos(a)+f*Math.sin(a),y+u,z+f*Math.cos(a)-r*Math.sin(a)];
function trepied(x,y,z,a){const L=(r,u,f)=>loc(x,y,z,a,r,u,f);for(const[r,f]of[[-.34,-.2],[.34,-.2],[0,.4]])part(L(r,0,f),.014,L(0,1.22,0),.02,[.05,.05,.055]);part(L(0,1.2,0),.03,L(0,1.34,0),.03,[.06,.06,.065]);part(L(-.045,1.4,0),.05,L(.045,1.4,0),.05,[.035,.035,.04]);part(L(0,1.4,.04),.04,L(0,1.43,.2),.045,[.04,.04,.045]);part(L(0,1.41,-.055),.012,L(.03,1.41,-.055),.012,[.25,.45,.6],1);}
const marche=(t,v,f)=>{const c=(t*Math.abs(v)/1.38+f)*4%4,i=c|0;return{a:'m'+i,b:'m'+(i+1)%4,m:c-i};};
let scene=null;
function maj(t,dt,joie,cx,cz){n=0;hum=[];tetes=[];if(scene)return scene(t,dt,cx,cz,hum,omb);let no=0;const o2=(x,z)=>{if(no<32){omb[no*2]=x;omb[no*2+1]=z;no++;}},y=G.sol;
 const ecart=p=>{const d=Math.hypot(p.x+(p.ox||0)-cx,p.z-cz);if(d<1.15)p.ox=(p.ox||0)+dt*2.2*(p.x+(p.ox||0)>=cx?1:-1);else if(p.ox&&Math.hypot(p.x-cx,p.z-cz)>1.7)p.ox*=1-Math.min(1,dt*1.5);return p.x+(p.ox||0);};
 for(const p of P){const x=ecart(p);if(couple?.etat==='pose'&&Math.abs(x-couple.x)<1.2&&p.z<couple.z+1.5&&p.z>cz)continue;if(danse&&Math.abs(x-danse.x)<3.4&&p.z<danse.z+1.2)continue;if(maries&&Math.abs(x-maries.x)<1.9&&p.z<maries.z+1.6&&p.z>cz)continue;if(rival&&Math.hypot(x-rival.x,p.z-rival.z)<1)continue;
  let g='regarde';const ry=Math.sin(t*.13+p.f*3);if(p.tel&&joie>.3)g='tel';else if(joie>6&&ry>.1)g='mains';else if(joie>3&&ry>-.2)g='haut';if(p.en&&joie>1)g='haut';
  p.g??=g;p.av??='regarde';p.mix??=1;if(p.g!==g&&p.mix>=1){p.av=p.g;p.g=g;p.mix=0;}p.mix=Math.min(1,p.mix+dt*1.7);const e=p.mix*p.mix*(3-2*p.mix);let m=e;if(p.g==='mains'&&p.mix>=1)m=1;const by=p.en&&joie>2?Math.abs(Math.sin(t*5+p.f))*.08:0,an=p.a+.10*Math.sin(t*.31+p.f);
  hum.push({k:p.k,a:p.av,b:p.g,m:Math.min(1,m+.0),p:[x,y+by,p.z],an,h:p.h*(1+.004*Math.sin(t*1.7+p.f))});o2(x,p.z);
  if(p.g==='tel'&&p.mix>.8){const Y=(p.k[0]==='F'?1.43:1.5)*p.h,q=p.k[0]==='F'?.40:.42;part(loc(x,y,p.z,an,-.05,Y,q),.036,loc(x,y,p.z,an,.05,Y,q),.036,[.04,.04,.05]);part(loc(x,y,p.z,an,-.047,Y,q-.014),.031,loc(x,y,p.z,an,.047,Y,q-.014),.031,[.24,.30,.42],1);}}
 if(!danse)for(const p of pas){p.x+=p.v*dt;if(p.x>34||p.x<-34){p.v=-p.v;p.x=Math.sign(p.x)*33.9;p.k=pk(AD);}const dz=Math.abs(p.x-cx)<2.2&&Math.abs(p.z-cz)<1?(p.z>=cz?1:-1):0;p.oz=(p.oz||0)+(dz-(p.oz||0))*Math.min(1,dt*2);hum.push({k:p.k,...marche(t,p.v,p.f),p:[p.x,y,p.z+p.oz],an:p.v>0?1.5708:-1.5708,h:p.h});o2(p.x,p.z+p.oz);}
 if(rival){hum.push({k:'Male_Adult_05',a:'mains',p:[rival.x,y,rival.z],an:.05});trepied(rival.x,y,rival.z+.42,.05);o2(rival.x,rival.z);o2(rival.x,rival.z+.42);}
 if(mentor?.va){mentor.x-=dt*1.15;mentor.z+=dt*.15;hum.push({k:'Male_Adult_03',...marche(t,1.15,0),p:[mentor.x,y,mentor.z],an:-1.5});o2(mentor.x,mentor.z);if(mentor.x<-12)mentor=null;}
 if(mentor&&!mentor.va){const A=Math.atan2(cx-mentor.x,cz-mentor.z);hum.push({k:'Male_Adult_03',q:'hi',a:'mains',p:[mentor.x,y,mentor.z],an:A+.08*Math.sin(t*.5),h:1+.004*Math.sin(t*1.4)});o2(mentor.x,mentor.z);}
 if(danse){dH={k:'Danseuse',q:'hi',a:'x',p:[0,0,0],an:0,gym:danse.gym};hum.push(dH);rejouer(t);o2(dH.p[0],danse.z);}
 if(maries){const c=maries;c.mix=Math.min(1,c.mix+dt*1.5);const m=c.mix*c.mix*(3-2*c.mix),A=Math.atan2(cx-c.x,cz-c.z),h=1+.0025*Math.sin(t*1.5),pt=k=>{const a=MAR_PTS[c.av][k],b=MAR_PTS[c.pose][k];return[0,1,2].map(i=>a[i]*(1-m)+b[i]*m);},au=(q,r=0,u=0,f=0)=>loc(c.x,y,c.z,A,q[0]+r,q[1]+u,q[2]+f);
  for(const k of['Marie','Mariee'])hum.push({k,q:'hi',a:c.av,b:c.pose,m,p:[c.x,y,c.z],an:A,h});const T=[pt('th'),pt('tf')];tetes.push(au(T[0]),au(T[1]));c.A=A;const w=pt('main');
  for(let i=0;i<19;i++){const a=i*2.4,r=.092*Math.sqrt(i/18),u=.085-.05*(i/18),q=au(w,r*Math.cos(a),u,r*Math.sin(a)+.02);part(q,.031,[q[0],q[1]+.004,q[2]],.031,i%3===0?[.62,.20,.24]:i%3===1?[.80,.74,.66]:[.74,.45,.44]);}for(let i=0;i<7;i++){const a=i*.9+.3,q=au(w,.11*Math.cos(a),.02,.11*Math.sin(a)+.02);part(au(w,0,-.01,.02),.014,q,.022,[.09,.19,.08]);}part(au(w,0,.02,.02),.018,au(w,0,-.15,.01),.012,[.10,.17,.08]);const v=au(pt('rev'));part(v,.02,[v[0],v[1]+.004,v[2]],.02,[.78,.72,.66]);o2(au([-.22,0,0])[0],c.z);o2(au([.22,0,0])[0],c.z);}
 if(couple&&couple.etat!=='demande'){const c=couple;if(c.etat==='part'){c.x+=dt*1.2*c.s;if(Math.abs(c.x-cx)>13)couple=null;}if(couple){const A=Math.atan2(cx-c.x,cz-c.z),D=DUOS[c.d];for(const q of[-1,1]){const r=q*.215,w=c.etat==='part',an=w?1.5708*c.s:A,k=D[q<0?0:1];const o=w?{k,...marche(t,1.2,q*.1)}:{k,q:'hi',a:q<0?'hugL':'hugR'};const px=c.x+r*Math.cos(w?0:A+Math.PI),pz=c.z+(w?q*.3:-r*Math.sin(A+Math.PI));hum.push({...o,p:[px,y,pz],an,h:1+.003*Math.sin(t*1.6+q)});tetes.push([px,y+(q<0?1.66:1.57),pz]);o2(px,pz);}}}
 for(let i=no*2;i<64;i++)omb[i]=999;return no;}
// La danseuse attend en place ; au signal elle fait une figure puis revient. Tout est fonction du temps, donc rejouable
const NF=9,fg=i=>DAN_META.fig[i];
function tcA(tt){const D=danse,f=D.i>=0?fg(D.i):null,r=f?tt-D.t0:-1;if(f&&r>=0&&r<=f[2])return f[1]+r;const I=fg(NF),q=f&&r>f[2]?r-f[2]:tt-(f?D.p0:D.t0);return I[1]+((q%I[2])+I[2])%I[2];}
function rejouer(tt){if(!danse||!dH)return;const tc=tcA(tt),r=Moteur.danseRacine(tc);dH.tc=tc;dH.p=[danse.x+r[0],G.sol+r[1],danse.z+r[2]];}
const enPiste=tt=>{const D=danse;return!!D&&D.i>=0&&tt>=D.t0&&tt-D.t0<=fg(D.i)[2];};
function lancer(i,tt){const D=danse;if(!D||enPiste(tt))return false;const f=D.i>=0?fg(D.i):null;D.p0=f?D.t0+f[2]:D.t0;const I=fg(NF),q=(((tt-D.p0)%I[2])+I[2])%I[2];D.i=i;D.t0=tt;return true;}
function figure(tt){if(!enPiste(tt))return null;const f=fg(danse.i),c=tt-danse.t0;const k=f[4]-f[3]<.8?.12:0;return c>=f[3]-k&&c<=f[4]+k?{n:f[0],la:1}:c<f[3]?{n:f[0],dans:f[3]-c}:null;}
function suivante(tt){if(!enPiste(tt))return null;const f=fg(danse.i),c=tt-danse.t0;return{n:f[0],la:c>=f[3]-(f[4]-f[3]<.8?.12:0)&&c<=f[4],dans:Math.max(0,f[3]-c),fini:c>f[4],mi:(f[3]+f[4])/2-c,cle:danse.t0};}
const poserMaries=(x,z)=>{maries={x,z,pose:'cote',av:'cote',mix:1};},poseMaries=p=>{if(maries&&maries.pose!==p&&maries.mix>.6){maries.av=maries.pose;maries.pose=p;maries.mix=0;}};
return{get scene(){return scene},set scene(v){scene=v},marche,init,maj,rejouer,figure,suivante,tcA,lancer,enPiste,get FIG(){return DAN_META.fig.slice(0,9).map(f=>f[0])},poserMaries,poseMaries,get maries(){return maries},set maries(v){maries=v},buf,omb,part,loc,get n(){return n},get hum(){return hum},get tetes(){return tetes},get couple(){return couple},get rival(){return rival},set rival(v){rival=v},set mentor(v){mentor=v},get mentor(){return mentor},get danse(){return danse},set danse(v){danse=v},
 demande(){couple={etat:'demande',d:duo++%2};},accepte(x,z){Object.assign(couple,{etat:'pose',x,z,s:Math.random()<.5?-1:1});},part_(){if(couple)couple.etat==='pose'?couple.etat='part':couple=null;},get public(){return P}};
})();
