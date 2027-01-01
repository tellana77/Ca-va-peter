// Capteur et développement : repris tels quels de « Ça va péter ! »
export const DEV=`uniform float uEv,uK,uCon,uSat,uHi,uSh,uMono,uFade;uniform vec3 uTo,uTh;
vec3 dev(vec3 c){c*=exp2(uEv);c.r*=sqrt(uK/4500.);c.b*=sqrt(4500./uK);
float mx=max(max(c.r,c.g),c.b)+1e-6;vec3 rt=c/mx;mx=mx/(1.+uHi*mx);mx+=uSh*mx*exp(-mx*7.)*3.;float bl=1.-exp(-max(mx-1.35,0.)*.17);rt=mix(rt,vec3(1.),bl*.94);vec3 pc=1.-exp(-1.7*c/(1.+uHi*c));c=mix(rt*(1.-exp(-1.55*mx)),pc,.22);c=pow(max(c,0.),vec3(.4545));
c=mix(c,c*c*(3.-2.*c),uCon);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat*(1.-uMono));l=clamp(dot(c,vec3(.3,.59,.11)),0.,1.);c+=(uTo*(1.-l)*(1.-l)*smoothstep(.0,.12,l)+uTh*l*(1.-l)*2.)*(1.-uMono);c=mix(c,c*.86+.075,uFade);return clamp(c,0.,1.);}
vec3 lod(sampler2D t,vec2 u,float l){vec2 o=exp2(l)/vec2(textureSize(t,0))*.5;return .25*(textureLod(t,u+o,l).rgb+textureLod(t,u-o,l).rgb+textureLod(t,u+vec2(o.x,-o.y),l).rgb+textureLod(t,u+vec2(-o.x,o.y),l).rgb);}
uniform float uBl,uDrop,uAsp;
float hg(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 goutte(vec2 q){vec3 o=vec3(0.);for(int i=0;i<2;i++){float S=i==0?6.:13.;vec2 g=q*vec2(uAsp,1.)*S,id=floor(g),f=fract(g);float r=hg(id+float(i)*37.);if(r<uDrop){vec2 c=.5+.25*(vec2(hg(id+5.),hg(id+9.))-.5);float R=.2+.24*hg(id+2.);vec2 v=(f-c)/R;float d=length(v);if(d<1.){float m=smoothstep(1.,.45,d);o=vec3(-v*.16*m/vec2(uAsp,1.),m);}}}return o;}
vec3 bloom(sampler2D t,vec2 u){vec3 b=lod(t,u,2.)*.035+lod(t,u,3.)*.026+lod(t,u,4.)*.02+lod(t,u,5.)*.013+lod(t,u,6.)*.008;b*=uBl;b+=(uBl-1.)*.012*lod(t,u,7.);
vec2 g=.5-(u-.5)*.62;b+=max(lod(t,g,4.)-1.5,0.)*vec3(.004,.012,.009);g=.5-(u-.5)*1.5;b+=max(lod(t,g,5.)-1.5,0.)*vec3(.011,.005,.014);return b;}
`;
export const RAW=`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform vec4 uR;uniform float uIso,uSeed,uClip,uHot,uV,uNr,uMou;uniform vec2 uRes;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 gs(vec2 p,float s){vec3 a=vec3(h(vec3(p,s)),h(vec3(p,s+7.)),h(vec3(p,s+13.))),b=vec3(h(vec3(p,s+19.)),h(vec3(p,s+23.)),h(vec3(p,s+29.)));return sqrt(-2.*log(a+1e-5))*cos(6.283*b);}
void main(){vec2 u=uR.xy+uv*uR.zw;vec3 c=mix(textureLod(uA,u,0.).rgb,lod(uA,u,.8),uNr*.45);vec2 q=uv-.5;c=mix(c,lod(uA,u,1.4),clamp(uMou*(.06+dot(q,q)*1.9),0.,1.));c+=bloom(uA,u);if(uDrop>0.){vec3 g=goutte(uv);c=mix(c,lod(uA,u+g.xy*uR.zw,5.)*1.15,g.z*.62);}c*=1.-uV*dot(q,q)*1.3;
vec2 px=floor(uv*uRes);vec3 g=gs(px,uSeed);float gl=g.x*.6+g.y*.8;g=mix(g,vec3(gl),.55);
c+=g*sqrt(c*uIso*6e-7+pow(uIso*1.8e-6,2.)*1.3)*(1.-uNr*.62);
if(uHot>0.){float r=h(vec3(floor(px/1.6),5.));if(r>1.-uHot)c+=.7*vec3(h(vec3(px,2.)),h(vec3(px,3.)),h(vec3(px,4.)));}
o=vec4(clamp(c,0.,uClip),1.);}`;
export const TIRAGE=`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform float uRot,uZoo,uGra,uVi,uAs;void main(){vec2 q=(uv-.5)*vec2(uAs,1.);float a=uRot*.01745;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q/vec2(uAs,1.)/max(uZoo,1.)+.5;vec3 c=textureLod(uA,clamp(q,0.,1.),0.).rgb;c*=exp2(-uGra*smoothstep(.35,1.,uv.y));c*=1.-uVi*dot(uv-.5,uv-.5)*1.6;o=vec4(dev(c),1.);}`;
export const VISEE=`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform vec4 uR;uniform float uDim,uBlack,uPeak,uV,uBar;uniform vec2 uRes;uniform highp sampler2D uZ,uO;uniform vec4 uDof;uniform float uAo;
float zl(vec2 u){float z=textureLod(uZ,u,0.).r;return uDof.y*uDof.z/(uDof.z-z*(uDof.z-uDof.y));}
float la(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 ao(vec3 c,vec2 u){return c*mix(1.,mix(textureLod(uO,u,0.).r,1.,clamp(la(c)*1.3,0.,1.)),uAo);}
vec3 net(vec2 u){vec3 c=textureLod(uA,u,0.).rgb;vec2 e=1./uRes;float l=la(c),m=.25*(la(textureLod(uA,u+vec2(e.x,0.),0.).rgb)+la(textureLod(uA,u-vec2(e.x,0.),0.).rgb)+la(textureLod(uA,u+vec2(0.,e.y),0.).rgb)+la(textureLod(uA,u-vec2(0.,e.y),0.).rgb));return ao(c*clamp(1.+.9*(l-m)/(l+m+.02),.7,1.35),u);}
vec3 im(vec2 u){vec3 c=net(u);if(uDof.x<=0.)return c;float R=abs(1./zl(u)-uDof.w)*uDof.x;for(int i=0;i<6;i++){vec2 o=vec2(cos(float(i)*1.047),sin(float(i)*1.047))*min(R,26.)*.6/uRes;float q=abs(1./zl(u+o)-uDof.w)*uDof.x;R=max(R,min(q,length(o*uRes)*1.3+q*.35));}R=min(R,30.);if(R<1.2)return c;vec4 s=vec4(c,1.);for(int i=0;i<30;i++){float r=sqrt((float(i)+.5)/30.)*R,a=float(i)*2.39996;vec2 v=u+vec2(cos(a),sin(a))*r/uRes;float q=abs(1./zl(v)-uDof.w)*uDof.x;float w=smoothstep(r-2.,r+1.,max(q,R*.25));s+=vec4(min(textureLod(uA,v,0.).rgb,vec3(40.)),1.)*w;}return s.rgb/s.a;}
void main(){vec2 u=uv;if(uBar>0.){vec2 b=(uv-uR.xy)/uR.zw-.5;u=uR.xy+(.5+b*(1.-uBar+uBar*dot(b,b)*2.6))*uR.zw;}vec3 c=im(u)+bloom(uA,u);if(uBar>0.)c=mix(c,lod(uA,u,1.6),.5)*vec3(1.03,1.,.90);vec2 q=(uv-uR.xy)/uR.zw;bool in_=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.;
if(in_&&uDrop>0.){vec3 g=goutte(q);c=mix(c,lod(uA,u+g.xy*uR.zw,5.)*1.15,g.z*.62);}
if(in_)c*=1.-uV*dot(q-.5,q-.5)*1.3;
if(uPeak>0.&&in_){vec2 e=1./uRes;vec3 l=textureLod(uA,u+vec2(e.x,0.),0.).rgb-textureLod(uA,u-vec2(e.x,0.),0.).rgb,m=textureLod(uA,u+vec2(0.,e.y),0.).rgb-textureLod(uA,u-vec2(0.,e.y),0.).rgb;if(length(l)+length(m)>.9)c=vec3(3.,.02,.05);}
c=dev(c);if(in_)c*=1.-uBlack;else c*=uDim;o=vec4(c,1.);}`;
export const CELLULE=`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform vec4 uR;uniform float uW;void main(){vec3 c=textureLod(uA,uR.xy+uv*uR.zw,4.).rgb/uW;float l=dot(c,vec3(.3,.59,.11));o=vec4(clamp((log2(l+1e-6)+12.)/24.,0.,1.));}`;
export const COPIE=`in vec2 uv;out vec4 o;uniform sampler2D uA,uO;uniform float uW,uAo;void main(){vec3 c=max(textureLod(uA,uv,0.).rgb,0.);if(uAo>0.)c*=mix(textureLod(uO,uv,0.).r,1.,clamp(dot(c,vec3(.3,.59,.11))*1.3,0.,1.));o=vec4(min(c*uW,vec3(30000.)),1.);}`;
// occlusion ambiante lue dans la profondeur : creuse les recoins et pose les objets au sol
export const CREUX=`in vec2 uv;out vec4 o;uniform highp sampler2D uZ;uniform vec4 uP;uniform vec2 uRes;const float N_=.12,F_=3000.;
float z(vec2 u){float d=textureLod(uZ,u,0.).r;return N_*F_/(F_-d*(F_-N_));}vec3 p(vec2 u){float d=z(u);return vec3((u*2.-1.+uP.zw)*d/uP.xy,d);}
void main(){vec3 c=p(uv);if(c.z>160.){o=vec4(1.);return;}vec2 e=1./uRes;vec3 a=p(uv+vec2(e.x,0.))-c,b=c-p(uv-vec2(e.x,0.)),d=p(uv+vec2(0.,e.y))-c,f=c-p(uv-vec2(0.,e.y));vec3 x=abs(a.z)<abs(b.z)?a:b,y=abs(d.z)<abs(f.z)?d:f;vec3 n=normalize(cross(y,x));if(dot(n,c)>0.)n=-n;
 float R=mix(.55,1.8,clamp(c.z/40.,0.,1.)),r=min(R*uP.y*.5/c.z,.16);if(r<2.*e.y){o=vec4(1.);return;}vec2 q=floor(gl_FragCoord.xy);float ph=(mod(q.x,4.)+4.*mod(q.y,4.))/16.;float s=0.;for(int i=0;i<12;i++){float k=(float(i)+fract(ph*7.3+.5))/12.,t=(float(i)+ph)*2.39996+ph*6.283;vec3 v=p(uv+vec2(cos(t)*uRes.y/uRes.x,sin(t))*r*k)-c;float l=dot(v,v);s+=max(0.,dot(v,n)-.02-c.z*.0012)/(l+.02)*sqrt(l+1e-5)*smoothstep(R*R*1.3,0.,l);}
 o=vec4(pow(clamp(1.-s/12.*2.5,0.,1.),1.3));}`;
export const LISSE=`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform highp sampler2D uZ;uniform vec2 uRes;float z(vec2 u){float d=textureLod(uZ,u,0.).r;return .12*3000./(3000.-d*2999.88);}void main(){float c=z(uv),s=0.,w=0.;for(int i=0;i<16;i++){vec2 u=uv+(vec2(float(i%4),float(i/4))-1.5)/uRes;float k=exp(-abs(z(u)-c)/(c*.025));s+=textureLod(uA,u,0.).r*k;w+=k;}o=vec4(s/w);}`;
