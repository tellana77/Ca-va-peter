// Nova City : la ville fictive. Tout est calculé à partir d'une graine fixe, donc identique chez tous les joueurs.
import * as T from './three.min.js';

// ---------- Plan de la ville ----------
export const PX=108,PZ=72,NX=6,NZ=9,X0=-324,Z0=-324,RA=9,RS=6,TA=5,TS=4; // pas des rues, demi-largeur chaussée, trottoirs
export const LIM=338,LS=720;                                         // demi-côté accessible, côté de la carte de lumière
export const HELI=[54,0];
export const axeX=i=>X0+PX*i,axeZ=j=>Z0+PZ*j;
let graine=7;
export const alea=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
const R=alea(graine),rr=(a,b)=>a+R()*(b-a),pk=a=>a[R()*a.length|0];
export const murs=[];            // {x0,x1,z0,z1,h,y} pour les collisions et la visée
export const obst=[];            // {x,z,r,h} voitures, poteaux
export const toits=[];           // perchoirs
export const bouches=[];export const lampes=[];         // plaques d'égout
const lum=[];                    // sources pour la carte de lumière
const pts=[];                    // points lumineux visibles {x,y,z,c,r,t}

// ---------- Éclairage commun à tous les objets ----------
export const U={uMir:{value:1},uTps:{value:0},uOeil:{value:new T.Vector3()},uLM:{value:null},uFlP:{value:[0,1,2,3].map(()=>new T.Vector4())},uFlD:{value:[0,1,2,3].map(()=>new T.Vector4())},uPro:{value:new T.Vector4(0,0,0,0)},uProC:{value:new T.Vector3()},uBr:{value:.0027},uEnv:{value:null},uEnvOn:{value:0},uRes:{value:new T.Vector2(1,1)},uPasse:{value:0},uO0:{value:null},uO1:{value:null},uOM:{value:[new T.Matrix4(),new T.Matrix4()]},uOL:{value:[new T.Vector4(),new T.Vector4()]},uOP:{value:1/1024}};
export const COM=`precision highp float;precision highp sampler2D;
uniform float uMir,uTps,uBr,uEnvOn;uniform vec3 uOeil;uniform sampler2D uLM;uniform vec4 uFlP[4],uFlD[4],uPro;uniform vec3 uProC;uniform samplerCube uEnv;uniform vec2 uRes;uniform float uPasse,uOP;uniform highp sampler2D uO0,uO1;uniform mat4 uOM[2];uniform vec4 uOL[2];
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
vec4 lm(vec2 p){return textureLod(uLM,p/${LS}.+.5,0.);}
vec3 gyro(float a){float s=fract(uTps*1.7);float r=exp(-pow(abs(s-.15)*12.,2.))+exp(-pow(abs(s-.3)*12.,2.)),b=exp(-pow(abs(s-.65)*12.,2.))+exp(-pow(abs(s-.8)*12.,2.));return a*(r*vec3(1.6,.05,.03)+b*vec3(.05,.15,2.));}
vec3 flashs(vec3 P,vec3 N,float w){vec3 s=vec3(0.);for(int i=0;i<4;i++){if(uFlP[i].w<=0.)continue;vec3 l=uFlP[i].xyz-P;float d2=dot(l,l)+.05;vec3 L=l*inversesqrt(d2);float c=uFlD[i].w<.01?1.:smoothstep(uFlD[i].w*.86,uFlD[i].w,dot(-L,uFlD[i].xyz));s+=vec3(1.,.97,.92)*uFlP[i].w*c*max((dot(N,L)+w)/(1.+w),0.)/d2;}return s;}
// ombres portées des deux lampadaires les plus proches
float ombre(highp sampler2D t,mat4 M,vec3 P){vec4 h=M*vec4(P,1.);if(h.w<=0.)return 1.;vec3 c=h.xyz/h.w*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;float a=6.283*fract(52.9829189*fract(dot(FC.xy,vec2(.06711056,.00583715)))),s=0.;float r=uOP*(1.2+h.w*.16);for(int i=0;i<9;i++){float k=float(i),q=a+k*2.39996;vec2 o=vec2(cos(q),sin(q))*sqrt((k+.5)/9.)*r*1.4;s+=step(c.z-.00022,textureLod(t,c.xy+o,0.).r);}return s/9.;}
vec3 portees(vec3 P,vec3 N){vec3 m=vec3(0.);if(P.y>9.)return m;for(int i=0;i<2;i++){float w=uOL[i].w;if(w<=.01)continue;vec2 d=P.xz-uOL[i].xy;float d2=dot(d,d),E=pow(1.+d2/64.,-1.5)*max(0.,1.-d2/1936.)*1.7;if(E<.01)continue;vec3 Q=P+N*.05;float v=i==0?ombre(uO0,uOM[0],Q):ombre(uO1,uOM[1],Q);m+=vec3(1.,.70,.40)*E*(1.-v)*w;}return m;}
vec3 eclaire(vec3 P,vec3 N,float w){vec2 q=P.xz+N.xz*1.5;float e=2.4;vec4 c=lm(q);const vec3 k=vec3(.3,.59,.11);
 float s=dot(c.rgb,k)+2e-3,gx=dot(lm(q+vec2(e,0.)).rgb-lm(q-vec2(e,0.)).rgb,k),gz=dot(lm(q+vec2(0.,e)).rgb-lm(q-vec2(0.,e)).rgb,k);
 c.rgb=max(c.rgb-portees(P,N)*.95,c.rgb*.10);float hb=smoothstep(5.,13.,P.y);vec3 L=normalize(vec3(gx/s*1.5,mix(.95,-.55,hb),gz/s*1.5));float nl=max((dot(N,L)+w)/(1.+w),0.);
 float ht=exp(-max(P.y-5.,0.)*.060);vec3 a=vec3(.017,.019,.032)*(.7+.3*N.y)+vec3(.020,.012,.007)*(.6-.4*N.y)*exp(-P.y*.012);
 vec3 r=a+(c.rgb*1.3*(nl*.86+.14)+gyro(c.a)*(nl*.7+.3))*ht+flashs(P,N,w);
 if(uPro.w>0.){float d=length(P.xz-uPro.xz);r+=uProC*smoothstep(uPro.w,uPro.w*.45,d)*(max(N.y,0.)*.8+.2);}return r;}
vec3 brume(vec3 c,vec3 P){vec3 v=P-uOeil;float d=length(v),m=(P.y+uOeil.y)*.5;float f=1.-exp(-d*uBr*exp(-max(m,0.)/85.));vec3 g=vec3(.0135,.0105,.0135)+lm(mix(uOeil.xz,P.xz,.65)).rgb*.045*exp(-max(m-8.,0.)*.03);c=mix(c,g,clamp(f,0.,1.));return any(isnan(c))||any(isinf(c))?g:clamp(c,0.,400.);}
vec3 refl(vec3 V,vec3 N,float l){vec3 r=reflect(-V,N);return uEnvOn>.5?textureLod(uEnv,r,l).rgb:vec3(.03,.028,.035);}
`;
export const mats=[];
export function mat(vs,fs,o={}){const{u,...x}=o;const m=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{...U,...u},vertexShader:'#define FC vec4(0.)\n'+COM+vs,fragmentShader:'#define FC gl_FragCoord\n'+COM+'out vec4 o;\n'+fs.replace('void main(){','void main(){if(uPasse>.5){o=vec4(1.);return;}'),...x});mats.push(m);return m;}
const PR='gl_Position=projectionMatrix*viewMatrix*W;vP=vec3(W.x,W.y*uMir,W.z);';

// ---------- Petits volumes ----------
export class Vol{
 constructor(){this.p=[];this.n=[];this.c=[];}
 geo(g,m,c,k=0){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,v=new T.Vector3(),q=new T.Matrix4().copy(m).invert().transpose();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i);const e=q.elements,x=v.x,y=v.y,z=v.z;v.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c[0],c[1],c[2],k);}return this;}
 m(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));}
 box(x,y,z,w,h,d,c,k=0,ry=0,rx=0,rz=0){return this.geo(new T.BoxGeometry(1,1,1),this.m(x,y+h/2,z,w,h,d,rx,ry,rz),c,k);}
 cyl(x,y,z,r0,r1,h,c,k=0,n=10,rx=0,rz=0){return this.geo(new T.CylinderGeometry(r1,r0,h,n),this.m(x,y+h/2,z,1,1,1,rx,0,rz),c,k);}
 bou(x,y,z,r,c,k=0,sy=1,sz=1,n=12){return this.geo(new T.SphereGeometry(1,n,n*.7|0),this.m(x,y,z,r,r*sy,r*sz),c,k);}
 // carrosserie par sections : [z, demi-largeur, bas, haut, arrondi]
 loft(S,c,fk){const N=20,pt=(s,j)=>{const a=j/N*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),e=s[4]||.45;return[Math.sign(ca)*Math.pow(Math.abs(ca),e)*s[1]*(sa>0&&s[5]?1-(1-s[5])*Math.pow(sa,.7):1),s[2]+(s[3]-s[2])*(.5+.5*Math.sign(sa)*Math.pow(Math.abs(sa),e)),s[0]];};
  const nor=(i,j)=>{const a=pt(S[Math.max(0,i-1)],j),b=pt(S[Math.min(S.length-1,i+1)],j),c1=pt(S[i],j-1),d=pt(S[i],j+1),u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c1[0],d[1]-c1[1],d[2]-c1[2]];const n=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l);};
  for(let i=0;i<S.length-1;i++)for(let j=0;j<N;j++){const q=[[i,j],[i,j+1],[i+1,j],[i,j+1],[i+1,j+1],[i+1,j]];for(const[a,b]of q){const p=pt(S[a],b),n=nor(a,b);this.p.push(...p);this.n.push(...n);const f=fk?fk((S[i][0]+S[i+1][0])/2,pt([0,S[i][1],(S[i][2]+S[i+1][2])/2,(S[i][3]+S[i+1][3])/2,S[i][4]],j+.5),i,j):null;const k=f||[...c,1];this.c.push(...k);}}return this;}
 fin(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(this.n),3));g.setAttribute('aC',new T.BufferAttribute(new Float32Array(this.c),4));return g;}
}
export const instancier=(g,n,attrs)=>{const q=new T.InstancedBufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.index=g.index;for(const k in attrs)q.setAttribute(k,new T.InstancedBufferAttribute(attrs[k],attrs[k].length/n));q.instanceCount=n;return q;};

// ---------- Matière des objets (aC.a : 0 mat, 1 peinture teintée, 2 vitre/chrome, 3 lumineux, 4 feuillage, 5 phares, 6 gyrophare) ----------
export const OBJ_V=`in vec4 aC;in vec4 iA;in vec4 iB;in vec2 iC;out vec3 vP,vN;out vec4 vC;flat out vec3 vT;flat out vec2 vI;out vec3 vL;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=position*iB.w;vL=position;vec3 n=normal;p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)+iA.xyz;vN=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);if(aC.a>3.5&&aC.a<4.5)p+=vec3(sin(uTps*1.3+iA.x+position.y*2.),0.,cos(uTps*1.1+iA.z+position.x*2.))*.035;
vec4 W=modelMatrix*vec4(p,1.);vC=aC;vT=iB.rgb;vI=iC;${PR}}`;
export const OBJ_F=`in vec3 vP,vN,vL;in vec4 vC;flat in vec3 vT;flat in vec2 vI;
void main(){vec3 N=normalize(vN),V=normalize(uOeil-vP);vec3 al=vC.rgb;float k=vC.a;vec3 c;
if(k>2.5&&k<3.5){c=al*(1.+.0*vI.x);}
else if(k>4.5&&k<5.5){c=vI.x>.5?al*mix(.35,1.,max(dot(N,V),0.)):al*.012+refl(V,N,1.)*.5+flashs(vP,N,.3)*al*.03;}
else if(k>5.5&&k<6.5){c=gyro(6.*vI.y)+al*.01;if(vL.x>0.)c=c.bgr;}
else{if(k>.5&&k<1.5)al*=vT;float w=k>3.5?.6:.15;if(k>3.5){float tr=n3(vL*7.5)*.6+n3(vL*17.)*.4;if(tr<.44)discard;al*=.35+1.5*(tr-.3)+.5*n3(vP*3.1);}float gr=n2(vP.xz*3.+vP.y*2.);al*=.82+.3*gr;c=al*eclaire(vP,N,w);
 if(k>.5&&k<2.5){float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);if(k>1.5)F=.10+.9*pow(1.-max(dot(N,V),0.),4.);vec3 r=refl(V,N,k>1.5?.5:2.6);c=c*(1.-F)+r*F*(k>1.5?1.1:.75);vec3 H=V;c+=flashs(vP,N,0.)*pow(max(dot(N,V),0.),60.)*.9;}}
o=vec4(brume(c,vP),1.);}`;

// ---------- Génération ----------
export function construire(scene,Q){
const grp=scene,horsO=[];const B=[];                                         // boîtes de façade
const tr=[],ins={};const pose=(k,x,y,z,a=0,s=1,t=[1,1,1],e=0,f=0)=>{(ins[k]??=[]).push([x,y,z,a,t[0],t[1],t[2],s,e,f]);};
const cente=(x,z)=>Math.exp(-((x-10)**2+(z+50)**2)/(2*165*165));
const SG=[];                                                        // enseignes
const SC=[[1,.18,.10],[.15,.75,1],[1,.35,.75],[1,.78,.25],[.35,1,.5],[.75,.4,1],[1,.5,.15],[.9,.95,1]];
const ens=(x,y,z,a,w,h,cell,I,c,dbl)=>{SG.push({x,y,z,a,w,h,cell,I,dbl});const s=Math.sin(a),k=Math.cos(a);lum.push({x:x+s*1.6,z:z+k*1.6,c,i:I*Math.min(3.2,.10*w*h+.12),r:3+Math.sqrt(w*h)*.9});};
function bat(x0,x1,z0,z1,h,y,st,sd,acc){B.push([(x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,sd,st]);murs.push({x0,x1,z0,z1,h:y+h,y});}
const toit=(x0,x1,z0,z1,y)=>{toits.push({x0,x1,z0,z1,y});const w=x1-x0,d=z1-z0;if(R()<.5&&y<70)pose('citerne',rr(x0+3,x1-3),y,rr(z0+3,z1-3),rr(0,6),rr(.85,1.15));if(R()<.8)pose('clim',rr(x0+2.5,x1-2.5),y,rr(z0+2.5,z1-2.5),pk([0,1.57]),rr(.8,1.4));if(y>75){pts.push({x:(x0+x1)/2,y:y+(w>0?1.2:0),z:(z0+z1)/2,c:[9,.3,.15],r:.28,t:1});}};
function tour(x0,x1,z0,z1,h,sd){const st=pk([1,1,2,2,2,3]),w=x1-x0,d=z1-z0;if(h<46){bat(x0,x1,z0,z1,h,0,st===2?3:st,sd);toit(x0,x1,z0,z1,h);return;}
 const hp=rr(16,26);bat(x0,x1,z0,z1,hp,0,st,sd);let y=hp,k=st===2?rr(.03,.10):rr(.10,.16);let a=[x0+w*k,x1-w*k,z0+d*k,z1-d*k];const n=st===2?1:h>100?3:2;for(let i=0;i<n;i++){const hh=(h-hp)*(n===1?1:[.55,.28,.17][i]);bat(a[0],a[1],a[2],a[3],hh,y,st,sd);y+=hh;if(i<n-1){const q=rr(.09,.14)*Math.min(a[1]-a[0],a[3]-a[2]);a=[a[0]+q,a[1]-q,a[2]+q,a[3]-q];}}toit(...a,y);if(st===1&&h>95)pose('fleche',(a[0]+a[1])/2,y,(a[2]+a[3])/2,0,rr(.9,1.5));}
function brique(x0,x1,z0,z1,h,sd,face){bat(x0,x1,z0,z1,h,0,0,sd);B.push([(x0+x1)/2,h-.1,(z0+z1)/2,x1-x0+.7,1,z1-z0+.7,sd,4]);toit(x0,x1,z0,z1,h+.9);if(face&&R()<.75){const et=Math.floor((h-5)/3.3);const w=x1-x0;const n=w>17?2:1;for(let q=0;q<n;q++)for(let e=0;e<et;e++)pose('escalier',x0+w*(q+.5)/n,4.9+e*3.3,face>0?z1:z0,face>0?0:Math.PI,1,[.05,.045,.045]);}}
for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){
 const x0=axeX(i)+RA+TA,x1=axeX(i+1)-RA-TA,z0=axeZ(j)+RS+TS,z1=axeZ(j+1)-RS-TS,cx=(x0+x1)/2,cz=(z0+z1)/2;tr.push([cx,cz,x1-x0+TA*2,z1-z0+TS*2]);
 if(i===2&&j===4){for(let k=0;k<46;k++){const x=rr(x0+2,x1-2),z=rr(z0+2,z1-2);if(Math.abs(z-cz)<3.2||Math.abs(x-cx)<3.2)continue;pose('arbre',x,.15,z,rr(0,6),rr(.85,1.5),[1,1,1]);obst.push({x,z,r:.35,h:3});}for(let k=0;k<8;k++){const x=x0+6+k*9.7;for(const s of[-1,1]){pose('banc',x,.15,cz+s*2.7,s>0?Math.PI:0);pose('globe',x+4.4,.15,cz+s*2.9);pts.push({x:x+4.4,y:3.35,z:cz+s*2.9,c:[9,6.6,3.8],r:.2});lum.push({x:x+4.4,z:cz+s*2.9,c:[1,.74,.44],i:.62,r:5});}}continue;}
 if(i===3&&j===4){for(let k=0;k<22;k++){const a=k/22*6.283,x=cx+Math.cos(a)*35,z=cz+Math.sin(a)*23;if(k%11===0||Math.abs(Math.sin(a))>.97)continue;pose('arbre',x,.15,z,rr(0,6),rr(.9,1.2));obst.push({x,z,r:.35,h:3});lum.push({x,z,c:[1,.7,.35],i:.3,r:4});}for(let k=0;k<12;k++){const a=k/12*6.283+.13;pts.push({x:cx+Math.cos(a)*11,y:.35,z:cz+Math.sin(a)*11,c:k%2?[.5,7,2]:[9,6,1.5],r:.14});lum.push({x:cx+Math.cos(a)*11,z:cz+Math.sin(a)*11,c:k%2?[.2,1,.4]:[1,.7,.25],i:.35,r:3.4});}continue;}
 const c=cente(cx,cz),sd=()=>R()*997|0;let L=[];
 if(c>.34||R()<.25){const n=R()<.55?2:3;let x=x0;for(let k=0;k<n;k++){const w=(x1-x0)/n,gap=R()<.5?3.4:.2;const bx=x+w-(k<n-1?gap:0);const h=Math.max(24,(34+150*c*Math.pow(R(),.65)+(i===2&&j===3&&k===1?60:0)));tour(x,bx,z0,z1,h,sd());L.push([x,bx,1],[x,bx,-1]);x+=w;}}
 else for(const s of[-1,1]){let x=x0;const a=s<0?z0:cz+2.1,b=s<0?cz-2.1:z1;while(x<x1-8){let w=rr(12,22);if(x1-x-w<11)w=x1-x;const gap=R()<.22&&x+w<x1-1?3.2:.0;const hh=rr(13,30)+c*22;const bx=x+w-gap;if(R()<.76)brique(x,bx,a,b,Math.round((hh-4.8)/3.3)*3.3+5.4,sd(),s);else{const st=pk([1,3]);bat(x,bx,a,b,hh,0,st,sd());toit(x,bx,a,b,hh);}L.push([x,bx,s]);x+=w;}
  for(let k=0;k<3;k++){pose(pk(['benne','sacs','sacs']),rr(x0+4,x1-4),.15,cz+rr(-.9,.9),pk([0,Math.PI]));}lum.push({x:rr(x0+8,x1-8),z:cz,c:[1,.55,.3],i:.5,r:4});}
 // commerces
 const shop=(x,z,a,w)=>{const k=R()*24|0,co=SC[k%8];ens(x,4.15,z,a,Math.min(5.6,w),1.15,k,rr(1.6,3.2),co);lum.push({x:x+Math.sin(a)*2,z:z+Math.cos(a)*2,c:[1,.8,.55],i:.42,r:3.6});};
 for(const[a,b,s]of L){const n=Math.max(1,Math.floor((b-a)/7)),z=s>0?z1:z0;for(let k=0;k<n;k++)if(R()<.62)shop(a+(b-a)*(k+.5)/n,z+s*.16,s>0?0:Math.PI,(b-a)/n-1);if(R()<.34){const x=rr(a+2,b-2),k=R()*16|0;ens(x,rr(8.5,12),z+s*1.0,Math.PI/2,1.5,6,24+k,rr(2.4,4.2),SC[k%8],1);}}
 for(const s of[-1,1]){const x=s>0?x1:x0;for(let k=0;k<6;k++){const z=z0+(z1-z0)*(k+.5)/6;if(Math.abs(z-cz)<3)continue;if(R()<.7)shop(x+s*.16,z,s*Math.PI/2,7);if(R()<.3){const q=R()*16|0;ens(x+s*1.0,rr(8.5,13),z,0,1.5,6,24+q,rr(2.4,4.2),SC[q%8],1);}}
  // la place aux écrans géants
  if((i===2&&s>0||i===3&&s<0)&&j>0&&j<4)for(let k=0;k<4;k++)for(let e=0;e<2;e++){const z=z0+(z1-z0)*(k+.5)/4;if(R()<.16)continue;const q=R()*8|0;ens(x+s*.5,(e?17.6:9.6),z,s*Math.PI/2,11.6,7.2,40+q,rr(1.5,2.6),[[1,.25,.2],[.2,.55,1],[1,.75,.15],[1,.3,.7],[.3,.9,.8],[1,.6,.3],[.6,.4,1],[.9,.9,1]][q]);}}
}
// lampadaires, feux, mobilier
const lampe=(x,z,a)=>{pose('lampadaire',x,.15,z,a);const lx=x+Math.sin(a)*2.5,lz=z+Math.cos(a)*2.5;pts.push({x:lx,y:8.15,z:lz,c:[26,17.5,9],r:.26});lum.push({x:lx,z:lz,c:[1,.70,.40],i:1.7,r:8});lampes.push([lx,lz]);obst.push({x,z,r:.18,h:8});};
for(let i=0;i<=NX;i++)for(let j=0;j<NZ;j++)for(const s of[-1,1])for(let k=0;k<2;k++){const z=axeZ(j)+RS+10+k*27+(s>0?9:0);lampe(axeX(i)+s*(RA+.7),z,-s*Math.PI/2);if(R()<.35)pose('poubelle',axeX(i)+s*(RA+1),.15,z+3,0);if(R()<.3)pose('bouche',axeX(i)+s*(RA+.6),.15,z-4,0);if(R()<.3)pose('journaux',axeX(i)+s*(RA+1),.15,z+5,-s*Math.PI/2,1,pk([[.7,.08,.06],[.06,.2,.6],[.75,.55,.05]]));if(R()<.5&&!(i===3)){const x=axeX(i)+s*(RA+1.1),zz=z+13;pose('arbre',x,.15,zz,rr(0,6),rr(.6,.95));obst.push({x,z:zz,r:.25,h:3});}}
for(let j=0;j<=NZ;j++)for(let i=0;i<NX;i++)for(let k=0;k<3;k++){const s=(k+j)%2?1:-1;lampe(axeX(i)+RA+12+k*33,axeZ(j)+s*(RS+.6),s>0?Math.PI:0);}
for(let i=0;i<=NX;i++)for(let j=0;j<=NZ;j++){for(const[a,b,r]of[[1,1,0],[-1,-1,Math.PI]]){const x=axeX(i)+a*(RA+.8),z=axeZ(j)+b*(RS+.8);pose('feu',x,.15,z,r,1,[1,1,1]);obst.push({x,z,r:.18,h:5});const fx=x-a*4.1,v=(i+j)%2;pts.push({x:fx,y:v?5.0:5.64,z:z+(r?-.2:.2)*1,c:v?[.5,7,4]:[9,.5,.25],r:.16});}
 for(const q of[-1,1])if(R()<.55){const x=axeX(i)+rr(-6,6),z=axeZ(j)+q*rr(14,30);bouches.push({x,z});}}
for(let k=0;k<16;k++){const b=bouches[k*5%bouches.length];if(k%3===0){pose('cheminee',b.x,0,b.z);obst.push({x:b.x,z:b.z,r:.55,h:3});b.ch=1;}}
// voitures : garées, abandonnées en travers, taxis, police
const TE=[[.02,.02,.025],[.35,.36,.38],[.5,.5,.52],[.18,.02,.02],[.02,.05,.16],[.03,.09,.06],[.22,.17,.11]];
const auto=(x,z,a,k,on)=>{const police=k==='police';pose(k,x,0,z,a,1,k==='taxi'?[.80,.44,.02]:police?[.62,.64,.68]:k==='bus'?[.55,.58,.62]:pk(TE),on,police?1:0);const L=k==='bus'?5.5:k==='van'?2.9:2.35;const s=Math.sin(a),c=Math.cos(a);for(const d of k==='bus'?[-4,-2,0,2,4]:[-L*.55,L*.55])obst.push({x:x+s*d,z:z+c*d,r:k==='bus'?1.5:1.15,h:k==='bus'?3:1.5});
 if(on){for(const q of[-.68,.68]){pts.push({x:x+s*L+c*q,y:.68,z:z+c*L-s*q,c:[15,14,11.5],r:.13});pts.push({x:x-s*L+c*q,y:.75,z:z-c*L-s*q,c:[5,.25,.12],r:.13});}lum.push({x:x+s*(L+5),z:z+c*(L+5),c:[1,.94,.8],i:1.1,r:4.5},{x:x-s*(L+1.6),z:z-c*(L+1.6),c:[1,.08,.04],i:.5,r:2.2});}
 if(police)lum.push({x,z,c:[0,0,0],a:1.5,i:1,r:10});lum.push({x,z,c:[1,1,1],ao:.72,i:0,r:1.9});};
for(let i=0;i<=NX;i++)for(let j=0;j<NZ;j++)for(const s of[-1,1])for(let z=axeZ(j)+RS+9;z<axeZ(j+1)-RS-8;z+=6.3)if(R()<.4)auto(axeX(i)+s*(RA-1.4)+rr(-.12,.12),z+rr(-.3,.3),s>0?0:Math.PI,pk(['berline','berline','berline','taxi','taxi','van']),0);
for(let j=0;j<=NZ;j++)for(let i=0;i<NX;i++)for(let x=axeX(i)+RA+10;x<axeX(i+1)-RA-9;x+=6.4)if(R()<.33)auto(x,axeZ(j)+(RS-1.35)*(R()<.5?1:-1),Math.PI/2,pk(['berline','berline','taxi','van']),0);
for(let k=0;k<44;k++){const i=R()*7|0,j=R()*9|0;if(Math.abs(axeX(i)-54)<60&&j===4)continue;auto(axeX(i)+rr(-4,4),axeZ(j)+rr(12,58),rr(-.5,.5)+(R()<.5?Math.PI:0),pk(['taxi','taxi','berline','van']),R()<.7?1:0);}
for(const[i,j]of[[3,2],[1,5],[5,3],[4,7],[2,1],[3,6],[0,3]]){const x=axeX(i),z=axeZ(j);auto(x+rr(-3,3),z+rr(-2,2),rr(.4,1.2),'police',1);for(let k=0;k<3;k++)pose('barriere',x-5+k*4.2,0,z+9.5,rr(-.15,.15));}
auto(axeX(3)+2.6,-95,.1,'bus',1);auto(axeX(4)-2.5,150,Math.PI,'bus',1);auto(axeX(1)+2,90,-.2,'bus',1);
for(const[x,z]of[[13,-150],[-13,-60],[95,40],[13,36],[-95,-130],[121,-72],[-13,-120]])pose('hotdog',x,.15,z,Math.PI/2*(x>0?-1:1)),lum.push({x,z,c:[1,.7,.35],i:.7,r:3}),obst.push({x,z,r:1.1,h:2});
for(const[i,j,a]of[[3,2,1],[2,4,-1],[4,5,1],[3,7,-1],[1,2,1],[5,6,-1]]){const x=axeX(i)+a*(RA+3),z=axeZ(j)+RS+9;pose('metro',x,.15,z,0);for(const q of[-1.1,1.1]){pts.push({x:x+q,y:1.86,z:z+2.1,c:[.5,5.5,1.2],r:.2});}lum.push({x,z:z+1.5,c:[.25,1,.35],i:.6,r:3.5});obst.push({x:x-.8,z,r:.8,h:1},{x:x+.8,z,r:.8,h:1},{x,z:z-1.6,r:1,h:1});}

// ---------- Carte de lumière ----------
const M=512,F=new Float32Array(M*M*4),AO=new Float32Array(M*M).fill(1);for(const l of lum){const rad=Math.min(70,l.r*(l.ao?2:5.5)),px=LS/M,cx=(l.x/LS+.5)*M-.5,cz=(l.z/LS+.5)*M-.5,q=rad/px;for(let y=Math.max(0,cz-q|0);y<=Math.min(M-1,cz+q);y++)for(let x=Math.max(0,cx-q|0);x<=Math.min(M-1,cx+q);x++){const d2=((x-cx)**2+(y-cz)**2)*px*px,i=y*M+x;if(l.ao){AO[i]*=1-l.ao*Math.exp(-d2/(l.r*l.r));continue;}const f=Math.pow(1+d2/(l.r*l.r),-1.5)*Math.max(0,1-d2/(rad*rad))*l.i;F[i*4]+=l.c[0]*f;F[i*4+1]+=l.c[1]*f;F[i*4+2]+=l.c[2]*f;if(l.a)F[i*4+3]+=l.a*f;}}
const H=new Uint16Array(M*M*4);for(let i=0;i<M*M;i++)for(let k=0;k<4;k++)H[i*4+k]=T.DataUtils.toHalfFloat(F[i*4+k]*AO[i]);
const LM=new T.DataTexture(H,M,M,T.RGBAFormat,T.HalfFloatType);LM.minFilter=LM.magFilter=T.LinearFilter;LM.needsUpdate=true;U.uLM.value=LM;

// ---------- Façades ----------
const tl=new T.TextureLoader(),tx=(n)=>{const t=tl.load(n,()=>{});t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=Q.mobile?8:16;return t;};
const TX={uBriq:{value:tx('brique.webp')},uBriN:{value:tx('brique_n.webp')},uBet:{value:tx('beton.webp')},uBetN:{value:tx('beton_n.webp')},uAsp:{value:tx('asphalte.webp')},uAspN:{value:tx('asphalte_n.webp')},uTro:{value:tx('trottoir.webp')},uTroN:{value:tx('trottoir_n.webp')}};
// horizon de l'autre côté du fleuve
for(let k=0;k<190;k++){const a=k/190*6.283+rr(-.01,.01),r=rr(640,900),h=rr(20,70)+90*Math.pow(R(),5)+(Math.abs(Math.sin(a*1.5))>.8?rr(0,70):0);B.push([Math.cos(a)*r,-3,Math.sin(a)*r,rr(22,48),h,rr(22,48),R()*997|0,pk([1,2,3])]);}
const n=B.length,a1=new Float32Array(n*4),a2=new Float32Array(n*4);B.forEach((b,i)=>{a1.set([b[0],b[1],b[2],b[3]],i*4);a2.set([b[4],b[5],b[6],b[7]],i*4);});
const gB=instancier(new T.BoxGeometry(1,1,1).translate(0,.5,0),n,{iA:a1,iB:a2});
const FAC=mat(`in vec4 iA,iB;out vec3 vP,vN,vE;out vec2 vU;flat out vec4 vS;flat out vec2 vD;
void main(){vec3 s=vec3(iA.w,iB.x,iB.y);vec3 q=position*s;vN=normal;vec4 W=modelMatrix*vec4(iA.xyz+q,1.);float L=abs(normal.x)>.5?s.z:s.x;vU=vec2((abs(normal.x)>.5?position.z*-sign(normal.x):position.x*sign(normal.z))*L+L*.5,q.y+iA.y);vS=vec4(iB.z,iB.w,L,iA.y+iB.x);vD=vec2(iA.y,abs(normal.x)>.5?sign(normal.x)*2.:sign(normal.z));vE=q;${PR}}`,
`in vec3 vP,vN,vE;in vec2 vU;flat in vec4 vS;flat in vec2 vD;uniform sampler2D uBriq,uBriN,uBet,uBetN;
float bx(float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);}
vec3 piece(vec3 D,vec2 f,vec2 C,float sd,vec3 tint,float I,float P){ // intérieur de la pièce derrière la vitre
 vec3 p=vec3((f-.5)*C,0.),d=D;vec3 lim=vec3(C*.5,P);vec3 k=(sign(d)*vec3(lim.xy,0.)+vec3(0.,0.,lim.z)*step(0.,d.z)-p)/(d+1e-5*sign(d+1e-9));float t=min(min(k.x,k.y),k.z);vec3 h=p+d*t;vec3 c;float pr=h.z/P;
 if(t==k.z){vec2 q=h.xy/C+.5;c=tint*(.30+.40*h1(sd))*(.45+.75*q.y)*mix(vec3(1.),vec3(h1(sd+21.),h1(sd+22.),h1(sd+23.))*1.3,.35);float a=h1(sd+3.);if(q.y<.30+.25*a&&abs(q.x-.3-.4*h1(sd+5.))<.2)c*=.25;if(a>.55)c=mix(c,vec3(h1(sd+7.),h1(sd+8.),h1(sd+9.))*.9,bx(q.x,.35,.68,.02)*bx(q.y,.5,.78,.02));}
 if(P>4.5&&t==k.z){vec2 q=h.xy/C+.5;vec2 g=vec2(h.x*3.1,h.y*1.55+.3);vec2 i=floor(g);vec2 u=fract(g);float a=h2(i+sd);vec3 pr_=.5+.5*cos(6.28*(a+vec3(0.,.33,.67)));float ob=step(.16,u.x)*step(u.x,.84)*step(.08,u.y)*step(u.y,.35+.5*h2(i+sd+9.))*step(.22,a);c=mix(c*.55,pr_*tint*.9,ob*step(h.y,C.y*.30));c=mix(c,vec3(.09,.06,.04),step(u.y,.07)*step(h.y,C.y*.30));}
 else if(t==k.y)c=d.y>0.?vec3(.9)+6.*bx(h.x/C.x,-.14,.14,.05)*bx(fract(h.z*.5),.2,.7,.05):vec3(.20,.13,.08);else c=tint*.60*(.45+.55*h.y/C.y+.3);
 return c*I*(1.-.45*pr);}
void main(){float sd=vS.x,st=vS.y,H=vS.w;vec3 N=vN,V=normalize(uOeil-vP);vec3 al,c,em=vec3(0.);vec2 g=vU;float far=length(uOeil-vP);
 float r1=h1(sd),r2=h1(sd+1.7),r3=h1(sd+4.1);
 if(N.y>.5){al=vec3(.05,.047,.05)*(.5+n2(vP.xz*2.));c=al*(eclaire(vP,N,.2)+vec3(.018,.015,.016));o=vec4(brume(c,vP),1.);return;}
 vec3 tg=abs(N.x)>.5?vec3(0.,0.,-sign(N.x)):vec3(sign(N.z),0.,0.);
 vec2 C=st<.5?vec2(3.,3.3):st<1.5?vec2(2.5,3.7):st<2.5?vec2(1.75,3.9):vec2(3.6,3.5);float nx=max(1.,floor(vS.z/C.x+.3));C.x=vS.z/nx;
 float y0=st<.5?5.4:4.8;vec2 k=vec2(g.x/C.x,(g.y-y0)/C.y),id=floor(k),f=fract(k);vec2 fw=max(fwidth(k),1e-4);float loin=smoothstep(.22,.62,max(fw.x,fw.y));
 vec2 tu=g/(st<.5?2.4:5.);vec3 tx=st<.5?texture(uBriq,tu).rgb:texture(uBet,tu).rgb;vec3 nn=st<.5?texture(uBriN,tu).rgb:texture(uBetN,tu).rgb;vec3 Nm=normalize(N+(tg*(nn.r-.5)+vec3(0.,1.,0.)*(nn.g-.5))*1.1);
 vec3 tb=st<.5?mix(vec3(1.15,.95,.85),mix(vec3(.75,.68,.62),vec3(1.6,1.35,1.15),r2),r1):st<1.5?mix(vec3(.55,.48,.40),vec3(.34,.33,.34),r1):st<2.5?vec3(.05,.06,.075):mix(vec3(.42,.40,.38),vec3(.20,.20,.22),r1);
 al=tx*tx*(st<.5?1.5:2.)*tb;if(st>3.5)al=tx*tb*.8;al*=.72+.4*n2(g*vec2(.35,.09)+sd);
 // rez-de-chaussée commerçant
 if(vD.x<.5&&g.y<4.8&&st<3.5){float nb=max(1.,floor(vS.z/5.5)),bw=vS.z/nb;float bi=floor(g.x/bw),bf=fract(g.x/bw)*bw;float e=h2(vec2(bi+sd,vD.y*3.));float w=fwidth(g.x)+.004,wy=fwidth(g.y)+.004;float vit=bx(bf,.35,bw-.35,w)*bx(g.y,.55,3.35,wy);float mn=1.-bx(abs(fract(bf/(bw/3.))-.5),-.1,.47,w/2.);
  al=mix(al,vec3(.035,.032,.03)*(1.+2.*r3),bx(g.y,0.,4.75,wy)*.8);if(e>.60){float s=.5+.5*sin(g.y*42.);al=mix(al,vec3(.16,.165,.17)*(.6+.5*s)*(.7+.6*n2(g*3.)),vit);}
  else{vec3 D=vec3(dot(-V,tg),-V.y,-dot(-V,N));D.z=max(D.z,.05);vec3 ti=mix(vec3(1.,.72,.42),vec3(.85,.93,1.),step(.62,h1(e*91.)));vec3 i=piece(D,vec2(bf/bw,(g.y-.2)/3.6),vec2(bw,3.6),e*313.,ti*.8,e<.07?.05:.55+.5*h1(e*57.),5.);
   float sh=bx(fract(g.y*1.05),.0,.09,.03);i*=1.-.55*sh*step(.3,e);em=i*1.15*vit*(1.-mn*.85);al*=1.-vit;float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);em+=vit*F*refl(V,N,1.)*.8;}
  c=al*eclaire(vP,Nm,.1)+em;float ao=smoothstep(0.,1.2,g.y)*.5+.5;c*=ao;o=vec4(brume(c,vP),1.);return;}
 // étages
 float m=st<.5?bx(f.x,.5-.21,.5+.21,fw.x)*bx(f.y,.22,.80,fw.y):st<1.5?bx(f.x,.20,.80,fw.x)*bx(f.y,.20,.86,fw.y):st<2.5?bx(f.x,.03,.97,fw.x)*bx(f.y,.10,.98,fw.y):st<3.5?bx(f.x,.04,.96,fw.x)*bx(f.y,.30,.80,fw.y):0.;
 if(g.y<y0||g.y>H-1.1||id.x<0.||id.x>=nx)m=0.;float mo=st<.5?.244:st<1.5?.396:st<2.5?.827:st<3.5?.46:0.;
 // relief : appuis, linteaux, pilastres
 if(st<.5){float ap=bx(f.y,.15,.22,fw.y)*bx(f.x,.24,.76,fw.x),li=bx(f.y,.80,.90,fw.y)*bx(f.x,.24,.76,fw.x);al=mix(al,vec3(.34,.31,.27),max(ap,li)*.8*(1.-loin));float cad=bx(f.x,.27,.73,fw.x)*bx(f.y,.20,.82,fw.y)-m;al=mix(al,vec3(.05),cad*.7*(1.-loin));}
 else if(st<1.5){float pi=1.-bx(f.x,.13,.87,fw.x);al*=mix(.62,1.15,mix(pi,.3,loin));}
 else if(st<3.5&&st>2.5)al*=mix(.75+.3*step(f.y,.3),.85,loin);
 vec3 Dv=vec3(dot(-V,tg),-V.y,-dot(-V,N));Dv.z=max(Dv.z,.12);float rt=st<.5?.30:st<1.5?.38:st<2.5?.07:.24;vec2 fo=f+Dv.xy/Dv.z*rt/C*(1.-loin);float mr=m;
 if(loin<.99&&st<3.5&&m>0.){float m2=st<.5?bx(fo.x,.29,.71,fw.x)*bx(fo.y,.22,.80,fw.y):st<1.5?bx(fo.x,.20,.80,fw.x)*bx(fo.y,.20,.86,fw.y):st<2.5?bx(fo.x,.03,.97,fw.x)*bx(fo.y,.10,.98,fw.y):bx(fo.x,.04,.96,fw.x)*bx(fo.y,.30,.80,fw.y);m*=m2;al=mix(al,tx*tx*tb*(st<.5?.95:1.1)*(fo.y>f.y+.001&&fo.y>.78?.35:.75),mr*(1.-m2));}
 float ofc=step(.5,st)*step(.55,h2(vec2(id.y,sd)));float hL=h3(vec3(id,sd+vD.y*17.));float p=st<.5?.30:st<1.5?.27:st<2.5?.24:.26;p=mix(p*.55,p*2.,ofc);p*=.6+.8*r3;float on=step(hL,p);
 float h_=fract(hL*77.7+r1);vec3 ti=h_<.55?vec3(1.,.66,.34):h_<.8?vec3(1.,.84,.62):vec3(.72,.88,1.);if(st>1.5&&st<2.5)ti=mix(ti,vec3(.9,.95,1.),.5);float I=.16+.62*fract(h_*13.3)*fract(h_*13.3);
 vec3 mi=vec3(1.,.76,.5)*p*.36;
 if(loin<.99&&m>0.){vec3 w;float F=.06+.94*pow(1.-max(dot(N,V),0.),5.);vec3 rf=refl(V,normalize(N+vec3(h2(id+sd)-.5,h2(id+3.+sd)-.5,h2(id+7.+sd)-.5)*.03),.8);
  if(on>.5){vec3 D=vec3(dot(-V,tg),-V.y,-dot(-V,N));D.z=max(D.z,.05);w=far<150.?piece(D,fo,C,hL*517.,ti*.62,I,4.):ti*I*.45;float cu=h1(hL*91.);if(cu<.45&&st<2.5)w=mix(w,ti*I*.42*(.7+.3*sin(fo.x*60.)),max(step(fo.x,.5-.13*cu*2.),step(.5+.13*cu*2.,fo.x))*step(st,1.5));if(cu>.7)w=mix(w,ti*I*.34,step(1.-.5*(cu-.5),fo.y)*(.75+.25*step(.3,fract(fo.y*22.))));}
  else w=vec3(.0035,.004,.006)+eclaire(vP,N,.3)*.012;
  w=w*(1.-F)+rf*F*(st>1.5&&st<2.5?1.15:.8);if(st<.5)w*=1.-.8*bx(fo.y,.495,.525,fw.y);if(st>2.5)w*=1.-.8*(1.-bx(fract(fo.x*3.),.04,.96,fw.x*3.));
  em=w*m;}
 al*=1.-m*(1.-loin)-mo*loin;if(loin<.99)al*=1.-.35*(1.-loin)*mr*(1.-m);em=mix(em,(mi+refl(V,N,3.)*.10)*mo*(.55+.9*h2(floor(k/3.)+sd)),loin);if(g.y>H-1.1||g.y<y0)em*=1.-loin;
 c=al*eclaire(vP,Nm,.12)+em;
 // couronnes éclairées
 if(H>88.&&st>.5&&st<1.5){vec3 cc=r2<.3?vec3(1.,.55,.22):r2<.55?vec3(.35,.55,1.):r2<.75?vec3(1.,.22,.18):vec3(.9,.92,1.);c+=al*(1.-m)*cc*2.6*exp(-(H-g.y)*.0)*smoothstep(H-34.,H-20.,g.y)*(.35+.65*exp(-mod(H-g.y,14.)*.0))*(.4+.6*abs(f.x-.5)*2.);}
 if(H>70.&&st>1.5&&st<2.5&&r3>.5)c+=vec3(.5,.75,1.)*(r2>.5?1.:0.)*bx(g.y,H-1.,H-.5,fwidth(g.y))*2.5;
 o=vec4(brume(c,vP),1.);}`,{u:TX});
const mB=new T.Mesh(gB,FAC);mB.frustumCulled=false;grp.add(mB);

// ---------- Sol mouillé ----------
const uRef={value:null},uOmb={value:Array.from({length:14},()=>new T.Vector3(9e3,9e3,1))},uRp={value:1};
const SOL=mat(`out vec3 vP,vN;void main(){vec4 W=modelMatrix*vec4(position,1.);vN=normal;${PR}}`,
`in vec3 vP,vN;uniform sampler2D uAsp,uAspN,uTro,uTroN,uRef;uniform vec3 uOmb[14];uniform float uRp;
float ba(float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);}
void main(){vec2 p=vP.xz;vec3 V=uOeil-vP;float d=length(V);V/=d;bool tr=vP.y>.05;float fx=fwidth(p.x)+.004,fz=fwidth(p.y)+.004;
 vec2 ix=vec2((p.x-(${X0}.))/${PX}.,(p.y-(${Z0}.))/${PZ}.),q=(ix-floor(ix+.5))*vec2(${PX}.,${PZ}.);vec2 a=abs(q);
 vec3 al,nn;float eau,ru;vec2 tu=p/3.2;float gr=n2(p*.11)*.6+n2(p*.37+9.)*.4;
 if(!tr){vec3 t=texture(uAsp,tu).rgb,t2=texture(uAsp,tu*.23+.37).rgb;al=t*t*(.45+.75*t2.g)*.55;nn=texture(uAspN,tu).rgb;float us=smoothstep(.28,.62,n2(p*1.7)*.5+n2(p*6.3)*.5);
  bool av=a.x<9.05,ru_=a.y<6.05;float mk=0.;vec3 mc=vec3(.55,.55,.52);
  if(av&&ru_){}else if(av){mk=max(ba(a.x,4.42,4.56,fx),ba(a.x,-.1,.07,fx))*ba(fract(p.y/9.),0.,.36,fz/9.);if(a.x<.3&&abs(ix.x-3.)>.6){mk=ba(a.x,.10,.24,fx);mc=vec3(.62,.38,.03);}float pz=ba(a.y,7.2,10.6,fz)*ba(fract(p.x/1.25),.0,.52,fx/1.25);mk=max(mk,pz);mk=max(mk,ba(a.y,11.5,11.95,fz));}
  else if(ru_){mk=ba(a.y,-.1,.07,fz)*ba(fract(p.x/8.),0.,.4,fx/8.);mk=max(mk,ba(a.x,10.2,13.6,fx)*ba(fract(p.y/1.2),.0,.52,fz/1.2));mk=max(mk,ba(a.x,14.5,14.9,fx));}
  al=mix(al,mc*(.6+.5*t.g),mk*us*.85);float ra=smoothstep(.05,.0,abs(n2(p*.9+40.)-.5))*.35*smoothstep(.6,.3,n2(p*.13));al*=1.-ra;
  float ri=min(abs(9.-a.x)*(av?1.:9.),abs(6.-a.y)*(ru_?1.:9.));eau=smoothstep(.56,.70,gr+.22*exp(-ri*ri*1.3));ru=1.;}
 else{vec3 t=texture(uTro,p/2.6).rgb;al=t*t*.50;nn=texture(uTroN,p/2.6).rgb;vec2 j=abs(fract(p/1.6)-.5)*1.6;float jo=max(ba(j.x,.785,.9,fx),ba(j.y,.785,.9,fz));al*=1.-.55*jo;al*=.75+.35*h2(floor(p/1.6));vec2 b=vec2(a.x-9.,a.y-6.);float bo=min(b.x<0.?9.:b.x,b.y<0.?9.:b.y);al=mix(al,vec3(.17),ba(bo,-.1,.28,max(fx,fz))*.6);al*=1.-.5*smoothstep(.62,.66,n2(p*7.))*smoothstep(.5,.9,n2(p*.8));eau=smoothstep(.66,.80,gr)*.9;ru=.55;
  vec2 hc=p-vec2(${HELI[0]}.,${HELI[1]}.);float hr=length(hc);if(abs(hc.x)<40.&&abs(hc.y)<26.){float w=fwidth(hr)+.01;if(hr>13.2){float al2=step(3.2,abs(hc.x))*step(3.,abs(hc.y))*smoothstep(40.,39.,abs(hc.x))*smoothstep(26.,25.2,abs(hc.y));vec3 he=vec3(.035,.062,.018)*(.5+n2(p*9.)+.6*n2(p*31.));al=mix(al,he,al2);eau*=1.-al2;ru=mix(ru,.06,al2);}else{al*=.4;al=mix(al,vec3(.75,.72,.62),ba(hr,9.2,9.8,w));al=mix(al,vec3(.85,.80,.70),max(ba(abs(hc.x),2.1,3.1,w)*ba(hc.y,-4.,4.,w),ba(abs(hc.y),-.6,.5,w)*ba(hc.x,-2.2,2.2,w)));al=mix(al,vec3(.8,.35,.03),ba(hr,12.6,13.,w));}}
  vec2 pc=p-vec2(-54.,0.);if(abs(pc.x)<40.&&abs(pc.y)<26.){float al2=step(3.4,abs(pc.x))*step(3.4,abs(pc.y));vec3 he=vec3(.03,.056,.016)*(.5+n2(p*9.)+.6*n2(p*31.));al=mix(al,he,al2);eau*=1.-al2;ru=mix(ru,.05,al2);}}
 vec2 pe=(nn.rg-.5);float pud=eau;vec3 N=normalize(vec3(pe.x*1.5*(1.-pud),1.,pe.y*1.5*(1.-pud)));al*=mix(1.,.55,pud);
 float om=1.;for(int i=0;i<14;i++){vec2 e=(p-uOmb[i].xy)/uOmb[i].z;om*=1.-.72*exp(-dot(e,e)*1.6);}
 om*=1.-.62*smoothstep(.0,.75,portees(vP,vec3(0.,1.,0.)).r);vec3 c=al*eclaire(vP,N,.1)*om*2.1;
 float F=.022+.978*pow(1.-max(dot(vec3(0.,1.,0.),V),0.),5.);vec2 uv=gl_FragCoord.xy/uRes;float rd=mix(4.1,.3,pud);vec2 dec=(pe*mix(.10,.012,pud)+vec2(n2(p*3.+uTps*.3)-.5,n2(p*3.+7.)-.5)*.004*pud)/(1.+d*.04);vec3 rf=vec3(0.);float sy=mix(.085,.004,pud)/(1.+d*.012);float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;float ws=0.;for(int i=0;i<7;i++){float t=(float(i)-3.+jit)*.8;float w=exp(-t*t*.28);rf+=min(textureLod(uRef,clamp(uv+dec+vec2(jit*sy*.12,t*sy*.55),.002,.998),rd).rgb,vec3(6.))*w;ws+=w;}rf/=ws;
 float Fr=mix(min(F*2.0+.032,.5)*ru*(.45+.55*nn.b),min(F*1.9+.03,1.),pud);c=c*(1.-Fr)+rf*Fr*uRp*(.55+.45*om);
 o=vec4(brume(c,vP),1.);}`,{u:{...TX,uRef,uOmb,uRp}});
const sg=[],si=[];const quad=(x0,x1,z0,z1,y)=>{const i=sg.length/3;sg.push(x0,y,z0,x0,y,z1,x1,y,z1,x1,y,z0);si.push(i,i+1,i+2,i,i+2,i+3);};const sn=[];
quad(-LIM-8,LIM+8,-LIM-8,LIM+8,0);for(const[x,z,w,d]of tr)quad(x-w/2,x+w/2,z-d/2,z+d/2,.15);while(sn.length<sg.length)sn.push(0,1,0);
const mur=(ax,az,bx,bz,y0,y1)=>{const i=sg.length/3,l=Math.hypot(bx-ax,bz-az);sg.push(ax,y0,az,bx,y0,bz,bx,y1,bz,ax,y1,az);const nx=-(bz-az)/l,nz=(bx-ax)/l;for(let k=0;k<4;k++)sn.push(nx,0,nz);si.push(i,i+1,i+2,i,i+2,i+3);};
for(const[x,z,w,d]of tr){const a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2;mur(a,f,b,f,0,.15);mur(b,e,a,e,0,.15);mur(a,e,a,f,0,.15);mur(b,f,b,e,0,.15);}
const gS=new T.BufferGeometry();gS.setAttribute('position',new T.BufferAttribute(new Float32Array(sg),3));gS.setAttribute('normal',new T.BufferAttribute(new Float32Array(sn),3));gS.setIndex(si);const sol=new T.Mesh(gS,SOL);sol.frustumCulled=false;grp.add(sol);
// fleuve et garde-corps
const EAU=mat(`out vec3 vP;void main(){vec4 W=modelMatrix*vec4(position,1.);${PR}}`,`in vec3 vP;uniform sampler2D uRef;void main(){vec3 V=uOeil-vP;float d=length(V);V/=d;vec2 p=vP.xz;float t=uTps;vec2 n=vec2(n2(p*.35+vec2(t*.5,t*.2))-.5,n2(p*.35+vec2(-t*.3,t*.45)+40.)-.5)+.5*vec2(n2(p*1.3-t*.8)-.5,n2(p*1.3+t*.7+9.)-.5);n*=exp(-d*.0035);float F=.02+.98*pow(1.-max(V.y,0.)*.96,5.);vec2 uv=gl_FragCoord.xy/uRes;vec3 rf=vec3(0.);for(int i=0;i<4;i++){float k=float(i)-1.5;rf+=min(textureLod(uRef,clamp(uv+n*vec2(.02,.07)+vec2(0.,k*.018*(.4+abs(n.y))),.002,.998),1.5).rgb,vec3(5.));}rf*=.25;vec3 c=mix(vec3(.004,.007,.010),rf,clamp(F*1.5+.06,0.,.95));o=vec4(brume(c,vP),1.);}`,{u:{uRef}});
const ge=new T.PlaneGeometry(2400,2400).rotateX(-Math.PI/2);const eau=new T.Mesh(ge,EAU);eau.position.y=-2.2;eau.frustumCulled=false;grp.add(eau);
// ciel
const CIEL=mat(`out vec3 vD;void main(){vD=position;vec4 W=vec4(uOeil*vec3(1.,uMir,1.)+position*vec3(1.,uMir,1.)*900.,1.);gl_Position=(projectionMatrix*viewMatrix*W).xyww;}`,
`in vec3 vD;void main(){vec3 d=normalize(vD);float e=max(d.y,0.);float az=atan(d.x,d.z);vec3 c=vec3(.0045,.006,.013)+vec3(.060,.034,.022)*exp(-e*6.)*(.8+.2*cos(az*2.))+vec3(.014,.012,.022)*exp(-e*1.9);
vec2 q=d.xz/(e+.14);float cl=n2(q*1.1+uTps*.006)*.55+n2(q*2.7-uTps*.009)*.28+n2(q*6.1)*.17;cl=smoothstep(.42,.80,cl)*smoothstep(0.,.09,e);c=mix(c,vec3(.040,.027,.027)*(.55+.9*exp(-e*2.2)),cl*.8);
vec2 g=vec2(az,d.y)*130.;vec2 id=floor(g);float s=h2(id);if(s>.9935){vec2 f=fract(g)-.5;c+=exp(-dot(f,f)*80.)*(s-.9935)*26.*smoothstep(.1,.6,e)*(1.-cl);}
vec3 L=normalize(vec3(-.55,.50,-.68));float a=dot(d,L);c+=vec3(1.,.95,.82)*(smoothstep(.99962,.99972,a)*.9*(.75+.25*n2(d.xy*190.))+pow(max(a,0.),420.)*.06+pow(max(a,0.),40.)*.012)*(1.-cl*.6);o=vec4(c,1.);}`,{depthWrite:false,side:T.DoubleSide});
const ciel=new T.Mesh(new T.SphereGeometry(1,32,20),CIEL);ciel.frustumCulled=false;ciel.renderOrder=-1;grp.add(ciel);

// ---------- Modèles du mobilier ----------
const GR=[.055,.055,.06],AC=[.20,.20,.21],MO={};
MO.lampadaire=new Vol().cyl(0,0,0,.16,.14,.9,GR).cyl(0,.9,0,.09,.06,7.3,AC,0,8).box(0,8.15,1.2,.09,.09,2.5,AC,0).box(0,8.16,2.5,.32,.13,.75,AC).box(0,8.12,2.5,.24,.05,.58,[24,16,8.4],3);
MO.feu=new Vol().cyl(0,0,0,.12,.09,6.1,GR,0,8).box(-2.1,5.85,0,4.5,.1,.1,GR).box(-4.1,4.75,0,.34,1.14,.3,[.35,.22,.02]).bou(-4.1,5.64,.16,.11,[.05,.01,.01]).bou(-4.1,5.32,.16,.11,[.05,.03,.01]).bou(-4.1,5.0,.16,.11,[.01,.05,.03]).box(-1.6,5.95,0,1.7,.32,.04,[.01,.22,.09]).box(0,2.6,.15,.3,.55,.2,GR).box(0,2.75,.26,.2,.22,.02,[3.5,1.2,.15],3);
MO.poubelle=new Vol().cyl(0,0,0,.26,.33,.95,[.03,.06,.035],0,12).cyl(0,.95,0,.36,.34,.07,[.05,.08,.05],0,12).bou(.05,1.02,.03,.24,[.32,.31,.29],0,.5);
MO.bouche=new Vol().cyl(0,0,0,.17,.15,.08,[.3,.04,.02],0,10).cyl(0,.08,0,.12,.12,.52,[.42,.05,.03],0,10).bou(0,.62,0,.14,[.42,.05,.03],0,.9).geo(new T.CylinderGeometry(.06,.06,.42,8),new Vol().m(0,.45,0,1,1,1,0,0,1.57),[.5,.45,.4]);
MO.journaux=new Vol().box(0,0,0,.5,.3,.42,GR).box(0,.3,0,.52,.85,.45,[1,1,1],1).box(0,.62,.23,.4,.4,.02,[.55,.52,.45]).box(.62,0,0,.5,.3,.42,GR).box(.62,.3,0,.52,.85,.45,[.5,.5,.5],1);
MO.banc=new Vol().box(0,.42,0,1.9,.06,.5,[.16,.09,.045]).box(0,.5,-.26,1.9,.5,.06,[.16,.09,.045],0,0,-.15).box(-.8,0,0,.07,.44,.5,GR).box(.8,0,0,.07,.44,.5,GR);
MO.globe=new Vol().cyl(0,0,0,.12,.05,3.1,[.03,.05,.04],0,8).bou(0,3.3,0,.22,[7.5,5.4,3.1],3);
MO.benne=new Vol().box(0,.15,0,2.2,1.2,1.3,[.04,.13,.07]).box(0,1.33,-.1,2.25,.09,1.3,[.025,.03,.03],0,0,.12).bou(-.5,1.45,.2,.4,[.02,.02,.022],0,.6);
MO.sacs=new Vol();for(const[x,z,r]of[[0,0,.42],[.6,.15,.36],[.25,.5,.38],[-.45,.3,.33],[.3,.15,.34]])MO.sacs.bou(x,r*.62+(r===.34?.5:0),z,r,[.022,.022,.026],0,.78);MO.sacs.box(.95,0,-.2,.6,.45,.5,[.30,.20,.11],0,.4);
MO.barriere=new Vol().box(0,.75,0,3.2,.22,.05,[.05,.16,.55]).box(-1.3,0,0,.07,1,.6,[.5,.5,.5]).box(1.3,0,0,.07,1,.6,[.5,.5,.5]);
MO.cheminee=new Vol();for(let i=0;i<6;i++)MO.cheminee.cyl(0,i*.5,0,.46,.46,.5,i%2?[.62,.60,.56]:[.75,.19,.02],0,16);MO.cheminee.cyl(0,0,0,.7,.55,.18,GR,0,16);
MO.citerne=new Vol();for(const[x,z]of[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])MO.citerne.box(x,0,z,.14,3.1,.14,GR);MO.citerne.cyl(0,3.1,0,1.75,1.7,3.3,[.13,.085,.05],0,18).cyl(0,6.4,0,1.95,.05,1.3,[.06,.05,.045],0,18).cyl(0,3.9,0,1.78,1.78,.08,GR,0,18).cyl(0,5.3,0,1.76,1.76,.08,GR,0,18);
MO.clim=new Vol().box(0,0,0,2.6,1.5,1.9,[.17,.17,.17]).cyl(-.6,1.5,0,.5,.5,.12,GR,0,12).cyl(.6,1.5,0,.5,.5,.12,GR,0,12).box(3,0,.3,1.8,2.5,2.2,[.13,.12,.12]);
MO.fleche=new Vol().cyl(0,0,0,3.6,2.3,5,[.35,.33,.32],0,8).cyl(0,5,0,2.1,1.1,6,[.35,.33,.32],0,8).cyl(0,11,0,.8,.1,16,[.3,.3,.32],0,8).cyl(0,4.9,0,2.5,2.5,.3,[2.6,1.7,.9],3,8);
MO.escalier=new Vol();{const e=MO.escalier,c=[1,1,1];e.box(0,0,.62,4.6,.06,1.2,c,1);for(const y of[.55,1.0])e.box(0,y,1.2,4.6,.035,.035,c,1).box(-2.3,y,.6,.035,.035,1.2,c,1).box(2.3,y,.6,.035,.035,1.2,c,1);for(let i=0;i<=8;i++)e.box(-2.3+i*.575,0,1.2,.028,1.02,.028,c,1);e.box(.2,1.55,.9,4.3,.06,.55,c,1,0,0,.72);e.box(-2.2,.0,.05,.06,.06,1.2,c,1,0,.5).box(2.2,0,.05,.06,.06,1.2,c,1,0,.5);}
MO.hotdog=new Vol().box(0,.5,0,1.9,.95,1,[.62,.63,.65],2).box(0,1.45,0,2.1,.06,1.15,[.6,.6,.62],2).box(0,.75,.52,1.7,.5,.02,[1.5,.9,.1],3).cyl(.75,1.5,0,.03,.03,1.2,AC,0,6).geo(new T.SphereGeometry(.36,14,14,0,6.3,0,1.57),new Vol().m(-.7,.36,.45,1,1,.3,1.57,0,0),GR);for(const x of[-.7,.7])for(const z of[-.52,.52])MO.hotdog.geo(new T.CylinderGeometry(.34,.34,.08,16),new Vol().m(x,.34,z,1,1,1,1.57,0,0),[.02,.02,.02]);for(let i=0;i<8;i++){const a=i/8*6.283;MO.hotdog.geo(new T.ConeGeometry(1.5,.55,3,1,true,0,.7854),new Vol().m(0,2.75,0,1,1,1,0,a,0),i%2?[.75,.5,.03]:[.6,.04,.03]);}
MO.metro=new Vol().box(-1.25,0,0,.12,1.05,4,[.03,.10,.05]).box(1.25,0,0,.12,1.05,4,[.03,.10,.05]).box(0,0,-2,2.6,1.05,.12,[.03,.10,.05]).box(0,1.05,-2,2.7,.6,.1,[.02,.02,.02]).box(0,1.2,-1.93,2.2,.28,.02,[2.6,2.6,2.4],3).cyl(-1.1,0,2.1,.06,.06,1.7,GR,0,6).cyl(1.1,0,2.1,.06,.06,1.7,GR,0,6).bou(-1.1,1.86,2.1,.19,[.45,4.5,1.],3).bou(1.1,1.86,2.1,.19,[.45,4.5,1.],3).box(0,.01,.1,2.3,.02,3.8,[.004,.004,.005]);
MO.arbre=new Vol().cyl(0,0,0,.20,.12,2.6,[.07,.05,.038],0,8).cyl(.35,2.3,.1,.1,.05,1.6,[.07,.05,.038],0,6,0,-.45).cyl(-.3,2.3,-.1,.1,.05,1.6,[.07,.05,.038],0,6,.2,.45);{const q=alea(5);for(let i=0;i<9;i++){const a=i*2.4,r=i?1.0:0;const g=new T.SphereGeometry(1,9,7);const P=g.attributes.position;for(let k=0;k<P.count;k++){const f=.78+.42*Math.abs(Math.sin(P.getX(k)*7+i)*Math.cos(P.getY(k)*8+i*2)*Math.sin(P.getZ(k)*6.3));P.setXYZ(k,P.getX(k)*f,P.getY(k)*f,P.getZ(k)*f);}MO.arbre.geo(g,new Vol().m(Math.cos(a)*r,3.5+(i%4)*.42,Math.sin(a)*r,1.15+.35*q(),.9,1.15),[.055,.075,.025],4);}}
// voitures
const roue=(v,x,y,z,r,w=.24)=>{v.geo(new T.CylinderGeometry(r,r,w,18),v.m(x,y,z,1,1,1,0,0,1.5708),[.016,.016,.017]);v.geo(new T.CylinderGeometry(r*.62,r*.62,w+.02,14),v.m(x,y,z,1,1,1,0,0,1.5708),[.33,.34,.36],2);};
const berline=(k)=>{const v=new Vol(),c=[1,1,1];
 v.loft([[-2.36,.62,.42,.72,.5],[-2.32,.80,.30,.88,.42],[-2.1,.88,.25,.97,.36],[-1.5,.91,.22,1.0,.34],[-.9,.92,.22,.98,.34],[0,.92,.22,.96,.34],[.8,.92,.22,.95,.34],[1.4,.91,.23,.90,.36],[2.0,.87,.25,.82,.38],[2.28,.78,.30,.74,.42],[2.36,.60,.40,.62,.5]],c,(z,p,i)=>p[1]<.34?[.03,.03,.03,0]:null);
 v.loft([[-1.72,.66,.90,.96,.5],[-1.5,.72,.88,1.12,.45,.94],[-1.05,.78,.86,1.40,.40,.84],[-.5,.79,.86,1.475,.38,.82],[.1,.79,.86,1.475,.38,.82],[.45,.79,.86,1.43,.40,.83],[.95,.77,.86,1.14,.45,.92],[1.25,.72,.86,.93,.5]],c,(z,p,i)=>{const s=Math.abs(p[0])>.45;if(p[1]>.9&&((i>=1&&i<=1)||(i>=5&&i<=5)||s&&i>1&&i<5&&p[1]<1.38&&Math.abs(z+.2)>.05))return[.02,.025,.03,2];return null;});
 for(const x of[-.82,.82])for(const z of[-1.42,1.45]){roue(v,x,.34,z,.34);v.geo(new T.TorusGeometry(.37,.05,6,16,3.14),v.m(x*1.1,.34,z,1,1,1,0,1.5708,0),[.02,.02,.02]);}
 for(const x of[-.62,.62]){v.bou(x,.64,2.24,.17,[17,15.6,12.5],5,.55,.5);v.box(x,.66,-2.31,.34,.14,.08,[5.5,.25,.12],5);}v.box(0,.42,2.33,.95,.2,.06,[.03,.03,.035],2).box(0,.50,-2.36,.42,.16,.02,[.55,.55,.5]).box(0,.36,2.38,.42,.14,.02,[.55,.55,.5]);for(const x of[-.98,.98])v.box(x,.98,.72,.16,.13,.1,[1,1,1],1);
 if(k==='taxi')v.box(0,1.47,-.15,.6,.17,.2,[3.6,2.4,.7],3).box(0,.60,0,1.852,.10,2.4,[.03,.03,.03]);
 if(k==='police')v.box(-.32,1.48,-.15,.5,.13,.24,[.1,.1,.4],6).box(.32,1.48,-.15,.5,.13,.24,[.4,.1,.1],6).box(0,.45,0,1.856,.34,2.1,[.02,.03,.10]);return v;};

MO.berline=berline('b');MO.taxi=berline('taxi');MO.police=berline('police');
MO.van=(()=>{const v=new Vol();v.loft([[-2.9,.88,.38,2.15,.25],[-2.82,.98,.32,2.28,.2],[0,1,.30,2.32,.2],[1.3,1,.30,2.30,.22],[1.9,.97,.30,1.75,.25],[2.1,.96,.30,1.25,.28],[2.75,.92,.32,1.05,.3],[2.92,.8,.38,.9,.35]],[1,1,1],(z,p,i)=>(i===3||i===4)&&p[1]>1.05?[.02,.025,.03,2]:p[1]<.42?[.03,.03,.03,0]:null);for(const x of[-.88,.88])for(const z of[-1.85,1.9])roue(v,x,.38,z,.38);for(const x of[-.7,.7]){v.bou(x,.78,2.82,.17,[17,15.6,12.5],5,.7,.4);v.box(x*1.2,.8,-2.9,.14,.5,.06,[5.5,.25,.12],5);}return v;})();
MO.bus=(()=>{const v=new Vol();v.loft([[-5.9,1.2,.4,3,.2],[-5.8,1.27,.35,3.1,.16],[5.6,1.27,.35,3.1,.16],[5.85,1.2,.4,3,.2],[5.9,1.1,.5,2.9,.25]],[1,1,1]);for(const s of[-1,1])for(let i=0;i<7;i++)v.box(s*1.275,1.35,-4.6+i*1.5,.02,1.1,1.3,i%3?[.9,.8,.6]:[.5,.45,.35],3);v.box(0,1.2,5.91,2.2,1.4,.02,[.02,.025,.03],2).box(0,2.68,5.92,1.5,.25,.02,[4,1.6,.1],3).box(0,.9,0,2.57,.18,11,[.05,.2,.6],0);for(const x of[-1.1,1.1]){for(const z of[-3.6,3.6])roue(v,x,.48,z,.48,.3);v.bou(x*.8,.7,5.85,.18,[17,15.6,12.5],5,.7,.4);v.box(x*.9,.9,-5.9,.2,.5,.06,[5.5,.25,.12],5);}return v;})();
// cubes simples pour les voitures lointaines
const loinV=(k)=>{const v=new Vol(),h=k==='bus'?3.1:k==='van'?2.3:1.46,L=k==='bus'?11.8:k==='van'?5.8:4.7;if(h>2)v.box(0,.35,0,k==='bus'?2.5:1.96,h-.35,L,[1,1,1],1);else v.box(0,.25,0,1.82,.72,L,[1,1,1],1).box(0,.95,-.25,1.5,.5,2.3,[.03,.035,.04],2);for(const x of[-.62,.62])v.box(x,.58,L/2,.34,.16,.05,[17,15.6,12.5],5).box(x,.62,-L/2,.34,.14,.05,[5.5,.25,.12],5);if(k==='taxi')v.box(0,1.47,-.15,.6,.17,.2,[3.6,2.4,.7],3);if(k==='police')v.box(-.32,1.48,-.15,.5,.13,.24,[.1,.1,.4],6).box(.32,1.48,-.15,.5,.13,.24,[.4,.1,.1],6);return v;};
const PORTEE={lampadaire:420,feu:260,poubelle:90,bouche:80,journaux:80,banc:110,globe:200,benne:80,sacs:70,barriere:130,cheminee:220,citerne:420,clim:260,fleche:2e3,escalier:150,hotdog:150,metro:140,arbre:260,berline:85,taxi:85,police:110,van:85,bus:160};
const MOBJ=mat(OBJ_V,OBJ_F);const sets=[];
const jeuDe=(vol,L,dmin,dmax)=>{const n=L.length,a=new Float32Array(n*4),b=new Float32Array(n*4),c=new Float32Array(n*2);const g=instancier(vol.fin(),n,{iA:a,iB:b,iC:c});for(const k of['iA','iB','iC'])g.attributes[k].setUsage(T.DynamicDrawUsage);const m=new T.Mesh(g,MOBJ);m.frustumCulled=false;grp.add(m);sets.push({g,m,L,dmin,dmax,a,b,c});};
for(const k in ins){const d=PORTEE[k]||150;jeuDe(MO[k],ins[k],0,d);if(['berline','taxi','police','van','bus'].includes(k))jeuDe(loinV(k),ins[k],d,380);}
let pv=[1e9,0,0,0];
function voir(x,z,zoom=1,force){const d=(x-pv[0])**2+(z-pv[2])**2;if(!force&&d<36&&Math.abs(zoom-pv[3])<.3)return;pv=[x,0,z,zoom];const q=Q.portee*zoom;for(const s of sets){let n=0;const d0=(s.dmin*q)**2,d1=(s.dmax*q)**2;for(const e of s.L){const r=(e[0]-x)**2+(e[2]-z)**2;if(r<d0||r>=d1)continue;s.a.set([e[0],e[1],e[2],e[3]],n*4);s.b.set([e[4],e[5],e[6],e[7]],n*4);s.c.set([e[8],e[9]],n*2);n++;}s.g.instanceCount=n;s.m.visible=n>0;if(n)for(const k of['iA','iB','iC']){const A=s.g.attributes[k];A.clearUpdateRanges();A.addUpdateRange(0,n*A.itemSize);A.needsUpdate=true;}}}
// garde-corps du quai
{const v=new Vol();for(const s of[-1,1]){for(let k=-LIM;k<=LIM;k+=4){v.box(k,0,s*(LIM+1),.1,1.1,.1,GR);v.box(s*(LIM+1),0,k,.1,1.1,.1,GR);}for(const y of[.55,1.05]){v.box(0,y,s*(LIM+1),LIM*2,.06,.06,GR);v.box(s*(LIM+1),y,0,.06,.06,LIM*2,GR);}}
 // pont suspendu
 for(const x of[430,620]){for(const z of[-9,9])v.box(x,-4,z-72,5,92,4,[.20,.18,.17]);v.box(x,52,-72,5,6,20,[.20,.18,.17]).box(x,80,-72,5,8,20,[.20,.18,.17]);}v.box(560,9,-72,440,1.6,17,[.09,.09,.10]);
 const g=instancier(v.fin(),1,{iA:new Float32Array([0,0,0,0]),iB:new Float32Array([1,1,1,1]),iC:new Float32Array([0,0])});const m=new T.Mesh(g,MOBJ);m.frustumCulled=false;grp.add(m);
 for(const z of[-81,-63])for(let k=0;k<=60;k++){const x=340+k*7.2,u=x<430?(430-x)/90:x<620?Math.abs((x-525)/95):(x-620)/150;const y=x<430?86-72*Math.min(1,u):x<620?24+62*u*u:86-72*Math.min(1,u);pts.push({x,y,z,c:[3.2,3.0,2.6],r:.3});if(k%3===0)pts.push({x,y:14,z,c:[7,4.6,2.2],r:.35});}}
// ---------- Points lumineux et halos ----------
const nP=pts.length*2,pa=new Float32Array(nP*4),pc=new Float32Array(nP*4);pts.forEach((p,i)=>{pa.set([p.x,p.y,p.z,p.r],i*8);pc.set([...p.c,p.t||0],i*8);const g=p.r>.24&&!p.t?9:6;pa.set([p.x,p.y,p.z,p.r*g+.5],i*8+4);pc.set([...p.c.map(v=>v*.0035),2+(p.t||0)],i*8+4);});
const PTS=mat(`in vec4 iA,iB;out vec2 vL;flat out vec3 vC;flat out float vK;out vec3 vP;void main(){vec4 W=modelMatrix*vec4(iA.xyz,1.);vec4 e=viewMatrix*W;float z=max(-e.z,.1);float mi=1.1*z/(projectionMatrix[1][1]*uRes.y*.5);float r=max(iA.w,mi);float k=iA.w*iA.w/(r*r);e.xy+=position.xy*r;e.z+=iB.a>1.5?.0:.15;vL=position.xy;vK=iB.a;float cl=(iB.a==1.||iB.a==3.)?smoothstep(.55,.75,sin(uTps*2.2+iA.x)):1.;vP=vec3(W.x,W.y*uMir,W.z);float d=length(vP-uOeil);vC=iB.rgb*k*cl*exp(-d*uBr*.35);gl_Position=projectionMatrix*e;}`,
`in vec2 vL;flat in vec3 vC;flat in float vK;in vec3 vP;void main(){float r=dot(vL,vL);if(r>1.)discard;float a=vK>1.5?pow(1.-sqrt(r),2.2):smoothstep(1.,.55,r);o=vec4(vC*a,0.);}`,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,side:T.DoubleSide});
const mP=new T.Mesh(instancier(new T.PlaneGeometry(2,2),nP,{iA:pa,iB:pc}),PTS);mP.frustumCulled=false;mP.renderOrder=5;grp.add(mP);
{const nL=lampes.length,cA=new Float32Array(nL*2);lampes.forEach((l,i)=>cA.set(l,i*2));const CON=mat(`in vec2 iA;out vec3 vP,vN;out float vH;void main(){vec3 p=position;vH=p.y;p.xz*=3.5;p.y=.1+p.y*8.;p.xz+=iA;vN=normalize(vec3(normal.x,.42,normal.z));vec4 W=modelMatrix*vec4(p,1.);${PR}}`,`in vec3 vP,vN;in float vH;void main(){vec3 V=uOeil-vP;float d=length(V);V/=d;float f=abs(dot(normalize(vN.xz),normalize(V.xz+1e-4)));float a=pow(f,2.4)*pow(clamp(vH,0.,1.),2.2)*smoothstep(1.5,7.,d)*exp(-d*.012);a*=.75+.5*n3(vP*.5+vec3(uTps*.12,-uTps*.05,0.));o=vec4(vec3(1.,.72,.42)*a*.085,0.);}`,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,side:T.FrontSide});
const m=new T.Mesh(instancier(new T.ConeGeometry(1,1,24,1,true).translate(0,.5,0),nL,{iA:cA}),CON);m.frustumCulled=false;m.renderOrder=5;grp.add(m);horsO.push(m);}
// ---------- Vapeur ----------
const sv=[];for(const b of bouches)if(b.ch||R()<.30)for(let k=0;k<7;k++)sv.push([b.x,b.ch?3:.05,b.z,k/7+R()*.05,b.ch?1.5:1]);
const sA=new Float32Array(sv.length*4),sB=new Float32Array(sv.length*2);sv.forEach((v,i)=>{sA.set(v.slice(0,4),i*4);sB.set([v[4],R()*99],i*2);});
const VAP=mat(`in vec4 iA;in vec2 iB;out vec2 vL;out vec3 vP;flat out float vA,vS;void main(){float u=fract(iA.w+uTps*.085),k=iB.x;vec3 p=iA.xyz+vec3(sin(uTps*.3+iB.y)*.4+u*u*1.9,u*5.2*k,cos(uTps*.25+iB.y)*.35+u*u*.9);float r=(.35+u*2.1)*k;vec4 W=modelMatrix*vec4(p,1.);vec4 e=viewMatrix*W;e.xy+=position.xy*r;vL=position.xy;vA=sin(min(u*3.,1.)*1.57)*(1.-u)*.55;vS=iB.y;${PR.replace('gl_Position=projectionMatrix*viewMatrix*W;','gl_Position=projectionMatrix*e;')}}`,
`in vec2 vL;in vec3 vP;flat in float vA,vS;void main(){float r=dot(vL,vL);if(r>1.)discard;float n=n2(vL*1.7+vS+vec2(0.,-uTps*.5))*.6+n2(vL*3.9+vS*2.-uTps*.3)*.4;float a=(1.-r)*(1.-r)*smoothstep(.15,.75,n)*vA*smoothstep(.6,3.,length(vP-uOeil));vec3 l=(lm(vP.xz).rgb*.34+gyro(lm(vP.xz).a)*.5)*exp(-max(vP.y-5.,0.)*.06)+vec3(.02)+flashs(vP,normalize(uOeil-vP),1.)*.22;o=vec4(l,a);}`,{transparent:true,depthWrite:false,side:T.DoubleSide});
const mV=new T.Mesh(instancier(new T.PlaneGeometry(2,2),sv.length,{iA:sA,iB:sB}),VAP);mV.frustumCulled=false;mV.renderOrder=6;grp.add(mV);
// ---------- Enseignes ----------
const at=atlas();const nS=SG.length,e1=new Float32Array(nS*4),e2=new Float32Array(nS*4),e3=new Float32Array(nS*4);SG.forEach((s,i)=>{e1.set([s.x,s.y,s.z,s.a],i*4);e2.set([s.w,s.h,s.I,i],i*4);e3.set(at.r[s.cell],i*4);});
const ENS=mat(`in vec4 iA,iB,iD;out vec2 vU,vL;out vec3 vP;flat out vec2 vI;flat out vec4 vR;void main(){float c=cos(iA.w),s=sin(iA.w);vec2 q=position.xy*iB.xy;vec4 W=modelMatrix*vec4(iA.xyz+vec3(q.x*c,q.y,-q.x*s),1.);vL=position.xy+.5;vU=vL;vI=iB.zw;vR=iD;${PR}}`,
`in vec2 vU,vL;in vec3 vP;flat in vec2 vI;flat in vec4 vR;uniform sampler2D uAt;void main(){vec2 u=gl_FrontFacing?vL:vec2(1.-vL.x,vL.y);vec4 r=vR;bool ec=r.w>.15&&r.z>.2;float g=1.;vec3 c;
 if(ec){float s=floor(uTps/7.+vI.y*.37),k=mod(floor(h1(s+vI.y)*8.),8.);float q=fract(uTps/7.+vI.y*.37);if(q<.05)u.x=mix(u.x,floor(u.x*12.)/12.+.03,.8);r.xy=vec2(mod(k,4.)*.25,floor(k/4.)*.1875);c=texture(uAt,r.xy+clamp(u,.004,.996)*r.zw).rgb;vec2 px=u*vec2(190.,118.);vec2 fp=fwidth(px);float gr=mix(.5+.9*smoothstep(.5,.2,length(fract(px)-.5)),1.,smoothstep(.3,.9,max(fp.x,fp.y)));g=gr*(.94+.06*sin(uTps*50.+u.y*90.));c=c*c*1.1;}
 else{c=texture(uAt,r.xy+clamp(u,.01,.99)*r.zw).rgb;c=c*c;float pn=h1(vI.y*3.1);if(pn>.86)g=step(.25,h1(floor(uTps*11.)+vI.y))*.9+.1;}
 o=vec4(brume(c*vI.x*g+vec3(.004),vP),1.);}`,{u:{uAt:{value:at.t}},side:T.DoubleSide});
const mE=new T.Mesh(instancier(new T.PlaneGeometry(1,1),nS,{iA:e1,iB:e2,iD:e3}),ENS);mE.frustumCulled=false;grp.add(mE);
horsO.push(mB,mP,mV,mE,ciel,sol,eau);return{horsO,modeles:MO,voir,sol,eau,uRef,uOmb,uRp,mV,ciel,MOBJ,nb:{immeubles:n,enseignes:nS,lumieres:pts.length}};
}

// Enseignes et écrans : marques inventées, dessinées au lancement
function atlas(){const c=document.createElement('canvas');c.width=c.height=2048;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,2048);const r=[];const P=['#ff3b2a','#3fd0ff','#ff6ac4','#ffc845','#63ff8c','#c17bff','#ff9a2e','#f2f6ff'];
const N=['TONY SLICE','RAMEN 88','ROSE BAR','DELI 24H','GREEN JUICE','VELVET','DINER','OPTIQUE','LIQUORS','LAVERIE','KARAOKÉ','BAGELS','PHARMACIE','ARCADE','TACOS','CAFÉ NOIR','HOT WINGS','BLUE NOTE','FLEURS','DONUTS','MATCHA','TATTOO','BURGERS','PRESSING'];
const neon=(t,x,y,co,s)=>{g.shadowColor=co;g.fillStyle=co;g.shadowBlur=s*.45;g.fillText(t,x,y);g.shadowBlur=s*.12;g.fillText(t,x,y);g.shadowBlur=0;g.fillStyle='#fff';g.globalAlpha=.55;g.fillText(t,x,y);g.globalAlpha=1;};
g.textAlign='center';g.textBaseline='middle';
N.forEach((t,i)=>{const x=i%4*512,y=(i/4|0)*128,co=P[i%8],plein=i%3===1;g.save();g.beginPath();g.rect(x,y,512,128);g.clip();if(plein){g.fillStyle=co;g.fillRect(x,y,512,128);g.fillStyle='#10060a';let s=86;g.font=`800 ${s}px "Barlow Condensed",sans-serif`;while(g.measureText(t).width>470)g.font=`800 ${s-=4}px "Barlow Condensed",sans-serif`;g.fillText(t,x+256,y+68);}else{g.strokeStyle=co;g.lineWidth=5;g.shadowColor=co;g.shadowBlur=14;g.strokeRect(x+12,y+12,488,104);g.shadowBlur=0;let s=80;g.font=`700 ${s}px "Barlow Condensed",sans-serif`;while(g.measureText(t).width>440)g.font=`700 ${s-=4}px "Barlow Condensed",sans-serif`;neon(t,x+256,y+68,co,s);}g.restore();r[i]=[x/2048,1-(y+128)/2048,.25,.0625];});
const V=['HOTEL','JAZZ','PIZZA','BAR','CINÉMA','MOTEL','SUSHI','CLUB','THÉÂTRE','PARKING','BANK','GRILL','LOTO','DISCO','OPÉRA','NOVA'];
V.forEach((t,i)=>{const x=i*128,y=768,co=P[(i*3+1)%8];g.save();g.beginPath();g.rect(x,y,128,512);g.clip();g.strokeStyle=co;g.lineWidth=5;g.shadowColor=co;g.shadowBlur=12;g.strokeRect(x+10,y+10,108,492);g.shadowBlur=0;const h=Math.min(100,470/t.length);g.font=`800 ${h*.95}px "Barlow Condensed",sans-serif`;[...t].forEach((l,k)=>neon(l,x+64,y+256+(k-(t.length-1)/2)*h,co,h));g.restore();r[24+i]=[x/2048,1-(y+512)/2048,.0625,.25];});
const E=[(x,y)=>{const q=g.createLinearGradient(x,y,x,y+384);q.addColorStop(0,'#ff2a18');q.addColorStop(1,'#8a0410');g.fillStyle=q;g.fillRect(x,y,512,384);for(let i=0;i<40;i++){g.globalAlpha=.35;g.fillStyle='#fff';g.beginPath();g.arc(x+(i*97)%512,y+(i*61)%384,3+i%7*2,0,7);g.fill();}g.globalAlpha=1;g.fillStyle='#fff';g.font='italic 800 150px "Barlow Condensed"';g.fillText('Fizzo',x+256,y+175);g.font='600 44px "Barlow Condensed"';g.fillText('ÇA PIQUE, ET ALORS ?',x+256,y+300);},
(x,y)=>{g.fillStyle='#02060f';g.fillRect(x,y,512,384);const q=g.createRadialGradient(x+360,y+190,10,x+360,y+190,230);q.addColorStop(0,'#3a8bff');q.addColorStop(1,'#02060f');g.fillStyle=q;g.fillRect(x,y,512,384);g.fillStyle='#0a0d14';g.beginPath();g.roundRect(x+300,y+50,140,285,24);g.fill();const w=g.createLinearGradient(x+300,y+50,x+440,y+335);w.addColorStop(0,'#ff5ea0');w.addColorStop(1,'#3fd0ff');g.fillStyle=w;g.beginPath();g.roundRect(x+308,y+58,124,269,18);g.fill();g.fillStyle='#fff';g.textAlign='left';g.font='700 64px "Barlow Condensed"';g.fillText('ORBE 9',x+36,y+160);g.font='500 34px "Barlow Condensed"';g.fillText('Voit même la nuit',x+36,y+220);g.textAlign='center';},
(x,y)=>{g.fillStyle='#ffc81e';g.fillRect(x,y,512,384);g.fillStyle='#111';for(let i=-2;i<12;i++){g.beginPath();g.moveTo(x+i*60,y);g.lineTo(x+i*60+30,y);g.lineTo(x+i*60+10,y+40);g.lineTo(x+i*60-20,y+40);g.fill();g.beginPath();g.moveTo(x+i*60,y+344);g.lineTo(x+i*60+30,y+344);g.lineTo(x+i*60+10,y+384);g.lineTo(x+i*60-20,y+384);g.fill();}g.font='800 110px "Barlow Condensed"';g.fillText('ALERTE',x+256,y+135);g.font='700 50px "Barlow Condensed"';g.fillText('NE NOURRISSEZ PAS',x+256,y+225);g.fillText('LES CRÉATURES',x+256,y+280);},
(x,y)=>{const q=g.createLinearGradient(x,y,x+512,y+384);q.addColorStop(0,'#ff3fa4');q.addColorStop(1,'#5b1bd6');g.fillStyle=q;g.fillRect(x,y,512,384);g.fillStyle='#ffe9f6';g.font='italic 700 120px "Barlow Condensed"';g.fillText('Minuit',x+300,y+170);g.font='500 38px "Barlow Condensed"';g.fillText('le parfum qui ne dort pas',x+300,y+250);g.fillStyle='#ffd1ec';g.beginPath();g.roundRect(x+50,y+120,90,170,16);g.fill();g.fillRect(x+75,y+75,40,50);},
(x,y)=>{g.fillStyle='#03231f';g.fillRect(x,y,512,384);g.strokeStyle='#37ffd0';g.lineWidth=9;g.beginPath();for(let i=0;i<=64;i++){const h=Math.sin(i*.9)*Math.sin(i*.21)*90;g.lineTo(x+i*8,y+245+h);}g.stroke();g.fillStyle='#d8fff5';g.font='800 92px "Barlow Condensed"';g.fillText('NOVA FM',x+256,y+90);},
(x,y)=>{const q=g.createRadialGradient(x+256,y+150,20,x+256,y+190,330);q.addColorStop(0,'#ffcf6b');q.addColorStop(.5,'#c9401a');q.addColorStop(1,'#1c0505');g.fillStyle=q;g.fillRect(x,y,512,384);g.fillStyle='#180404';g.beginPath();g.ellipse(x+256,y+215,62,88,0,0,7);g.fill();g.beginPath();g.arc(x+200,y+115,34,0,7);g.arc(x+312,y+115,34,0,7);g.arc(x+256,y+135,52,0,7);g.fill();g.fillStyle='#fff3d6';g.font='800 78px "Barlow Condensed"';g.fillText('LE RAT DU MÉTRO',x+256,y+330);g.font='600 32px "Barlow Condensed"';g.fillText('La comédie musicale',x+256,y+42);},
(x,y)=>{g.fillStyle='#170a3a';g.fillRect(x,y,512,384);for(let i=0;i<9;i++){g.fillStyle=['#8a5bff','#ff5ec8','#48d6ff'][i%3];g.globalAlpha=.55;g.beginPath();g.arc(x+256+Math.cos(i*.7)*130,y+190+Math.sin(i*.7)*105,62,0,7);g.fill();}g.globalAlpha=1;g.fillStyle='#fff';g.font='800 128px "Barlow Condensed"';g.fillText('PULSE',x+256,y+190);g.font='600 38px "Barlow Condensed"';g.fillText('CE SOIR JUSQU’À L’AUBE',x+256,y+290);},
(x,y)=>{g.fillStyle='#eef2f8';g.fillRect(x,y,512,384);g.fillStyle='#c4160f';g.fillRect(x,y,512,96);g.fillStyle='#fff';g.font='800 74px "Barlow Condensed"';g.fillText('DERNIÈRE MINUTE',x+256,y+54);g.fillStyle='#10131a';g.font='800 62px "Barlow Condensed"';g.fillText('DES BÊTES GÉANTES',x+256,y+175);g.fillText('DANS LES RUES',x+256,y+240);g.font='600 36px "Barlow Condensed"';g.fillText('La presse est sur place',x+256,y+318);}];
E.forEach((f,i)=>{const x=i%4*512,y=1664-(i/4|0)*384;g.save();g.beginPath();g.rect(x,y,512,384);g.clip();f(x,y);g.restore();r[40+i]=[x/2048,1-(y+384)/2048,.25,.1875];});
const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;return{t,r};}

// ---------- Collisions et visée ----------
export function pousser(p,r){for(let k=0;k<2;k++){for(const m of murs){if(m.y>2.5)continue;const x=Math.max(m.x0,Math.min(p.x,m.x1)),z=Math.max(m.z0,Math.min(p.z,m.z1)),dx=p.x-x,dz=p.z-z,d=dx*dx+dz*dz;if(d<r*r){if(d>1e-8){const q=Math.sqrt(d);p.x=x+dx/q*r;p.z=z+dz/q*r;}else{const a=[p.x-m.x0,m.x1-p.x,p.z-m.z0,m.z1-p.z],i=a.indexOf(Math.min(...a));if(i===0)p.x=m.x0-r;else if(i===1)p.x=m.x1+r;else if(i===2)p.z=m.z0-r;else p.z=m.z1+r;}}}for(const o of obst){const dx=p.x-o.x,dz=p.z-o.z,R_=o.r+r,d=dx*dx+dz*dz;if(d<R_*R_&&d>1e-8&&(p.y||0)<o.h){const q=Math.sqrt(d);p.x=o.x+dx/q*R_;p.z=o.z+dz/q*R_;}}}p.x=Math.max(-LIM,Math.min(LIM,p.x));p.z=Math.max(-LIM,Math.min(LIM,p.z));return p;}
export function rayon(o,d,max=1e4){let t=max;const ix=1/(d[0]||1e-9),iy=1/(d[1]||1e-9),iz=1/(d[2]||1e-9);for(const m of murs){const a=(m.x0-o[0])*ix,b=(m.x1-o[0])*ix,c=(m.y-o[1])*iy,e=(m.h-o[1])*iy,f=(m.z0-o[2])*iz,g=(m.z1-o[2])*iz;const n=Math.max(Math.min(a,b),Math.min(c,e),Math.min(f,g)),x=Math.min(Math.max(a,b),Math.max(c,e),Math.max(f,g));if(x>=Math.max(n,0)&&n>0&&n<t)t=n;}if(d[1]<0){const s=-o[1]/d[1];if(s<t)t=s;}return t;}
export const hauteur=(x,z)=>{const ix=(x-X0)/PX,iz=(z-Z0)/PZ,dx=Math.abs((ix-Math.round(ix))*PX),dz=Math.abs((iz-Math.round(iz))*PZ);return dx<RA||dz<RS||Math.abs(x)>324||Math.abs(z)>324?0:.15;};
export const lieuDit=(x,z)=>{const AV=['Avenue du Port','Avenue des Tanneurs','Avenue Lincoln','Grande Avenue','Avenue du Parc','Avenue des Docks','Quai Est'];if(Math.abs(x+54)<45&&Math.abs(z)<30)return'le parc Mercier';if(Math.abs(x-54)<45&&Math.abs(z)<30)return'l’héliport';if(Math.abs(x)<16&&z<-30&&z>-225)return'la place des Écrans';const i=Math.round((x-X0)/PX),j=Math.round((z-Z0)/PZ);const a=AV[Math.max(0,Math.min(6,i))],r=(j+1===1?'1re':(j+1)+'e')+' Rue';return Math.abs(x-axeX(i))<12?a+', vers la '+r:r+', près de '+a[0].toLowerCase()+a.slice(1);};
