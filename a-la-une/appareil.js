// Le reflex de « Ça va péter ! » : mêmes réglages, même cellule, même flash cobra
import * as Son from './sons.js';
const $=i=>document.getElementById(i),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lg=Math.log2;
export const K_={bruit:.55,clip:8,iso:25600,N:2.8,f0:14,f1:200,mou:0,tre:.45,fl:260,nom:'Plein format pro'};
const V=[30,25,20,15,13,10,8,6,5,4,3.2,2.5,2,1.6,1.3,1,.8,.6,.5,.4,.3,1/4,1/5,1/6,1/8,1/10,1/13,1/15,1/20,1/25,1/30,1/40,1/50,1/60,1/80,1/100,1/125,1/160,1/200,1/250,1/320,1/400,1/500,1/640,1/800,1/1000,1/1250,1/1600,1/2000,1/2500,1/3200,1/4000];
const N=[2.8,3.2,3.5,4,4.5,5,5.6,6.3,7.1,8,9,10,11,13,14,16,18,20,22],ISO=[0,100,125,160,200,250,320,400,500,640,800,1000,1250,1600,2000,2500,3200,4000,5000,6400,8000,10000,12800,16000,20000,25600];
const D=[0,1,1.5,2,3,4,5,7,10,15,20,30,50,100,200,1e6],F=[14,16,18,20,24,28,30,35,40,45,50,60,70,85,100,120,135,150,170,200],K=[0,2500,2800,3200,3500,3800,4000,4300,4600,5000,5500,6000,6500,7500,9000],NIV=Array.from({length:33},(_,i)=>(i-16)/4),MODES=['P','M','Av','Tv','B'];
export const fr=x=>String(Math.round(x*10)/10).replace('.',','),fT=t=>t>=.3?fr(t)+' s':'1/'+Math.round(1/t),fD=d=>!d?'Auto':d>9e5?'∞':fr(d)+' m';
const PUI=Array.from({length:19},(_,i)=>2**((i-18)/3)),FEC=Array.from({length:19},(_,i)=>Math.round((i-9)/3*100)/100),GN={24:25,28:27,35:31,50:34,70:37,80:40,105:43},FZ=Object.keys(GN).map(Number);
const fPui=x=>{const k=Math.round(-lg(x)*3),e=Math.ceil(k/3),r=e*3-k;return'1/'+2**e+(r?' +0,'+(r===1?3:7):'');},fFec=x=>{const k=Math.round(x*3),a=Math.abs(k),e=a/3|0,r=a%3;return(k>0?'+':k<0?'−':'')+(e||!r?e:'')+(r?(e?' ':'')+(r===1?'1/3':'2/3'):'');};
const PAR={mode:{n:'Mode',v:MODES,f:x=>x},T:{n:'Vitesse',v:V,f:fT},N:{n:'Ouverture',v:N,f:x=>'f/'+fr(x)},iso:{n:'ISO',v:ISO,f:x=>x?String(x):'Auto'},D:{n:'Mise au point',v:D,f:fD},f:{n:'Focale',v:F,f:x=>Math.round(x)+' mm'},K:{n:'Blancs',v:K,f:x=>x?x+' K':'Auto'},pui:{get n(){return S.fm==='m'?'Puiss. flash':'Corr. flash'},get v(){return S.fm==='m'?PUI:FEC},f:x=>S.fm==='m'?fPui(x):fFec(x)},niv:{n:'Niveau',v:NIV,f:x=>(x>0?'+':'')+String(x).replace('.',',')+'°'}};
const MENU=[['pied','Support',{t:'Trépied (tu ne marches plus en visant)',m:'Main levée'}],['stab','Stabilisateur',{1:'Activé',0:'Coupé'}],['decl','Déclenchement',{doigt:'Au doigt',retard:'Retardateur 2 s'}],['raf','Entraînement',{1:'Vue par vue',5:'Rafale'}],['mes','Mesure de lumière',{eval:'Évaluative',spot:'Spot'}],['ec','Correction d’exposition',{'-2':'−2','-1':'−1',0:'0',1:'+1',2:'+2'}],['nd','Filtre gris',{1:'Aucun',8:'ND8',64:'ND64'}],['fmt','Format',{raw:'RAW',jpg:'JPEG'}],['sty','Style d’image',{std:'Standard',pay:'Paysage',neu:'Neutre',por:'Portrait',mono:'Monochrome'}],['nr','Réduction du bruit ISO',{0:'Coupée',.5:'Normale',1:'Forte'}],['nrl','Réduction du bruit en pose longue',{0:'Coupée',1:'Activée'}],['flash','Flash',{0:'Coupé',1:'Activé'}],['vis','Visée',{oeil:'Optique',simu:'Simulation d’exposition'}],['pdt','Pendant la pose',{vue:'L’image se construit',noir:'Viseur noir'}],['peak','Focus peaking',{0:'Coupé',1:'Activé'}],['sur','Surimpression',{1:'Coupée',2:'2 poses',3:'3 poses',4:'4 poses'}],['gri','Grille des tiers',{1:'Affichée',0:'Masquée'}],['his','Histogramme',{1:'Affiché',0:'Masqué'}]];
const DEF={mode:'P',T:1/60,N:2.8,iso:0,D:0,f:35,K:0,niv:0,pied:'m',stab:1,decl:'doigt',raf:1,mes:'eval',ec:0,nd:1,fmt:'raw',sty:'std',nr:.5,nrl:0,flash:0,fm:'ettl',pui:1/16,fec:0,fzo:0,rid:1,hss:0,vis:'simu',pdt:'vue',peak:0,sur:1,gri:1,his:1,ori:innerWidth<700?'v':'h',son:1,pseudo:'',perso:0,rec:0,vu:0};
export let S={...DEF};try{S={...DEF,...JSON.parse(localStorage.getItem('a-la-une')||'{}')};}catch(e){}
export const save=()=>{try{localStorage.setItem('a-la-une',JSON.stringify(S));}catch(e){}};
// état partagé avec le jeu
export const E={moy:.08,dAF:20,dS:20,fNow:S.f,dNow:1/20,expo:false,cran:()=>{},dire:()=>{},effets:()=>{}};
let auto={T:1/60,N:2.8,iso:3200};const KE=13;
const pct=(a,v)=>a.reduce((b,x,i)=>Math.abs(lg(Math.abs(x)||1e-9)-lg(v))<Math.abs(lg(Math.abs(a[b])||1e-9)-lg(v))?i:b,0);
const Tsync=T=>+S.flash&&!S.hss&&T<1/200?1/200:T;
export const Teff=()=>Tsync(S.mode==='Av'||S.mode==='P'?auto.T:S.T),Neff=()=>S.mode==='Tv'||S.mode==='P'?auto.N:S.N,Ieff=()=>S.iso||auto.iso,gE=(n=Neff(),i=Ieff())=>KE*i/100/(n*n)/S.nd;
const STY={std:[.42,1.12,0],pay:[.6,1.32,0],neu:[.12,.98,0],por:[.3,1.05,0],mono:[.55,1,1]};
export const devP=(x={})=>{const s=STY[S.sty];return{uEv:0,uK:S.K||4150,uCon:s[0],uSat:s[1],uMono:s[2],uHi:0,uSh:0,uFade:0,uTo:[-.004,.004,.024],uTh:[.016,.003,-.012],...x};};
export const fzoom=()=>S.fzo||FZ.filter(z=>z<=Math.max(24,E.fNow)+.5).pop();
const Imax=()=>{let I=120*(GN[fzoom()]/25)**2;const T=Teff();if(S.hss&&T<1/200)I*=.5*Math.min(1,T*200);return I;};
export const Jf=()=>{if(!+S.flash)return 0;const I=Imax();if(S.fm==='m')return I*S.pui;const d=clamp(E.dS,1.2,40);return Math.min(I,.55*2**S.fec*d*d/gE());};
export const coneF=()=>{const a=Math.atan(21.6/fzoom());return Math.cos(Math.min(1.45,a*1.3));};
export const vig=()=>clamp((5.6-Neff())/4,0,.7);
export function cellule(){const need=.085*2**(+S.ec)/Math.max(E.moy,1e-4);let n=S.N,T=S.T,i=S.iso||100;const base=1/Math.max(60,Math.min(250,E.fNow));
 if(S.mode==='Av'){if(!S.iso)i=clamp(need/(base*KE/100/(n*n)/S.nd),100,12800);T=V[pct(V,clamp(need/gE(n,i),1/4000,30))];}
 else if(S.mode==='Tv'){if(!S.iso)i=clamp(need/(T*KE/100/8/S.nd),100,12800);n=Math.sqrt(KE*i/100/S.nd*T/need);n=N[pct(N,clamp(n,2.8,22))];}
 else if(S.mode==='P'){n=2.8;if(!S.iso)i=clamp(need/(base*KE/100/(n*n)/S.nd),100,12800);T=V[pct(V,clamp(need/gE(n,i),1/4000,30))];}
 else if(!S.iso)i=clamp(need/(T*gE(n,100))*100,100,25600);
 if(!S.iso)i=ISO.slice(1)[pct(ISO.slice(1),i)];auto={T,N:n,iso:i};return S.mode==='B'?null:lg(T*gE(n,i)*E.moy/.085);}
export const coc=(d,w)=>{const f=E.fNow/1000;return Math.abs(f*f/Neff()*(1/d-E.dNow))*w/.036;};
// ---- molette et tuiles
let sel='T',tactile=false;const dial=$('dial'),tu={};
$('tuiles').innerHTML=Object.entries(PAR).map(([k,p])=>`<button data-k="${k}"><small>${p.n}</small><span></span></button>`).join('');
for(const b of $('tuiles').children){tu[b.dataset.k]=b;b.onclick=()=>{sel=b.dataset.k;molette();majTuiles();};}
const val=k=>k==='pui'?(S.fm==='m'?S.pui:S.fec):S[k],bloque=k=>k==='T'&&(S.mode==='Av'||S.mode==='P'||S.mode==='B')||k==='N'&&(S.mode==='Tv'||S.mode==='P');
export function majTuiles(){for(const k in PAR){let x=PAR[k].f(val(k));if(k==='T')x=S.mode==='B'?'Pose B':fT(Teff());if(k==='N')x='f/'+fr(Neff());if(k==='iso')x=S.iso?String(S.iso):'A '+auto.iso;if(k==='f')x=Math.round(S.f)+' mm';if(k==='D')x=S.D?fD(S.D):'A '+(E.dAF>400?'∞':fr(E.dAF)+' m');const b=tu[k];if(b.lastChild.textContent!==x)b.lastChild.textContent=x;if(k==='pui')b.firstChild.textContent=PAR.pui.n;b.className=k===sel?'on':'';b.style.opacity=bloque(k)?.5:1;}
 $('cMode').textContent=S.pied==='m'?'Main levée':'Trépied';$('info').textContent=Math.round(E.fNow)+' mm · '+fT(Teff())+' · f/'+fr(Neff())+' · ISO '+Ieff();const q=$('bFlp');q.innerHTML='Flash<small>'+(+S.flash?flMot():'coupé')+'</small>';q.classList.toggle('on',!!+S.flash);if(!$('flP').hidden)flMaj();}
const pct2=(a,v)=>{const i=a.indexOf(v);return i>=0?i:pct(a,v);},idx=()=>Math.max(0,pct2(PAR[sel].v,val(sel)));
export function molette(){tactile=false;dial.innerHTML=PAR[sel].v.map(v=>`<span>${sel==='T'?fT(v):PAR[sel].f(v)}</span>`).join('');const i=idx();dial.scrollLeft=i*66;marque(i);}
function marque(i){for(const x of dial.querySelectorAll('.on'))x.className='';dial.children[i]&&(dial.children[i].className='on');}
export function regler(k,v){if(k==='pui'&&S.fm!=='m')k='fec';if(k==='T'&&+S.flash&&!S.hss&&v<1/200)E.dire('Avec le flash, 1/200 s au plus court. Active la haute vitesse pour aller plus loin.',3);if(E.expo&&!['f','D'].includes(k)){E.dire('Verrouillé pendant la pose');return;}if(S[k]===v)return;S[k]=v;Son.cran();cellule();majTuiles();save();}
for(const e of['pointerdown','touchstart','wheel'])dial.addEventListener(e,()=>{tactile=true;},{passive:true});
dial.addEventListener('scroll',()=>{if(!tactile)return;const v=PAR[sel].v,i=clamp(Math.round(dial.scrollLeft/66),0,v.length-1);if(bloque(sel)){E.dire('En mode '+S.mode+', l’appareil règle ça tout seul');return;}regler(sel,v[i]);marque(i);},{passive:true});
dial.onclick=e=>{const i=[...dial.children].indexOf(e.target.closest('span'));if(i>=0&&!bloque(sel)){regler(sel,PAR[sel].v[i]);marque(i);dial.scrollTo({left:i*66,behavior:'smooth'});}};
export function cran(d,k=sel){if(k!==sel){sel=k;molette();}if(bloque(k))return E.dire('En mode '+S.mode+', l’appareil règle ça tout seul');const v=PAR[k].v,i=clamp(idx()+d,0,v.length-1);tactile=false;regler(k,v[i]);dial.scrollLeft=i*66;marque(i);}
export function choisir(d){const a=Object.keys(PAR);sel=a[(a.indexOf(sel)+d+a.length)%a.length];molette();majTuiles();}
export function zoomer(k){S.f=clamp(S.f*k,K_.f0,K_.f1);if(sel==='f')molette();majTuiles();}
$('moins').onclick=()=>cran(-1);$('plus').onclick=()=>cran(1);
for(const[i,d]of[['zM',-1],['zP',1]]){let c=0;const b=$(i);b.addEventListener('pointerdown',e=>{e.preventDefault();zoomer(d>0?1.05:1/1.05);c=setInterval(()=>zoomer(d>0?1.04:1/1.04),50);});for(const k of['pointerup','pointerleave','pointercancel'])b.addEventListener(k,()=>{clearInterval(c);save();});}
export function menu(){$('lmenu').innerHTML=MENU.map(([k,n,o])=>`<div class="seg"><p>${n}</p><div>${Object.entries(o).sort((a,b)=>k==='ec'?a[0]-b[0]:0).map(([v,l])=>`<button data-k="${k}" data-v="${v}" class="${String(S[k])===v?'on':''}">${l}</button>`).join('')}</div></div>`).join('')+'<div class="seg"><p>Tout remettre en automatique</p><div><button id="bBase" class="fort">Appliquer</button></div></div>';}
$('lmenu').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='bBase'){for(const k of['mode','T','N','iso','D','K','niv','nd','pied','stab','decl','fmt','sty','nr','ec','mes','sur','vis'])S[k]=DEF[k];molette();}else{const v=b.dataset.v;S[b.dataset.k]=isNaN(v)?v:+v;}menu();E.effets();cellule();save();majTuiles();};
// ---- flash cobra
const flMot=()=>S.fm==='m'?'M '+fPui(S.pui):'E-TTL'+(S.fec?' '+fFec(S.fec):'');
export function flOuvre(v){const p=$('flP');p.hidden=v===undefined?!p.hidden:!v;if(!p.hidden&&!+S.flash)S.flash=1;majTuiles();save();}
function flMaj(){const on=!!+S.flash,M=S.fm==='m',d=E.dS,J=Jf(),g=gE(),cib=.5,por=Math.sqrt(Math.max(1e-6,(M?J:Imax())*g/cib)),ev=on?lg(Math.max(1e-5,J*g/(d*d)/cib)):-9;
 $('flOn').textContent=on?'Allumé':'Éteint';$('flOn').classList.toggle('on',on);$('flL').classList.toggle('off',!on);$('flMo').textContent=M?'M':'E-TTL';$('flV').textContent=M?fPui(S.pui):fFec(S.fec)+' IL';$('flZ').textContent='Zoom '+fzoom()+' mm'+(S.fzo?'':' · auto');$('flR').textContent=+S.rid===2?'2e rideau':'1er rideau';$('flH').hidden=!S.hss;
 $('flE').textContent='f/'+fr(Neff())+' · ISO '+Ieff()+' · '+fT(Teff());const X=q=>clamp(Math.log(q)/Math.log(40),0,1)*100;$('flB').style.setProperty('--a',(M?X(por/1.25):0)+'%');$('flB').style.setProperty('--b',X(M?por*1.25:por)+'%');$('flS').style.left=X(d)+'%';$('flS').textContent=fr(d)+' m';
 const z=!S.fzo||S.fzo<=E.fNow+1?'':'Zoom trop serré : les bords seront sombres. ';$('flT').textContent=!on?'Flash éteint':z+(!M&&J>=Imax()*.999&&ev<-.2?'Trop loin pour le flash : ouvre, monte les ISO ou rapproche-toi.':ev<-.6?'Sujet sous-exposé de '+fr(-ev)+' IL':ev>.6?'Sujet surexposé de '+fr(ev)+' IL':'Sujet bien exposé');$('flT').className=on&&!z&&Math.abs(ev)<=.6?'bon':'';
 $('kMo').textContent=M?'Passer en E-TTL':'Passer en manuel';$('kHs').classList.toggle('on',!!S.hss);$('kRi').classList.toggle('on',+S.rid===2);$('flN').textContent=M?'Puissance':'Correction';}
const flFait=()=>{Son.cran();if(sel==='pui')molette();majTuiles();save();};
$('bFlp').onclick=()=>flOuvre();$('flX').onclick=()=>{$('flP').hidden=true;};$('flOn').onclick=()=>{S.flash=+!+S.flash;flFait();};$('kMo').onclick=()=>{S.fm=S.fm==='m'?'ettl':'m';S.flash=1;flFait();};$('kZo').onclick=()=>{const L=[0,...FZ];S.fzo=L[(L.indexOf(S.fzo)+1)%L.length];flFait();};$('kRi').onclick=()=>{S.rid=+S.rid===2?1:2;flFait();};$('kHs').onclick=()=>{S.hss=+!S.hss;flFait();};
for(const[i,d]of[['flm',-1],['flp',1]]){let c=0,r=0;const go=()=>{const M=S.fm==='m',L=M?PUI:FEC,k=clamp(pct2(L,M?S.pui:S.fec)+d,0,18);if(M)S.pui=L[k];else S.fec=L[k];S.flash=1;flFait();};const fin=()=>{clearTimeout(r);clearInterval(c);};$(i).addEventListener('pointerdown',e=>{e.preventDefault();fin();go();r=setTimeout(()=>{c=setInterval(go,110);},380);});for(const k of['pointerup','pointerleave','pointercancel'])$(i).addEventListener(k,fin);}
// ---- tremblement de la main, comme avant
const br=(x,s)=>Math.sin(x*1.7+s)*.5+Math.sin(x*3.9+s*2.3)*.28+Math.sin(x*8.3+s*4.1)*.13+Math.sin(x*21+s*1.3)*.035;
export const bouge=(t,v)=>{const m=S.pied==='m',a=m?(S.stab?.0016:.0105)*(1+v*.8):(S.stab?.00012:0);return{y:a*br(t,1),p:a*br(t,5),r:S.niv*Math.PI/180+(m?a*2*br(t*.6,9):0)};};
export function histo(b,e,mes){let s=0,w=0;const h=new Float32Array(48);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const L=2**(b[(y*32+x)*4]/255*24-12),c=Math.hypot(x-15.5,y-15.5),k=S.mes==='spot'&&mes?(c<2.6?1:0):1+1.6*Math.exp(-c*c/60);s+=Math.min(L,.9)*k;w+=k;h[Math.min(47,Math.pow(1-Math.exp(-1.7*L*e),.4545)*48|0)]++;}
 if(mes&&+S.his){const c=$('hist').getContext('2d');c.clearRect(0,0,192,88);const m=Math.sqrt(Math.max(...h));c.fillStyle='#fff';for(let i=0;i<48;i++){const y=Math.sqrt(h[i])/m*80;c.fillRect(i*4,88-y,3,y);}}return s/w;}
