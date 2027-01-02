// Socle commun : lumière, matières et petits volumes
import * as T from './three.min.js';
export const REL={x0:-1300,z0:-1960,g:8,w:511,h:471};      // relief : origine, pas, taille
export const LS=3840,LC=[735,-96];                          // carte de lumière : côté et centre
export const alea=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
// ---------- Éclairage commun à tous les objets ----------
export const U={uMir:{value:1},uTps:{value:0},uOeil:{value:new T.Vector3()},uLM:{value:null},uFlP:{value:[0,1,2,3].map(()=>new T.Vector4())},uFlD:{value:[0,1,2,3].map(()=>new T.Vector4())},uPro:{value:new T.Vector4(0,0,0,0)},uProC:{value:new T.Vector3()},uBr:{value:.0027},uEnv:{value:null},uEnvOn:{value:0},uRes:{value:new T.Vector2(1,1)},uPasse:{value:0},uO0:{value:null},uO1:{value:null},uOM:{value:[new T.Matrix4(),new T.Matrix4()]},uOL:{value:[new T.Vector4(),new T.Vector4()]},uOP:{value:1/1024},uAlt:{value:null},uPlan:{value:new T.Vector4(0,1,0,0)},uPhP:{value:[0,1,2,3].map(()=>new T.Vector4())},uPhD:{value:[0,1,2,3].map(()=>new T.Vector4())}};
export const COM=`precision highp float;precision highp sampler2D;
uniform float uMir,uTps,uBr,uEnvOn;uniform vec3 uOeil;uniform sampler2D uLM;uniform vec4 uFlP[4],uFlD[4],uPro;uniform vec3 uProC;uniform samplerCube uEnv;uniform vec2 uRes;uniform float uPasse,uOP;uniform highp sampler2D uO0,uO1;uniform mat4 uOM[2];uniform vec4 uOL[2],uPlan,uPhP[4],uPhD[4];uniform sampler2D uAlt;
float sol(vec2 p){return textureLod(uAlt,(p-vec2(${REL.x0}.,${REL.z0}.))/${REL.g}./vec2(${REL.w}.,${REL.h}.)+.5/vec2(${REL.w}.,${REL.h}.),0.).r;}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
vec4 lm(vec2 p){return textureLod(uLM,(p-vec2(${LC[0]}.,${LC[1]}.))/${LS}.+.5,0.);}
vec3 rebond(vec2 p){return textureLod(uLM,(p-vec2(${LC[0]}.,${LC[1]}.))/${LS}.+.5,3.2).rgb;}
vec3 gyro(float a){float s=fract(uTps*1.7);float r=exp(-pow(abs(s-.15)*12.,2.))+exp(-pow(abs(s-.3)*12.,2.)),b=exp(-pow(abs(s-.65)*12.,2.))+exp(-pow(abs(s-.8)*12.,2.));return a*(r*vec3(1.6,.05,.03)+b*vec3(.05,.15,2.));}
vec3 flashs(vec3 P,vec3 N,float w){vec3 s=vec3(0.);for(int i=0;i<4;i++){if(uFlP[i].w<=0.)continue;vec3 l=uFlP[i].xyz-P;float d2=dot(l,l)+.05;vec3 L=l*inversesqrt(d2);float c=uFlD[i].w<.01?1.:smoothstep(uFlD[i].w*.86,uFlD[i].w,dot(-L,uFlD[i].xyz));s+=vec3(1.,.97,.92)*uFlP[i].w*c*max((dot(N,L)+w)/(1.+w),0.)/d2;}return s;}
// ombres portées des deux lampadaires les plus proches
float ombre(highp sampler2D t,mat4 M,vec3 P){vec4 h=M*vec4(P,1.);if(h.w<=0.)return 1.;vec3 c=h.xyz/h.w*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;float a=6.283*fract(52.9829189*fract(dot(FC.xy,vec2(.06711056,.00583715)))),s=0.;float r=uOP*(1.2+h.w*.16);for(int i=0;i<9;i++){float k=float(i),q=a+k*2.39996;vec2 o=vec2(cos(q),sin(q))*sqrt((k+.5)/9.)*r*1.4;s+=step(c.z-.00022,textureLod(t,c.xy+o,0.).r);}return s/9.;}
vec3 portees(vec3 P,vec3 N){vec3 m=vec3(0.);if(P.y-sol(P.xz)>9.)return m;for(int i=0;i<2;i++){float w=uOL[i].w;if(w<=.01)continue;vec2 d=P.xz-uOL[i].xy;float d2=dot(d,d),E=pow(1.+d2/64.,-1.5)*max(0.,1.-d2/1936.)*1.7;if(E<.01)continue;vec3 Q=P+N*.05;float v=i==0?ombre(uO0,uOM[0],Q):ombre(uO1,uOM[1],Q);m+=vec3(1.,.70,.40)*E*(1.-v)*w;}return m;}
// phares des voitures les plus proches
vec3 phares(vec3 P,vec3 N,float w){vec3 s=vec3(0.);for(int i=0;i<4;i++){if(uPhP[i].w<=0.)continue;vec3 l=uPhP[i].xyz-P;float d2=dot(l,l)+.6;if(d2>1600.)continue;vec3 L=l*inversesqrt(d2);vec3 D=uPhD[i].xyz;float c=dot(-L,D),h=dot(-L,vec3(0.,1.,0.));c=smoothstep(.78,.97,c)*smoothstep(.16,-.05,h-D.y);s+=vec3(1.,.95,.84)*uPhP[i].w*c*max((dot(N,L)+w)/(1.+w),.0)/d2*smoothstep(1600.,700.,d2);}return s;}
vec3 eclaire(vec3 P,vec3 N,float w){float hs=P.y-sol(P.xz);vec2 q=P.xz+N.xz*1.5;float e=2.4;vec4 c=lm(q);const vec3 k=vec3(.3,.59,.11);
 float s=dot(c.rgb,k)+2e-3,gx=dot(lm(q+vec2(e,0.)).rgb-lm(q-vec2(e,0.)).rgb,k),gz=dot(lm(q+vec2(0.,e)).rgb-lm(q-vec2(0.,e)).rgb,k);
 c.rgb=max(c.rgb-portees(P,N)*.95,c.rgb*.10);float hb=smoothstep(5.,13.,hs);vec3 L=normalize(vec3(gx/s*1.5,mix(.95,-.55,hb),gz/s*1.5));float nl=max((dot(N,L)+w)/(1.+w),0.);
 float ht=exp(-max(hs-5.,0.)*.060);vec3 a=vec3(.017,.019,.032)*(.7+.3*N.y)+vec3(.020,.012,.007)*(.6-.4*N.y)*exp(-hs*.012)+rebond(P.xz+N.xz*5.)*vec3(.30,.24,.18)*(.62-.38*N.y)*exp(-max(hs-3.,0.)*.035);
 vec3 r=a+(c.rgb*1.3*(nl*.86+.14)+gyro(c.a)*(nl*.7+.3))*ht+flashs(P,N,w)+phares(P,N,w);
 if(uPro.w>0.){float d=length(P.xz-uPro.xz);r+=uProC*smoothstep(uPro.w,uPro.w*.45,d)*(max(N.y,0.)*.8+.2);}return r;}
vec3 brume(vec3 c,vec3 P){vec3 v=P-uOeil;float d=length(v),m=(P.y-sol(P.xz)+max(uOeil.y-sol(uOeil.xz),0.))*.5;float f=1.-exp(-d*uBr*exp(-max(m,0.)/85.));vec3 g=vec3(.0135,.0105,.0135)+lm(mix(uOeil.xz,P.xz,.65)).rgb*.045*exp(-max(m-8.,0.)*.03);c=mix(c,g,clamp(f,0.,1.));return any(isnan(c))||any(isinf(c))?g:clamp(c,0.,400.);}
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
export const OBJ_V=`in vec4 aC;in vec4 iA;in vec4 iB;in vec4 iC;out vec3 vP,vN;out vec4 vC;flat out vec3 vT;flat out vec2 vI;out vec3 vL;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 ech=vec3(iC.z>0.?iC.z:1.,iC.w>0.?iC.w:1.,1.);vec3 p=position*iB.w*ech;vL=position*ech;vec3 n=normal;p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)+iA.xyz;vN=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);if(aC.a>3.5&&aC.a<4.5)p+=vec3(sin(uTps*1.3+iA.x+position.y*2.),0.,cos(uTps*1.1+iA.z+position.x*2.))*.035;
vec4 W=modelMatrix*vec4(p,1.);vC=aC;vT=iB.rgb;vI=iC.xy;${PR}}`;
export const OBJ_F=`in vec3 vP,vN,vL;in vec4 vC;flat in vec3 vT;flat in vec2 vI;
void main(){vec3 N=normalize(vN),V=normalize(uOeil-vP);vec3 al=vC.rgb;float k=vC.a;vec3 c;
if(k>6.5){if(dot(N,V)<0.)N=-N;float u=abs(N.x)>.7&&abs(dFdx(vL.x))+abs(dFdy(vL.x))<1e-5?vL.z:vL.x;float h=vL.y,w=fwidth(u)+.002;float b=abs(fract(u/.115)-.5)*.115;float a=smoothstep(.009+w*.5,.009-w*.5,b);if(k<7.5){vec2 q=vec2(fract(u/.46)-.5,(h-.52)/.46);float r=length(q)*.46;a=max(a,smoothstep(.016+w*.5,.016-w*.5,abs(r-.14)));a=max(a,smoothstep(.016+w*.5,.016-w*.5,abs(length(q*vec2(1.,1.8))*.46-.07)));}a=max(a,step(.965,h)+step(h,.09)*step(.05,h)+smoothstep(.01+w,.01,abs(h-.84)));a=mix(a,.34,smoothstep(.05,.14,w));float s=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(a<max(.25,s*.9))discard;c=al*eclaire(vP,N,.4);o=vec4(brume(c,vP),1.);return;}
if(k>1.1&&k<1.3){ // carrosserie : vitres, joints de portes, passages de roue et calandre dessinés au millimètre
 vec3 q=vec3(abs(vL.x),vL.y/al.y,vL.z/al.x),g=normalize(cross(dFdx(vL),dFdy(vL)));if(dot(vec3(q.x*sign(vL.x),0.,0.),g)<0.&&q.x>.5||q.y>1.2&&g.y<-.1)g=-g;float w=length(vec2(length(dFdx(vL)),length(dFdy(vL))))*.6+.001,y=q.y,z=q.z;float lg=al.z;al=vec3(1.);k=1.;
 float cot=smoothstep(.45,.6,abs(g.x)),hv=clamp((y-.93)/.5,0.,1.);float za=mix(1.00,.40,hv)-.07,zr=(lg>.5?mix(-2.03,-1.74,hv):mix(-1.58,-1.08,hv))+.09;
 float vs=min(min(za-z,z-zr),min(y-.955,1.395-y));float ray=smoothstep(-w,w,vs)*cot;float mont=max(smoothstep(.035+w,.035-w,abs(z+.06)),lg>.5?smoothstep(.03+w,.03-w,abs(z+1.02)):0.);
 float pv=(1.-cot)*step(.90,y)*smoothstep(-w,w,min(min(y-.965,1.425-y),.70-.10*hv-q.x));
 float j=0.;if(cot>.5&&y<.95&&y>.3)for(int i=0;i<3;i++){float zj=i==0?.93:i==1?-.06:-1.0;j=max(j,smoothstep(.005+w,.005,abs(z-zj-(i==2?.25*smoothstep(.6,.3,y):0.)))*min(1.,.011/w));}
 j=max(j,cot*smoothstep(.014+w,.014,abs(y-.80))*smoothstep(.09+w,.09,min(abs(z+.24),abs(z+1.16)))*.8);
 j=max(j,(1.-cot)*smoothstep(.006+w,.006,abs(q.x-.72))*step(y,1.)*step(.5,abs(z))*min(1.,.01/w)*.8);
 float rz=min(length(vec2((vL.z-1.45*vC.r),vL.y-.34)),length(vec2(vL.z+1.42*vC.r,vL.y-.34)));float noir=max(smoothstep(.405+w,.405-w,rz)*step(.3,q.x),smoothstep(.31+w,.31-w,y));
 noir=max(noir,step(.3,abs(g.z))*step(1.9,z)*smoothstep(-w,w,min(min(y-.44,.57-y),.50-q.x)));
 if(noir>.5){al=vec3(.012);k=.1;}else if(max(ray,pv)>.5){al=mont*ray>.5?vec3(.008):vec3(.020,.024,.028);k=mont*ray>.5?.1:2.;}else{al=vT*(1.-.9*j);if(vs>-.03&&cot>.5&&y>.9){al=vec3(.015);}}
 if(k>.5&&k<1.5){al/=max(vT,vec3(.001));}}
if(k>2.5&&k<3.5){c=al*(1.+.0*vI.x);}
else if(k>4.5&&k<5.5){c=vI.x>.5?al*mix(.35,1.,max(dot(N,V),0.)):al*.012+refl(V,N,1.)*.5+flashs(vP,N,.3)*al*.03;}
else if(k>5.5&&k<6.5){c=gyro(6.*vI.y)+al*.01;if(vL.x>0.)c=c.bgr;}
else{if(k>.2&&k<1.5)al*=vT;float w=k>3.5?.6:.15;if(k>3.5){float dl=length(uOeil-vP),f=smoothstep(34.,9.,dl),f2=smoothstep(13.,4.,dl);float tr=n3(vL*7.5)*.6+n3(vL*17.)*.4;if(f>0.)tr=mix(tr,tr*.42+n3(vL*vec3(31.,38.,31.))*.58,f);if(f2>0.)tr=mix(tr,tr*.6+n3(vL*vec3(67.,82.,67.)+3.)*.4,f2);tr-=.22*pow(1.-abs(dot(N,V)),3.);if(tr<.44)discard;al*=.35+1.5*(tr-.3)+.5*n3(vP*3.1);}
if(k>.14&&k<.17){float e=n3(vL*vec3(26.,3.,26.))*.6+n3(vL*vec3(9.,2.2,9.)+5.)*.4;al*=.45+1.1*e;N=normalize(N+(vec3(n3(vL*vec3(30.,4.,30.)),.5,n3(vL.zyx*vec3(30.,4.,30.)+7.))-.5)*.7);}float gr=n2(vP.xz*3.+vP.y*2.);al*=.82+.3*gr;c=al*eclaire(vP,N,w);if(k>3.5&&k<4.5)c+=al*vec3(1.1,1.25,.35)*eclaire(vP,-N,.5)*.55;
 if(k>.5&&k<2.5){float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);if(k>1.5)F=.10+.9*pow(1.-max(dot(N,V),0.),4.);vec3 r=refl(V,N,k>1.5?.5:2.6);c=c*(1.-F)+r*F*(k>1.5?1.1:.75);vec3 H=V;c+=flashs(vP,N,0.)*pow(max(dot(N,V),0.),60.)*.9;}}
o=vec4(brume(c,vP),1.);}`;

