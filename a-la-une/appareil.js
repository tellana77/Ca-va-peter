// L'appareil tout automatique : on vise, on appuie. Lumière, netteté et flash se règlent seuls.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lg=Math.log2,KE=13,CLE='a-la-une';
const DEF={son:1,pseudo:'',perso:0,rec:0};
export const S={...DEF,ori:'h',f:35};try{const o=JSON.parse(localStorage.getItem(CLE)||'{}');for(const k in DEF)if(k in o)S[k]=o[k];}catch(e){}
export const save=()=>{try{localStorage.setItem(CLE,JSON.stringify(Object.fromEntries(Object.keys(DEF).map(k=>[k,S[k]]))));}catch(e){}};
export const E={moy:.08,dAF:20,dS:20,fNow:35,dNow:1/20,expo:false,suj:false};
const ZMIN=24,ZMAX=135;
export let T=1/60,N=2.8,iso=1600;
export const gE=()=>KE*iso/100/(N*N);
export function mesure(){const need=.085/Math.max(E.moy,1e-4);N=E.dS>30?4:2.8;const vit=1/clamp(E.fNow*1.6,60,250),k=KE/100/(N*N);iso=clamp(need/(vit*k),100,6400);T=clamp(need/(iso*k),1/4000,1/40);}
export const devP=(x={})=>({uEv:0,uK:4200,uCon:.55,uSat:1.16,uMono:0,uHi:0,uSh:0,uFade:0,uTo:[-.004,.004,.022],uTh:[.014,.003,-.010],...x});
// le flash part seul quand le sujet est proche et dans le noir
export const flash=()=>E.suj&&E.dS<12?Math.min(260,(E.moy<.05?.5:.26)*E.dS*E.dS/gE()):0;
export const zoomer=f=>{S.f=clamp(f,ZMIN,ZMAX);};
const br=(x,s)=>Math.sin(x*1.7+s)*.5+Math.sin(x*3.9+s*2.3)*.28+Math.sin(x*8.3+s*4.1)*.13;
export const bouge=(t,v)=>{const a=.0012*(1+v*.6);return{y:a*br(t,1),p:a*br(t,5),r:a*1.5*br(t*.6,9)};};
export function cellule(b){let s=0,w=0;for(let y=0;y<32;y++)for(let x=0;x<32;x++){const L=2**(b[(y*32+x)*4]/255*24-12),c=Math.hypot(x-15.5,y-15.5),k=1+1.6*Math.exp(-c*c/60);s+=Math.min(L,.9)*k;w+=k;}return s/w;}
