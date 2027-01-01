// Moteur de rendu : une scène HDR en lumière linéaire, photographiée par accumulation réelle dans un "capteur".
'use strict';
const Moteur = (() => {
let gl, W = 0, H = 0, P = {}, RT = {}, noiseTex, quad, ring, smokeBuf, gensBuf, mq, mc, mp, LI = null, NP = 0, meterBuf = new Uint8Array(32*32*4);
const FL = 22, SM = 9;
let MAX = 90000, head = 0;const BL=512;let fin=null; // fin : heure d'extinction de chaque bloc d'étoiles
const COM = `#version 300 es
precision highp float;precision highp int;
uniform vec3 uCam,uRx,uRy,uRz;uniform vec2 uP,uRes,uFz;uniform float uMir;
float cone(vec3 p){return uFz.x<.01?1.:smoothstep(uFz.y,uFz.x,dot(normalize(p-uCam),uRz));}
uniform vec2 uJ;
vec4 proj(vec3 p){vec3 d=vec3(p.x,p.y*uMir,p.z)-uCam;vec3 c=vec3(dot(uRx,d),dot(uRy,d),dot(uRz,d));return vec4(c.xy*uP+uJ*c.z,c.z*1.0001-2.0001,c.z);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`;
const FS = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const LIGHTS = `uniform float uFog,uCrep;const vec3 BR=vec3(.062,.040,.030);
vec3 brume(vec3 c,float d,float k){return mix(c,BR*(.55+uFog*260.),clamp(1.-exp(-d*(k+uFog)),0.,1.));}
uniform vec4 uF[4];uniform vec3 uFc[4];
vec3 flash(vec3 p,vec3 n,float wrap){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 l=uF[i].xyz-p;float d2=dot(l,l);s+=uFc[i]*uF[i].w*max((dot(n,l)*inversesqrt(d2)+wrap)/(1.+wrap),0.)/(1.+d2*2e-5);}return s+uCrep*vec3(.13,.165,.30)*(.62+.38*n.y);}
uniform vec4 uL[8];uniform vec3 uLc[8];
vec3 lampe(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<8;i++){float w=uL[i].w;if(w==0.)break;if(w<0.){s-=uLc[i]*w*max(dot(n,normalize(uL[i].xyz))*.8+.2,0.);continue;}vec3 l=uL[i].xyz-p;float d2=dot(l,l);s+=uLc[i]*w*(max(dot(n,l)*inversesqrt(d2),0.)*.7+.3)/(1.+d2*.13);}return s;}
`;
// Développement commun à la visée et aux photos
const DEV = `uniform float uEv,uK,uCon,uSat,uHi,uSh,uMono,uFade;uniform vec3 uTo,uTh;
vec3 dev(vec3 c){c*=exp2(uEv);c.r*=sqrt(uK/4500.);c.b*=sqrt(4500./uK);
float mx=max(max(c.r,c.g),c.b)+1e-6;vec3 rt=c/mx;mx=mx/(1.+uHi*mx);mx+=uSh*mx*exp(-mx*7.)*3.;float bl=1.-exp(-max(mx-1.35,0.)*.17);rt=mix(rt,vec3(1.),bl*.94);vec3 pc=1.-exp(-1.7*c/(1.+uHi*c));c=mix(rt*(1.-exp(-1.55*mx)),pc,.22);c=pow(max(c,0.),vec3(.4545));
c=mix(c,c*c*(3.-2.*c),uCon);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat*(1.-uMono));l=clamp(dot(c,vec3(.3,.59,.11)),0.,1.);c+=(uTo*(1.-l)*(1.-l)*smoothstep(.0,.12,l)+uTh*l*(1.-l)*2.)*(1.-uMono);c=mix(c,c*.86+.075,uFade);return clamp(c,0.,1.);}
vec3 lod(sampler2D t,vec2 u,float l){vec2 o=exp2(l)/vec2(textureSize(t,0))*.5;return .25*(textureLod(t,u+o,l).rgb+textureLod(t,u-o,l).rgb+textureLod(t,u+vec2(o.x,-o.y),l).rgb+textureLod(t,u+vec2(-o.x,o.y),l).rgb);}
uniform float uBl,uDrop,uAsp;
float hg(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 goutte(vec2 q){vec3 o=vec3(0.);for(int i=0;i<2;i++){float S=i==0?6.:13.;vec2 g=q*vec2(uAsp,1.)*S,id=floor(g),f=fract(g);float r=hg(id+float(i)*37.);if(r<uDrop){vec2 c=.5+.25*(vec2(hg(id+5.),hg(id+9.))-.5);float R=.2+.24*hg(id+2.);vec2 v=(f-c)/R;float d=length(v);if(d<1.){float m=smoothstep(1.,.45,d);o=vec3(-v*.16*m/vec2(uAsp,1.),m);}}}return o;}
vec3 bloom(sampler2D t,vec2 u){vec3 b=lod(t,u,2.)*.035+lod(t,u,3.)*.026+lod(t,u,4.)*.02+lod(t,u,5.)*.013+lod(t,u,6.)*.010+lod(t,u,7.)*.006;b*=uBl;b+=(uBl-1.)*.012*lod(t,u,7.);
vec2 g=.5-(u-.5)*.62;b+=max(lod(t,g,4.)-1.5,0.)*vec3(.004,.012,.009);g=.5-(u-.5)*1.5;b+=max(lod(t,g,5.)-1.5,0.)*vec3(.011,.005,.014);return b;}
`;
const SRC = {
sky:[FS, COM+`in vec2 uv;out vec4 o;uniform sampler2D uN;uniform float uT;uniform vec3 uCiel;uniform float uOr,uDor;`+LIGHTS+`
void main(){vec2 n=uv*2.-1.-uJ;vec3 d=normalize(uRx*n.x/uP.x+uRy*n.y/uP.y+uRz);d.y*=uMir;float e=max(d.y,0.);float az=atan(d.x,d.z);
vec3 c=vec3(.0035,.0055,.013)+uCiel.x*vec3(.115,.062,.034)*exp(-e*8.5)*(.75+.25*cos(az*1.6-.3))+vec3(.012,.012,.022)*exp(-e*2.4);
vec2 q=d.xz/(e+.16)*.055+uT*.0006;float cl=smoothstep(.46,.78,texture(uN,q).r*.6+texture(uN,q*2.3).g*.4);
c+=cl*vec3(.022,.015,.012)*exp(-e*2.);
for(int i=0;i<4;i++){if(uF[i].w<=0.||uOr>.5)continue;vec3 l=normalize(uF[i].xyz-uCam);float a=max(dot(d,l),0.);c+=uFc[i]*uF[i].w*(pow(a,70.)*.009+pow(a,14.)*.0035*(.6+cl)+cl*pow(a,6.)*.014+.0009);}
vec2 g=vec2(az,d.y)*150.;vec2 id=floor(g);float s=h2(id);if(s>.992){vec2 f=fract(g)-.5;c+=exp(-dot(f,f)*90.)*(s-.992)*14.*(.3+uCiel.y*1.6)*smoothstep(.06,.5,e)*(1.-cl)*exp(-uFog*2500.);}
if(uCiel.z>.5){vec3 l=normalize(vec3(-.62,.62,1.));float a=dot(d,l);c+=vec3(1.,.96,.86)*(smoothstep(.99988,.99992,a)*1.6+pow(max(a,0.),900.)*.05)+vec3(.006,.009,.017);}
if(uCrep>0.){float az2=.5+.5*cos(az-.55);vec3 cs=mix(vec3(1.,.36,.10),vec3(.95,.42,.38),clamp(e*6.,0.,1.))*exp(-e*6.5)*(.22+.9*az2*az2);cs+=vec3(.075,.16,.42)*exp(-e*1.1)+vec3(.02,.045,.14);cs*=1.-cl*.25;c=mix(c,c*.4+cs*.62,uCrep);}
if(uDor>0.){float a3=.5+.5*cos(az-.9);c+=uDor*(mix(vec3(1.,.50,.20),vec3(.95,.66,.48),clamp(e*4.,0.,1.))*exp(-e*3.4)*(.30+1.1*a3*a3)+vec3(.16,.24,.42)*(.55+.45*e))*(1.-cl*.12)+uDor*cl*vec3(.55,.30,.20)*exp(-e*1.8)*.5;}
if(uOr>.5){vec2 p=d.xz/(e+.13)*.085;float w=uT*.0016;float n=texture(uN,p*.5+w).r*.52+texture(uN,p*1.15-w*.7).g*.29+texture(uN,p*2.7+w*1.5).b*.19;float m=texture(uN,p*.5+w+vec2(.012,.02)).r*.52+texture(uN,p*1.15-w*.7+vec2(.02,.03)).g*.29+texture(uN,p*2.7+w*1.5+.02).b*.19;
float den=smoothstep(.30,.60,n+.10*exp(-e*3.))*smoothstep(.015,.10,e);float rl=clamp(.55+(n-m)*5.5,.1,1.7);c=mix(c,c*.30+vec3(.0075,.0085,.0125)*rl+uCrep*(vec3(.040,.042,.085)*rl+vec3(.34,.10,.045)*exp(-e*9.)*rl),den*.93);
for(int i=0;i<4;i++){if(uF[i].w<=0.)continue;float a=dot(d,normalize(uF[i].xyz-uCam)),g=1.-a;c+=uFc[i]*uF[i].w*(den*rl*rl*(.0125*exp(-g*34.)+.0021*exp(-g*5.))+.00045*exp(-g*9.)+.00012);}}
c=mix(c,BR*(.5+uFog*240.),clamp(exp(-e*5.)*uFog*900.,0.,.9));
o=vec4(c,1.);}`],
city:[COM+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec4 a;layout(location=3)in vec4 b;
out vec3 vP,vN;out vec2 vU;out float vH;flat out vec2 vS;uniform vec3 uOff;
void main(){vec3 s=vec3(b.x,a.w,b.y),q=v,nn=n;if(abs(b.w-5.)<.1){q.x*=1.-v.y*.98;if(abs(n.x)>.5)nn=normalize(vec3(n.x*s.y,s.x*.5,0.));}if(abs(b.w-8.)<.1)q.xz*=1.-v.y*.96;if(abs(b.w-12.)<.1)q.xz*=1.-v.y*.28;vec3 p=vec3(a.x,a.y,a.z)+q*s+uOff;vP=p;vN=nn;vU=vec2(abs(n.x)>.5?(v.z+.5)*s.z:(v.x+.5)*s.x,v.y*s.y);vH=s.y;vS=b.zw;gl_Position=proj(p);}`,
COM+LIGHTS+`in vec3 vP,vN;in vec2 vU;in float vH;flat in vec2 vS;out vec4 o;uniform sampler2D uN;
uniform float uNeige,uNear,uFl,uNuit;uniform vec3 uAmbN;
void main(){float sd=vS.x,st=vS.y;vec3 al=vec3(.3),em=vec3(0.),N=vN;float y=vU.y;vec3 warm=vec3(1.,.6,.29);
vec3 amb=vec3(.020,.019,.028)+warm*.30*exp(-max(vP.y,0.)*.05);float dC=length(vP-uCam);
if(uNear>.5){amb=uAmbN*(.7+.5*abs(N.z))+lampe(vP,N);amb+=uFl*cone(vP)*max(dot(N,normalize(uCam-vP)),0.)/(dC*dC);}
bool toit=abs(st-5.)<.1||abs(st-12.)<.1||abs(st-8.)<.1;
if(vN.y>.5&&!toit&&uNear<.5){al=mix(vec3(.12),vec3(.72,.76,.84),uNeige);vec3 c=al*(vec3(.03)+uNeige*vec3(.03,.04,.06)+flash(vP,vN,.2)*.6);o=vec4(brume(c,max(dC-60.,0.),.00035),1.);return;}
bool ch=abs(st-10.)<.1;
if(st<2.5||ch){vec2 cs=ch?vec2(2.7,2.9):st<.5?vec2(2.7,3.5):st<1.5?vec2(3.4,3.7):vec2(3.1,3.1);vec2 g=vU/cs,id=floor(g),f=fract(g);vec2 fw=fwidth(g);float av=clamp(max(fw.x,fw.y)*1.7-.35,0.,1.);
vec2 lo=ch?vec2(.3,.3):st<.5?vec2(.3,.18):st<1.5?vec2(.06,.12):vec2(.22,.25),hi=ch?vec2(.7,.74):st<.5?vec2(.7,.86):st<1.5?vec2(.94,.8):vec2(.78,.78);
vec2 mm=smoothstep(lo-fw,lo+fw,f)*(1.-smoothstep(hi-fw,hi+fw,f));float w=mm.x*mm.y;w=mix(w,(hi.x-lo.x)*(hi.y-lo.y),av);
float r=h2(id+sd*917.),r2=h2(id*1.7+sd*311.);float fl=h2(vec2(id.y,sd*77.));
float den=ch?.5:st<.5?.42:st<1.5?.24+.5*step(.72,fl):.36;float lit=mix(step(1.-den,r),den,av);
if(h2(id*2.3+sd*71.)<uNuit*.62)lit*=mix(.0,1.,av*.38);vec3 wc=mix(vec3(1.,.55,.22),vec3(1.,.80,.52),r2);if(st>.5&&st<1.5)wc=mix(vec3(1.,.82,.6),vec3(.62,.85,1.),step(.5,h1(sd*9.1)));
vec2 wp=(f-lo)/(hi-lo);float cur=mix(1.-.5*smoothstep(.28,.16,min(wp.x,1.-wp.x))*step(.4,h2(id+3.))-.25*wp.y,.8,av);
float men=(1.-av)*max(smoothstep(.055,.03,abs(wp.x-.5)),smoothstep(.045,.02,abs(wp.y-.62)));
em=wc*lit*w*cur*(1.-men*.85)*(.35+1.5*r2*r2)*(st<.5?.95:1.1);
al=ch?mix(vec3(.55,.52,.47),vec3(.24,.14,.08),step(3.,y)):st<.5?vec3(.50,.43,.34)*(.85+.3*h1(sd*7.)):st<1.5?vec3(.10,.12,.15):vec3(.30,.25,.23)*(.6+.8*h1(sd*3.));
al*=1.-.55*w*(1.-lit);
if(st<.5){float roof=smoothstep(vH-5.4,vH-5.2,y);al=mix(al,vec3(.10,.115,.14),roof);em*=1.-roof;float band=(1.-av)*smoothstep(.93-fw.y,.97,f.y);al*=1.+.5*band;
float bal=(1.-av)*step(f.y,.2)*step(.5,mod(id.y,3.))*step(1.,id.y)*(1.-roof);al*=1.-bal*(.35+.4*step(.5,fract(vU.x*5.)));em*=1.-bal*.6;
float vol=(1.-av)*mm.y*(smoothstep(.16,.18,f.x)*smoothstep(.29,.27,f.x)+smoothstep(.71,.73,f.x)*smoothstep(.84,.82,f.x))*step(.45,h1(sd*31.));al=mix(al,vec3(.16,.22,.26)*(1.+h1(sd*5.)),vol*.8*(1.-roof));
float up=exp(-fract(y/(vH-5.))*2.1)*step(y,vH-5.);amb+=warm*.95*up*(1.-roof)*(.55+.45*cos(vU.x*2.3));
if(y<3.6){float shop=step(h2(vec2(floor(vU.x/5.4),sd)),.6);float sx=fract(vU.x/5.4);em=vec3(1.,.72,.4)*.95*shop*step(.06,sx)*step(sx,.94)*step(.4,y)*step(y,2.5);if(y>2.5&&shop>.5){vec3 tc=.5+.5*cos(6.28*(h2(vec2(floor(vU.x/5.4),sd+2.))+vec3(0.,.4,.7)));al=mix(tc,vec3(.8),step(.5,fract(vU.x*1.4)))*.6;em=al*.35;}}}
if(ch){em*=1.3;amb+=warm*.10;float pl=(1.-av)*step(3.,y)*smoothstep(.1,.0,fract(y*3.));al*=1.-.5*pl;}
if(st>.5&&st<1.5){float top=smoothstep(vH-3.,vH-2.2,y);vec3 tc=.5+.5*cos(6.28*(h1(sd*5.)+vec3(0.,.33,.67)));em+=top*tc*1.3*step(.45,h1(sd*21.));}
}else if(st<3.5){al=vec3(.34,.32,.30);float j=texture(uN,vP.xy*.09+vP.z*.05).r;al*=.6+.8*j;vec2 g=vec2(vU.x/1.6+.5*mod(floor(vU.y/.7),2.),vU.y/.7);vec2 fw=fwidth(g);al*=1.-.35*(1.-clamp(max(fw.x,fw.y)*2.,0.,1.))*max(smoothstep(.06,.0,fract(g.x)),smoothstep(.1,.0,fract(g.y)));amb+=warm*.12*exp(-abs(y-vH)*.5);}
else if(st<4.5){al=vec3(.36,.38,.42);amb+=vec3(.42,.52,1.)*.42*exp(-y*.028)+vec3(.02);}
else if(st<5.5){al=mix(vec3(.26,.12,.08),vec3(.74,.78,.86),uNeige);amb+=uNeige*vec3(.02,.028,.045);}
else if(st<6.5)al=vec3(.10,.105,.12);
else if(st<7.5){vec2 g=vec2(vU.x/1.9,vU.y/vH);float w=smoothstep(.05,.09,fract(g.x))*smoothstep(.97,.93,fract(g.x))*step(.22,g.y)*step(g.y,.86);al=vec3(.55);em=w*mix(vec3(1.,.66,.34),vec3(1.,.8,.55),h1(floor(g.x)+sd*9.))*1.15;}
else if(st<8.5){al=mix(vec3(.13,.16,.19),vec3(.3,.34,.4),uNeige*.5);amb+=warm*.12;}
else if(st<9.5){al=vec3(.56,.52,.47);amb+=warm*.16;}
else if(st<11.5)al=vec3(.26,.17,.10)*(.7+.6*texture(uN,vec2(vP.x*.03,vP.y*1.3+vP.z*.9)).r);
else if(st<12.5)al=vec3(.10,.115,.14);
else if(st<13.5){al=vec3(.16,.17,.19);vec2 q=abs(vec2(vU.x/1.7-.5,vU.y/2.6-.42));em=vec3(1.,.66,.34)*step(q.x,.3)*step(q.y,.3)*step(.55,h1(sd*3.))*.9*step(.5,-vN.z);}
else if(st<14.5){al=vec3(.05,.06,.065);em=vec3(.012,.014,.017);}
else if(st>19.5){int k=int(st-19.5);al=k==0?vec3(.80,.78,.74):k==1?vec3(.42,.03,.04):k==2?vec3(.46,.33,.20):k==3?vec3(.72,.52,.22):k==4?vec3(.06,.12,.05)*(.6+1.1*texture(uN,vP.xy*.9+vP.z*.7).r):k==5?vec3(.66,.60,.50):k==6?vec3(.86,.85,.82):k==7?vec3(.5,.36,.2):k==8?vec3(.70,.42,.42):vec3(.05,.055,.065);if(k==7)em=vec3(1.,.66,.34)*(.55+.35*step(.08,fract(vU.x/.9))*step(.06,fract(vU.y/1.1)));if(k==6||k==9){vec3 V2=normalize(uCam-vP);float fr=pow(1.-max(dot(N,V2),0.),3.);em+=(uAmbN*.9+vec3(.02,.03,.06)*uCrep*4.)*fr*.6;}}
else{al=vec3(.72,.66,.56);amb+=warm*.75*exp(-y*.05);float w=step(abs(fract(vU.x/4.2)-.5),.12)*step(.25,fract(y/9.))*step(fract(y/9.),.75);em=w*vec3(1.,.6,.28)*.8;}
float ao=1.-.45*exp(-y*.6);if(uNear>.5)ao=1.;vec3 c=al*(amb*ao+flash(vP,N,.35)*(uNear>.5?.10:.55))+em;
float sp=(st>.5&&st<1.5)||(st>13.5&&st<14.5)?.35:.0;c+=sp*flash(vP,normalize(vN+vec3(0.,.25,0.)),0.)*.25;
if(uNear<.5)c=brume(c,max(dC-60.,0.),.00035);
o=vec4(c,1.);}`],
water:[COM+`in vec2 p;out vec3 vP;uniform vec4 uZ;void main(){vP=vec3(mix(uZ.x,uZ.y,p.x*.5+.5),0.,mix(uZ.z,uZ.w,p.y*.5+.5));gl_Position=proj(vP);}`,
COM+LIGHTS+`in vec3 vP;out vec4 o;uniform sampler2D uN,uR;uniform float uT,uTaps;uniform vec3 uB[3];
vec2 onde(vec2 p,vec2 d,float L,float a,float v,float dd){float k=6.2832/L,ph=dot(p,d)*k+uT*v*k;float f=clamp(1.6-dd*.0022*7./L,0.,1.);float s=sin(ph);return d*cos(ph)*(1.+.6*s)*a*f;}
void main(){vec2 q=vP.xz;vec3 v=vP-uCam;float d=length(v);
vec2 s=(texture(uN,q*.0065+vec2(.022,.031)*uT).rg-.5)*.05+(texture(uN,q.yx*.019-vec2(.045,.028)*uT).gb-.5)*.09+(texture(uN,q*.061+vec2(-.08,.095)*uT).br-.5)*.13;
float mo=.55+.9*texture(uN,q*.0031+uT*.0009).a;vec2 w=texture(uN,q*.017+uT*.006).rg*5.;s=s*.72+(onde(q+w,normalize(vec2(.35,-1.)),13.,.030,2.1,d)+onde(q+w.yx,normalize(vec2(-.5,-.9)),7.3,.030,1.7,d)+onde(q-w,normalize(vec2(.9,-.45)),4.1,.028,1.3,d)+onde(q+w*1.7,normalize(vec2(-.95,-.3)),2.3,.022,1.,d))*mo;float ec=0.;for(int i=0;i<3;i++){if(uB[i].z==0.)continue;vec2 b=q-uB[i].xy;float a=-b.x*sign(uB[i].z);if(a>0.){float y=abs(b.y),W=2.5+a*.24;float f=exp(-a*.014);s.y+=sin((y-a*.24)*1.5+uT*2.)*.12*f*smoothstep(4.,0.,abs(y-W));s+=(texture(uN,q*.13+uT*.05).rg-.5)*.3*f*smoothstep(3.4,1.,y);ec+=f*(smoothstep(1.3,.0,abs(y-W))*.5+smoothstep(2.6,.5,y)*exp(-a*.045)*.8)*texture(uN,q*.33-uT*.03).r;}}
float un=smoothstep(20.,260.,d);float c0=uCam.y/d;
vec2 uv=gl_FragCoord.xy/uRes;vec3 r=vec3(0.);float wt=0.;float j=h2(gl_FragCoord.xy+fract(uT)*61.)-.5;
for(float i=0.;i<uTaps;i++){float k=(i-.5*(uTaps-1.)+j)/(.5*uTaps);float w=exp(-k*k*2.2);vec2 u=uv+vec2(s.x*(.12+c0)*uP.x*.8,(s.y*1.1+k*mix(.035,.125,un))*uP.y);
u.y=clamp(u.y,.002,.998);r+=textureLod(uR,u,1.4+un).rgb*w;wt+=w;}r/=wt;
float cs=clamp(c0+.07+s.y*1.4,0.,1.);float F=.02+.98*pow(1.-cs,4.);
vec3 b=vec3(.0025,.0045,.006)+flash(vP,vec3(s.x,1.,s.y),0.)*vec3(.075,.095,.10)*(.6+3.*abs(s.y));
float R0=F*1.25+.015;vec3 V=-v/d;for(int i=0;i<4;i++){if(uF[i].w<=0.)continue;vec3 l=normalize(uF[i].xyz-vP),h=l+V;vec2 m=h.xz/max(h.y,.02)+s*1.5;float g=exp(-dot(m*vec2(3.4,1.),m*vec2(3.4,1.))*13.);b+=uFc[i]*uF[i].w*g*.55*(.3+1.3*smoothstep(.0,.16,abs(s.y)+abs(s.x)*.5));}
vec3 ew=vec3(.10,.085,.075)+flash(vP,vec3(0.,1.,0.),.3)*.35;o=vec4(brume(r*R0+b+ec*ew,d,.00006),1.);}`],
blur:[FS,`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uA;uniform float uC;uniform vec2 uRes;
void main(){if(uC<.9){o=textureLod(uA,uv,0.);return;}vec3 s=vec3(0.);float R=uC*.5;for(int i=0;i<44;i++){float r=sqrt((float(i)+.5)/44.)*R,a=float(i)*2.39996;s+=textureLod(uA,uv+vec2(cos(a),sin(a))*r/uRes,0.).rgb;}o=vec4(s/44.,1.);}`],
star:[COM+`layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec4 c;layout(location=4)in vec4 e;layout(location=5)in vec4 f;layout(location=6)in vec2 g;
uniform float uT,uD,uF0,uS0,uCoc,uGain,uFog;uniform vec2 uWind;uniform vec3 pRx,pRy,pRz;uniform float pF;
out vec2 vL;flat out float vLen,vS,vR;flat out vec3 vC;
vec3 pos(float t){float k=f.x,x=(1.-exp(-k*t))/k,l=t-x;return a.xyz+b.xyz*x+vec3(uWind.x*l*g.y,-f.y/k*l,uWind.y*l*g.y);}
void main(){gl_Position=vec4(2.,2.,2.,1.);float t1=uT-a.w,t0=t1-uD;float c1=min(t1,b.w),c0=max(t0,0.);if(c1<=c0||b.w<=0.)return;
float duty=(c1-c0)/uD,t=.5*(c0+c1),x=t/b.w,I=1.;
if(f.z<.5)I=smoothstep(0.,.05,t)*(1.-smoothstep(.55,1.,x))*(.8+.3*h1(f.w+floor(t*26.)));
else if(f.z<1.5)I=step(.25,x)*step(.86,h1(f.w*3.1+floor(t*15.)))*7.*(1.-smoothstep(.9,1.,x))+.05*(1.-x);
else if(f.z<2.5)I=exp(-x*2.6)*(1.-x)*(.35+1.3*h1(f.w+floor(t*22.)));
else if(f.z<3.5)I=1.-x;else if(f.z>4.5)I=1.;else I=(.6+.6*h1(f.w+floor(t*30.)))*(1.-.5*x);
vec3 col=mix(c.rgb,e.rgb,smoothstep(e.w-.08,e.w+.08,t));float ef=1.;
if(f.z<.5){col=mix(col,vec3(1.,.93,.82)*dot(col,vec3(.5)),exp(-t*7.)*.75);ef=1.-.6*x*x;}
else if(f.z>1.5&&f.z<2.5)col*=mix(vec3(1.05,1.22,1.7),vec3(1.,.52,.28),smoothstep(0.,.7,x));
else if(f.z>3.5&&f.z<4.5)col=mix(col,col*vec3(1.,1.25,2.),exp(-t*3.)*.8);
vec3 A=pos(c0),B=pos(c1);A.y*=uMir;B.y*=uMir;A-=uCam;B-=uCam;
vec3 k0=vec3(dot(pRx,A),dot(pRy,A),dot(pRz,A)),k1=vec3(dot(uRx,B),dot(uRy,B),dot(uRz,B));if(k0.z<1.||k1.z<1.)return;
vec2 s0=k0.xy/k0.z*pF,s1=k1.xy/k1.z*uF0;vec2 D=s1-s0;float L=length(D);vec2 dr=L>1e-4?D/L:vec2(1.,0.);
float sg=length(vec2(uS0,g.x*ef*uF0/k1.z)),R=uCoc*.5;float big=step(1.6,R/sg);float pad=mix(sg*3.2,R+1.5,big);
vec2 nn=vec2(-dr.y,dr.x);vec2 pp=mix(s0,s1,q.x*.5+.5)+dr*q.x*pad+nn*q.y*pad;
gl_Position=vec4(pp/(uRes*.5),0.,1.);vL=vec2((q.x*.5+.5)*L+q.x*pad,q.y*pad);vLen=max(L,.01);vS=sg;vR=big*R;
vC=col*c.w*I*duty*uGain*uF0*uF0/(k1.z*k1.z)*exp(-k1.z*uFog);}`,
`#version 300 es
precision highp float;in vec2 vL;flat in float vLen,vS,vR;flat in vec3 vC;out vec4 o;
float er(float x){return tanh(1.2*x);}
void main(){float i;if(vR>0.){float x=max(abs(vL.x-vLen*.5)-vLen*.5,0.);float d=length(vec2(x,vL.y));i=smoothstep(vR+1.,vR-1.,d)*(.8+.45*smoothstep(vR*.75,vR,d))/(3.1416*vR*vR+2.*vR*vLen);}
else{float k=.7071/vS;i=exp(-vL.y*vL.y*k*k)*.3989/vS*.5*(er(vL.x*k)-er((vL.x-vLen)*k))/vLen;}o=vec4(vC*i,0.);}`],
lamp:[COM+`layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec4 c;uniform float uT,uF0,uS0,uCoc,uN2,uFog,uRoue;
out vec2 vL;flat out float vS,vR,vK;flat out vec3 vC;
void main(){vec3 p=a.xyz;if(a.w>.5&&a.w<1.5){float t=c.z+uT*c.x;p.xy+=vec2(cos(t),sin(t))*c.y;}else if(a.w>1.5&&a.w<2.5){p.x=mod(p.x+uT*c.x+c.y,2.*c.y)-c.y;}
p.y*=uMir;p-=uCam;vec3 k=vec3(dot(uRx,p),dot(uRy,p),dot(uRz,p));gl_Position=vec4(2.,2.,2.,1.);if(k.z<1.)return;
float R=uCoc*.5;vS=length(vec2(uS0,.12*uF0/k.z));vR=R/vS>1.6?R:0.;vK=smoothstep(5.,18.,uN2);
float fl=b.w*uF0*uF0/(k.z*k.z)*exp(-k.z*uFog);if(a.w>.5&&a.w<1.5)fl*=uRoue;if(a.w>2.5){float q=max(cos(uT*c.x),0.);fl*=.02+pow(q,220.);}float pad=vR>0.?R+1.5:vS*4.+vK*uS0*clamp(sqrt(fl)*1.5,0.,46.);
gl_Position=vec4((k.xy/k.z*uF0+q*pad)/(uRes*.5),0.,1.);vL=q*pad;vC=b.rgb*fl;}`,
`#version 300 es
precision highp float;in vec2 vL;flat in float vS,vR,vK;flat in vec3 vC;out vec4 o;
void main(){float d=length(vL),i;if(vR>0.){i=smoothstep(vR+1.,vR-1.,d)*(.8+.45*smoothstep(vR*.75,vR,d))/(3.1416*vR*vR);}
else{i=exp(-d*d*.5/(vS*vS))/(6.283*vS*vS);float a=atan(vL.y,vL.x);float ray=pow(abs(cos(a*9.)),60.);i+=vK*ray*.006/(1.+pow(d/vS,1.7))*step(vS,d)*.6;}
o=vec4(vC*i,0.);}`],
eclair:[COM+`layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec4 c;uniform float uT,uD,uF0,uS0,uCoc,uG,uFog;out vec2 vL;flat out float vLen,vS,vR;flat out vec3 vC;
void main(){gl_Position=vec4(2.,2.,2.,1.);float t1=uT-c.x,t0=t1-uD;if(t1<=0.||t0>.9)return;float E=0.;for(float k=0.;k<5.;k++){if(k>=c.y||(c.w>.5&&k>.5))break;float s=k*c.z;if(t1<=s)break;E+=(exp(-max(t0-s,0.)/.045)-exp(-(t1-s)/.045))*(k<.5?1.:.55+.4*h1(c.x+k));}E*=.045/uD;if(E<1e-6)return;
vec3 A=a.xyz,B=b.xyz;A.y*=uMir;B.y*=uMir;A-=uCam;B-=uCam;vec3 m=vec3(dot(uRx,A),dot(uRy,A),dot(uRz,A)),n=vec3(dot(uRx,B),dot(uRy,B),dot(uRz,B));if(m.z<1.||n.z<1.)return;vec2 s0=m.xy/m.z*uF0,s1=n.xy/n.z*uF0,D=s1-s0;float L=length(D);if(L<1e-3)return;vec2 dr=D/L,nn=vec2(-dr.y,dr.x);
float sg=length(vec2(uS0,a.w*uF0/n.z)),R=uCoc*.5,big=step(1.6,R/sg),pad=mix(sg*3.2,R+1.5,big);vec2 pp=mix(s0,s1,q.x*.5+.5)+dr*q.x*pad+nn*q.y*pad;gl_Position=vec4(pp/(uRes*.5),0.,1.);vL=vec2((q.x*.5+.5)*L+q.x*pad,q.y*pad);vLen=L;vS=sg;vR=big*R;vC=mix(vec3(.80,.87,1.),vec3(.72,.66,1.),c.w)*b.w*E*uG*L*exp(-n.z*uFog);}`,
''],
smoke:[COM+`layout(location=0)in vec2 q;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in float s;out vec2 vL;flat out vec4 vC;flat out float vS;uniform vec4 uF[4];flat out vec3 vD;
void main(){vec4 c=proj(a.xyz);{vec3 l=uF[0].xyz-a.xyz;float k=length(l)+1.;vD=vec3(dot(l,uRx)/k,dot(l,uRy)/k,clamp(uF[0].w*1.4,0.,1.)*exp(-k*.006));}vL=q;vC=b;vS=s;if(c.w<1.){gl_Position=vec4(2.);return;}gl_Position=vec4(c.xy+q*a.w*uP,0.,c.w);}`,
`#version 300 es
precision highp float;in vec2 vL;flat in vec4 vC;flat in float vS;flat in vec3 vD;out vec4 o;uniform sampler2D uN;
void main(){float d=length(vL);if(d>1.)discard;float n=texture(uN,vL*.16+vS).r*.62+texture(uN,vL*.41+vS*1.7).g*.38;
float a=vC.w*smoothstep(1.,.15,d)*smoothstep(.28,.72,n+.18*(1.-d));vec2 dv=vD.xy*.035;float n2=texture(uN,vL*.16+vS+dv).r*.62+texture(uN,vL*.41+vS*1.7+dv*2.).g*.38;float re=clamp(1.+(n-n2)*5.*vD.z+dot(vL,vD.xy)*.55*vD.z,.15,2.4);o=vec4(vC.rgb*a*(.6+.8*n)*re,a*.55);}`],
terr:[COM+`layout(location=0)in vec3 v;layout(location=1)in vec3 n;out vec3 vP,vN;void main(){vP=v;vN=n;gl_Position=proj(v);}`,
COM+LIGHTS+`in vec3 vP,vN;out vec4 o;uniform sampler2D uN;uniform float uNeige;
void main(){vec3 N=normalize(vN);float n=texture(uN,vP.xz*.004).r+.5*texture(uN,vP.xz*.021).g;float sn=smoothstep(.42,.62,N.y+n*.22-.12)*smoothstep(-60.,90.,vP.y+n*80.)*uNeige;
vec3 al=mix(vec3(.10,.095,.10)*(.6+n*.6),vec3(.74,.79,.88),sn);if(uNeige<.5)al=vec3(.055,.07,.045)*(.5+n);
vec3 moon=vec3(.055,.068,.10)*max(dot(N,normalize(vec3(-.62,.62,-.35))),0.)*(.25+uNeige);
vec3 c=al*(moon+vec3(.007,.008,.014)+vec3(.10,.06,.035)*exp(-vP.y*.012)+flash(vP,N,.1)*.9);o=vec4(brume(c,length(vP-uCam),.00009),1.);}`],
sol:[COM+`in vec2 p;out vec3 vP;uniform vec4 uZ;uniform float uY;void main(){vP=vec3(mix(uZ.x,uZ.y,p.x*.5+.5),uY,mix(uZ.z,uZ.w,p.y*.5+.5));gl_Position=proj(vP);}`,
COM+LIGHTS+`in vec3 vP;out vec4 o;uniform sampler2D uN,uR;uniform float uTy,uWet,uT,uNs,uFl;uniform vec3 uAmbN;uniform vec2 uO[32];
void main(){vec3 v=vP-uCam;float d=length(v);vec3 N=vec3(0.,1.,0.);vec3 al=vec3(.3);float n=texture(uN,vP.xz*.11).r,n2=texture(uN,vP.xz*.9).g;vec3 amb=uAmbN+(uNs<-.5?vec3(0.):lampe(vP,N));bool loin=uNs<-.5;
if(uTy<.5){vec2 g=vP.xz*vec2(1.7,2.4);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g),fw=fwidth(g);float av=clamp(max(fw.x,fw.y)*1.6-.2,0.,1.);float j=max(smoothstep(.05+fw.x,.02,f.x),smoothstep(.06+fw.y,.02,f.y));al=vec3(.34,.32,.30)*(.72+.5*h2(floor(g)))*(1.-.6*j*(1.-av));}
else if(uTy<1.5){al=vec3(.74,.79,.88)*(.8+.3*n);N=normalize(vec3(n-.5,1.6,n2-.5));if(loin){amb=vec3(.030,.034,.05)+vec3(1.,.6,.3)*.10*smoothstep(.45,.75,texture(uN,vP.xz*.006).r);}}
else if(uTy<2.5){vec2 g=vP.xz*vec2(.35,6.);float j=smoothstep(.08,.02,fract(g.y));al=vec3(.34,.25,.17)*(.7+.5*texture(uN,vec2(vP.x*.05,floor(g.y)*.37)).r)*(1.-.5*j*clamp(1.6-fwidth(g.y)*2.,0.,1.));}
else if(uTy>3.5){float br=texture(uN,vP.xz*2.7).b;al=vec3(.085,.15,.045)*(.45+.8*n+.5*br);N=normalize(vec3(n2-.5,2.2,br-.5));if(loin)amb=vec3(.03,.035,.03);}
else{al=vec3(.17,.17,.18)*(.7+.5*n);if(loin){amb=vec3(1.,.6,.3)*.22*smoothstep(.95,.35,abs(fract(vP.z/30.-.15)-.5)*2.)+.01;}}
if(loin){vec3 c=al*(amb+flash(vP,N,.2)*.5);o=vec4(brume(c,max(d-60.,0.),.00035),1.);return;}
float li=0.;for(int i=-3;i<4;i++){vec2 q=vP.xz-vec2(float(i)*16.,12.);li+=1./(1.+dot(q,q)*.09);}if(uTy>3.5||uL[0].w!=0.)li=.3;
float ao=1.;for(int i=0;i<32;i++){if(float(i)>=uNs)break;vec2 q=vP.xz-uO[i];ao*=1.-.72*exp(-dot(q,q)*9.);}
vec3 fs=vec3(0.);for(int k=0;k<2;k++){vec3 l=uF[k].xyz-vP;float dl=length(l);l/=dl;float om=1.;vec2 lh=normalize(l.xz);float tl=1.72*length(l.xz)/max(l.y,.05);for(int i=0;i<32;i++){if(float(i)>=uNs)break;vec2 q=vP.xz-uO[i];float s=-dot(q,lh);if(s<-.25||s>tl)continue;float w=abs(q.x*lh.y-q.y*lh.x);om*=1.-.85*smoothstep(.17+s*.05,.06,w)*smoothstep(tl,tl*.55,s);}fs+=uFc[k]*uF[k].w*max(l.y,0.)/(1.+dl*dl*2e-5)*om*1.5;}for(int k=2;k<4;k++){vec3 l=uF[k].xyz-vP;float dl=length(l);fs+=uFc[k]*uF[k].w*max(l.y/dl,0.)/(1.+dl*dl*2e-5);}fs+=uCrep*vec3(.13,.165,.30)*6.;
vec3 c=al*(amb*(.55+1.5*li)+fs*.13+uFl*cone(vP)*max(dot(N,normalize(-v)),0.)/(d*d))*ao;
if(uWet>0.){float fl=uTy>.5&&uTy<1.5?0.:smoothstep(.62-uWet*.30,.72-uWet*.22,n*.75+texture(uN,vP.xz*.035).b*.35);float gl=mix(.42,1.,fl)*uWet;
vec2 sl=(texture(uN,vP.xz*.5+uT*.05).rg-.5)*mix(.12,.012,fl);vec2 uv=gl_FragCoord.xy/uRes;vec3 r=vec3(0.);float w=0.,jt=h2(gl_FragCoord.xy+fract(uT)*31.)-.5;
for(int i=0;i<7;i++){float k=(float(i)-3.+jt)/3.5,a=exp(-k*k*2.);r+=textureLod(uR,clamp(uv+vec2(sl.x*.4,sl.y+k*mix(.10,.012,fl))*uP.y*.5,.002,.998),mix(3.,1.,fl)).rgb*a;w+=a;}r/=w;
float cs=clamp(-v.y/d,0.,1.);float F=.03+.97*pow(1.-cs,mix(5.,4.,fl));c=c*(1.-.45*gl)+r*F*gl*1.25*ao;}
o=vec4(c,1.);}`],
part:[COM+`layout(location=0)in vec3 v;layout(location=2)in vec4 a;layout(location=3)in vec4 b;layout(location=4)in vec4 c;out vec3 vP,vN;flat out vec4 vC;
void main(){vec3 d=b.xyz-a.xyz;float l=length(d);vec3 y=l>.02?d/l:vec3(0.,1.,0.);vec3 x=normalize(abs(y.y)>.95?cross(vec3(0.,0.,1.),y):cross(vec3(0.,1.,0.),y)),z=cross(x,y);bool h=v.y>0.;
vec3 n=x*v.x+y*v.y+z*v.z;vec3 p=(h?b.xyz:a.xyz)+n*(h?b.w:a.w);vP=p;vN=n;vC=c;gl_Position=proj(p);}`,
COM+LIGHTS+`in vec3 vP,vN;flat in vec4 vC;out vec4 o;uniform sampler2D uN;uniform vec3 uAmbN;uniform float uFk,uFl;
void main(){vec3 N=normalize(vN),al=vC.rgb;float f=vC.w;vec3 V=uCam-vP;float d=length(V);V/=d;if(f>.5&&f<1.5){o=vec4(al*2.6,1.);return;}
if(f>1.5&&f<2.5){float n=texture(uN,vP.xy*.33+vP.z*.21).r,n2=texture(uN,vP.zy*1.1+vP.x*.4).g;al*=.35+1.3*n*n2*1.6;N=normalize(N+vec3(n-.5,n2-.5,n-n2)*1.3);}
if(f>10.){float an=f-20.;vec3 F=vec3(sin(an),0.,cos(an)),R=vec3(cos(an),0.,-sin(an));float u=dot(N,R),w=dot(N,F),y=N.y;if(w>0.){al=mix(al,vec3(.9),smoothstep(.13,.09,length(vec2(abs(u)-.34,(y-.10)*.8)))*.75);al=mix(al,vec3(.05,.03,.03),smoothstep(.085,.05,length(vec2(abs(u)-.34,y-.10))));
al=mix(al,al*.45,smoothstep(.035,.015,abs(y-.27-.05*cos(abs(u)*6.-2.)))*smoothstep(.17,.13,abs(abs(u)-.34)));float my=-.34-.10*(1.-u*u*9.);al=mix(al,vec3(.50,.13,.12),smoothstep(.05,.025,abs(y-my))*smoothstep(.31,.26,abs(u)));al*=mix(vec3(1.),vec3(1.12,.85,.8),.6*smoothstep(.2,.05,length(vec2(abs(u)-.48,y+.14))));al*=1.+.14*smoothstep(.13,.02,abs(u))*smoothstep(.22,.0,abs(y+.08));}}
vec3 c=al*((uAmbN+lampe(vP,N))*(.62+.55*N.y+.25*max(-N.z,0.))+flash(vP,N,.25)*uFk+uFl*cone(vP)*(.12+max(dot(N,V),0.))/(d*d));
float rim=pow(1.-max(dot(N,V),0.),3.);c+=rim*(flash(vP,-V,.6)*uFk*.30+uAmbN*.25)*(.3+al);if(uFk>.2)c=brume(c,max(d-60.,0.),.00035);o=vec4(c,1.);}`],
hum:[COM+`layout(location=0)in vec3 a;layout(location=1)in vec2 an;layout(location=2)in vec3 b;layout(location=3)in vec2 bn;layout(location=4)in vec2 t;layout(location=5)in vec4 bo;layout(location=6)in vec4 bp;uniform vec4 uBr[22],uBd[22];uniform float uDq;uniform vec3 uPo;uniform float uAn,uHt,uMx;out vec3 vP,vN;out vec2 vT;flat out vec3 vFw;
vec3 tq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 oc(vec2 e){vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);if(n.y<0.){vec2 q=n.xz;n.xz=(1.-abs(q.yx))*vec2(q.x>=0.?1.:-1.,q.y>=0.?1.:-1.);}return normalize(n);}
void main(){vec3 p=mix(a,b,uMx)*(32767./12000.)*uHt,n=mix(oc(an),oc(bn),uMx);if(uDq>.5){ivec4 k=ivec4(bo+.5);vec4 r0=uBr[k.x],r=r0*bp.x,e=uBd[k.x]*bp.x;float s;s=dot(r0,uBr[k.y])<0.?-bp.y:bp.y;r+=uBr[k.y]*s;e+=uBd[k.y]*s;s=dot(r0,uBr[k.z])<0.?-bp.z:bp.z;r+=uBr[k.z]*s;e+=uBd[k.z]*s;s=dot(r0,uBr[k.w])<0.?-bp.w:bp.w;r+=uBr[k.w]*s;e+=uBd[k.w]*s;float l=1./length(r);r*=l;e*=l;p=tq(r,p)+2.*(r.w*e.xyz-e.w*r.xyz+cross(r.xyz,e.xyz));n=tq(r,n);}float c=cos(uAn),s=sin(uAn);vP=uPo+vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);vN=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);vT=t;vFw=vec3(s,0.,c);gl_Position=proj(vP);}`,
COM+LIGHTS+`in vec3 vP,vN;in vec2 vT;flat in vec3 vFw;out vec4 o;uniform sampler2D uA,uTe,uRl,uCh,uCo;uniform vec3 uAmbN;uniform float uFk,uFl,uSil,uVo,uHd;
void main(){vec4 t;vec2 gx=dFdx(vT),gy=dFdy(vT),uh=vec2(0.);if(uHd>.5){vec2 k=vT.x>.3334?vec2(1.5,1.):vec2(3.,2.);gx*=k;gy*=k;if(vT.x>.3334){uh=vec2((vT.x-.33333)*1.5,vT.y);t=vec4(textureGrad(uTe,uh,gx,gy).rgb,1.);}else if(vT.y<.5)t=vec4(textureGrad(uCo,vT*k,gx,gy).rgb,1.);else t=textureGrad(uCh,vec2(vT.x*3.,vT.y*2.-1.),gx,gy);}else t=texture(uA,vT);if(t.a<.42)discard;bool vo=t.a<.9&&vT.y<.5&&vT.x<.333;if(vo!=(uVo>.5))discard;vec3 N=normalize(vN),V=uCam-vP;float d=length(V);V/=d;if(dot(N,V)<-.15&&vT.x<.333)N=-N;
bool te=vT.x>.3334;float oeil=0.;if(uHd>.5&&te){vec3 dx=dFdx(vP),dy=dFdy(vP),p2=cross(dy,N),p1=cross(N,dx);vec3 T=p2*gx.x+p1*gy.x,B=p2*gx.y+p1*gy.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));vec3 nm=textureGrad(uRl,uh,gx,gy).xyz*2.-1.;nm.xy*=.85;oeil=step(.80,uh.y)*step(.18,uh.x)*step(uh.x,.36);if(oeil<.5)N=normalize(T*iv*nm.x-B*iv*nm.y+N*max(nm.z,.3));}
vec3 al=pow(t.rgb,vec3(2.2))*1.15;float pe=te?smoothstep(.02,.12,t.r-t.b):0.;
float nl=max(dot(N,V),0.);float w=te?.35:.1;vec3 sss=pe*vec3(.16,.035,.015);
vec3 fl=flash(vP,N,te?.45:.25)*uFk;vec3 c=al*((uAmbN+lampe(vP,N))*(.62+.55*N.y+.25*max(-N.z,0.))+fl+uFl*cone(vP)*(.07+(nl+w)/(1.+w))/(d*d));
c+=sss*(uFl*cone(vP)*pow(1.-nl,2.)*.8/(d*d)+fl*.5);
float gl=te?mix(.18,.5,step(t.r+t.g+t.b,.0)):.06;vec3 H=V;float sp=pow(max(dot(N,normalize(V+vec3(0.,.12,0.))),0.),te?28.:12.)*gl;c+=sp*uFl*cone(vP)/(d*d)*.35;
for(int i=0;i<2;i++){vec3 L=normalize(uF[i].xyz-vP);float s2=pow(max(dot(N,normalize(L+V)),0.),te?34.:14.)*(te?.5:.16);c+=uFc[i]*uF[i].w*s2*uFk*1.3;}
if(oeil>.5){vec3 L=normalize(V+vec3(.10,.16,0.));c+=pow(max(dot(N,L),0.),420.)*(uAmbN*5.+uFl*cone(vP)/(d*d)*1.6);}
float rim=pow(1.-nl,3.);c+=rim*(flash(vP,-V,.6)*uFk*.42+uAmbN*.22)*(.25+al);o=vec4(c*uSil,uVo>.5?.30:1.);}`],
bille:[COM+`in vec2 p;uniform vec4 uBi;out vec2 vL;void main(){vec3 c=uBi.xyz+(uRx*p.x+uRy*p.y)*uBi.w*1.02;vL=p*1.02;gl_Position=proj(c);}`,
COM+LIGHTS+`in vec2 vL;out vec4 o;uniform sampler2D uA;uniform float uW,uFl;void main(){float r=dot(vL,vL);if(r>1.)discard;float z=sqrt(1.-r);vec2 k=vL*(1.-.38*z);vec2 u=.5-k*vec2(.47*uRes.y/uRes.x,.47)*1.05;vec3 c=textureLod(uA,clamp(u,.01,.99),.6).rgb/max(uW,1e-5);float F=.04+.9*pow(1.-z,4.);c=c*(1.-F)*mix(1.,.35,smoothstep(.75,1.,r))+F*(vec3(.04,.03,.028)+flash(vec3(0.,20.,0.),vec3(0.,1.,0.),1.)*.06);c+=exp(-dot(vL-vec2(-.35,.45),vL-vec2(-.35,.45))*60.)*(.35+uFl*.02);o=vec4(c,1.);}`],
nblur:[FS,`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uA;uniform float uC;uniform vec2 uRes;
void main(){if(uC<1.2){o=textureLod(uA,uv,0.);return;}vec4 s=vec4(0.);float R=uC*.5;for(int i=0;i<30;i++){float r=sqrt((float(i)+.5)/30.)*R,a=float(i)*2.39996;s+=textureLod(uA,uv+vec2(cos(a),sin(a))*r/uRes,0.);}o=s/30.;}`],
chute:[COM+`layout(location=0)in vec2 q;uniform vec3 uPv;uniform float uT,uD,uF0,uS0,uCk,uDi,uFl,uSn,uI;uniform vec4 uF[4];uniform vec3 uFc[4];out vec2 vL;flat out float vR,vLen;flat out vec3 vC;
void main(){float i=float(gl_InstanceID);vec3 B=vec3(26.,15.,26.),r=vec3(h1(i+.3),h1(i*1.7+4.1),h1(i*2.3+9.7));vec3 sw=uSn*vec3(sin(uT*.9+i),0.,cos(uT*.7+i*2.))*.35;
vec3 p1=mod(r*B+uPv*uT,B)-B*.5+vec3(uCam.x,uCam.y,uCam.z+14.2)+sw,p0=p1-uPv*uD;gl_Position=vec4(2.,2.,2.,1.);p1-=uCam;p0-=uCam;vec3 a=vec3(dot(uRx,p0),dot(uRy,p0),dot(uRz,p0)),b=vec3(dot(uRx,p1),dot(uRy,p1),dot(uRz,p1));if(a.z<1.2||b.z<1.2)return;
vec2 s0=a.xy/a.z*uF0,s1=b.xy/b.z*uF0,D=s1-s0;float L=length(D);vec2 dr=L>1e-3?D/L:vec2(0.,1.);float R=max(max(uS0,mix(.0016,.011,uSn)*uF0/b.z),abs(1./b.z-uDi)*uCk*.5);vec2 nn=vec2(-dr.y,dr.x);vec2 pp=mix(s0,s1,q.x*.5+.5)+(dr*q.x+nn*q.y)*(R+1.);
gl_Position=vec4(pp/(uRes*.5),0.,1.);vL=vec2((q.x*.5+.5)*L+q.x*(R+1.),q.y*(R+1.));vR=R;vLen=L;vec3 li=vec3(.05,.036,.028);for(int k=0;k<4;k++)li+=uFc[k]*uF[k].w*.05;li+=uFl/(b.z*b.z)*.5;
float A=mix(.000012,.00022,uSn)*uF0*uF0/(b.z*b.z);vC=li*A*uI/(3.14*R*R+2.*R*L);}`,`#version 300 es
precision highp float;in vec2 vL;flat in float vR,vLen;flat in vec3 vC;out vec4 o;void main(){float x=max(abs(vL.x-vLen*.5)-vLen*.5,0.);o=vec4(vC*smoothstep(vR+.8,vR-.8,length(vec2(x,vL.y))),0.);}`],
copy:[FS,`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uA;uniform float uW;void main(){o=vec4(min(max(textureLod(uA,uv,0.).rgb*uW,0.),vec3(30000.)),1.);}`],
sensor:[FS,`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uA,uB;uniform float uW,uW2;void main(){o=vec4(min(max((textureLod(uA,uv,0.).rgb+textureLod(uB,uv,0.).rgb*uW2)*uW,0.),vec3(30000.)),1.);}`],
raw:[FS,`#version 300 es
precision highp float;`+DEV+`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform vec4 uR;uniform float uIso,uSeed,uClip,uHot,uV,uNr,uMou;uniform vec2 uRes;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 gs(vec2 p,float s){vec3 a=vec3(h(vec3(p,s)),h(vec3(p,s+7.)),h(vec3(p,s+13.))),b=vec3(h(vec3(p,s+19.)),h(vec3(p,s+23.)),h(vec3(p,s+29.)));return sqrt(-2.*log(a+1e-5))*cos(6.283*b);}
void main(){vec2 u=uR.xy+uv*uR.zw;vec3 c=mix(textureLod(uA,u,0.).rgb,lod(uA,u,.8),uNr*.45);vec2 q=uv-.5;c=mix(c,lod(uA,u,1.4),clamp(uMou*(.06+dot(q,q)*1.9),0.,1.));c+=bloom(uA,u);if(uDrop>0.){vec3 g=goutte(uv);c=mix(c,lod(uA,u+g.xy*uR.zw,5.)*1.15,g.z*.62);}c*=1.-uV*dot(q,q)*1.3;
vec2 px=floor(uv*uRes);vec3 g=gs(px,uSeed);float gl=g.x*.6+g.y*.8;g=mix(g,vec3(gl),.55);
c+=g*sqrt(c*uIso*6e-7+pow(uIso*1.8e-6,2.)*1.3)*(1.-uNr*.62);
if(uHot>0.){float r=h(vec3(floor(px/1.6),5.));if(r>1.-uHot)c+=.7*vec3(h(vec3(px,2.)),h(vec3(px,3.)),h(vec3(px,4.)));}
o=vec4(clamp(c,0.,uClip),1.);}`],
dev:[FS,`#version 300 es
precision highp float;`+DEV+`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform float uRot,uZoo,uGra,uVi,uAs;void main(){vec2 q=(uv-.5)*vec2(uAs,1.);float a=uRot*.01745;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q/vec2(uAs,1.)/max(uZoo,1.)+.5;vec3 c=textureLod(uA,clamp(q,0.,1.),0.).rgb;c*=exp2(-uGra*smoothstep(.35,1.,uv.y));c*=1.-uVi*dot(uv-.5,uv-.5)*1.6;o=vec4(dev(c),1.);}`],
live:[FS,`#version 300 es
precision highp float;`+DEV+`in vec2 uv;out vec4 o;uniform sampler2D uA;uniform vec4 uR;uniform float uDim,uBlack,uPeak,uV,uBar;uniform vec2 uRes;
void main(){vec2 u=uv;if(uBar>0.){vec2 b=(uv-uR.xy)/uR.zw-.5;u=uR.xy+(.5+b*(1.-uBar+uBar*dot(b,b)*2.6))*uR.zw;}vec3 c=textureLod(uA,u,0.).rgb+bloom(uA,u);if(uBar>0.)c=mix(c,lod(uA,u,1.6),.5)*vec3(1.03,1.,.90);vec2 q=(uv-uR.xy)/uR.zw;bool in_=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.;
if(in_&&uDrop>0.){vec3 g=goutte(q);c=mix(c,lod(uA,u+g.xy*uR.zw,5.)*1.15,g.z*.62);}
if(in_)c*=1.-uV*dot(q-.5,q-.5)*1.3;
if(uPeak>0.&&in_){vec2 e=1./uRes;vec3 l=textureLod(uA,u+vec2(e.x,0.),0.).rgb-textureLod(uA,u-vec2(e.x,0.),0.).rgb,m=textureLod(uA,u+vec2(0.,e.y),0.).rgb-textureLod(uA,u-vec2(0.,e.y),0.).rgb;if(length(l)+length(m)>.9)c=vec3(3.,.02,.05);}
c=dev(c);if(in_)c*=1.-uBlack;else c*=uDim;o=vec4(c,1.);}`],
meter:[FS,`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uA;uniform vec4 uR;uniform float uW;void main(){vec3 c=textureLod(uA,uR.xy+uv*uR.zw,4.).rgb/uW;float l=dot(c,vec3(.3,.59,.11));o=vec4(clamp((log2(l+1e-6)+12.)/24.,0.,1.));}`]
};
SRC.eclair[1]=SRC.star[1];
function prog(k){const [v,f]=SRC[k],p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(k+': '+gl.getShaderInfoLog(o));gl.attachShader(p,o);}
  if(k==='sky'||k in {water:1,blur:1,sol:1,nblur:1,bille:1,copy:1,sensor:1,raw:1,dev:1,live:1,meter:1})gl.bindAttribLocation(p,0,'p');
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+': '+gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');u[nm]=[gl.getUniformLocation(p,a.name),a.type];}
  return {p,u};}
let cur;
function use(k,o){cur=P[k];gl.useProgram(cur.p);set(o);}
function set(o){for(const n in o){const e=cur.u[n],v=o[n];if(!e||v===undefined||v===null)continue;switch(e[1]){case gl.FLOAT:gl.uniform1f(e[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(e[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(e[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(e[0],v);break;}}}
function tex(n,t,i){const e=cur.u[n];if(!e)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(e[0],i);}
function target(w,h,mip,depth,byte){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const lv=mip?Math.floor(Math.log2(Math.max(w,h)))+1:1;
  gl.texStorage2D(gl.TEXTURE_2D,lv,byte?gl.RGBA8:gl.RGBA16F,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);let d;
  if(depth){d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);}
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cible de rendu HDR refusée');
  return {t,f,w,h,d};}
function free(r){if(r){gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f);r.d&&gl.deleteRenderbuffer(r.d);}}
function mips(r){gl.bindTexture(gl.TEXTURE_2D,r.t);gl.generateMipmap(gl.TEXTURE_2D);}
function to(r){gl.bindFramebuffer(gl.FRAMEBUFFER,r?r.f:null);gl.viewport(0,0,r?r.w:gl.canvas.width,r?r.h:gl.canvas.height);}
function full(){gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}

let rs=7;const R=()=>{rs=(rs*16807)%2147483647;return rs/2147483647;};
function noise(){const n=256,d=new Uint8Array(n*n*4);for(let c=0;c<4;c++){const a=new Float32Array(n*n);let amp=1;for(let s=8;s<=64;s*=2){const g=Array.from({length:s*s},R);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const fx=x*s/n,fy=y*s/n,ix=fx|0,iy=fy|0;let u=fx-ix,v=fy-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);const i1=(ix+1)%s,j1=(iy+1)%s;
    a[y*n+x]+=amp*((g[iy*s+ix]*(1-u)+g[iy*s+i1]*u)*(1-v)+(g[j1*s+ix]*(1-u)+g[j1*s+i1]*u)*v);}amp*=.5;}
  for(let i=0;i<n*n;i++)d[i*4+c]=Math.max(0,Math.min(255,((a[i]/1.875-.5)*1.5+.5)*255));}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t;}

function inst(data,layout,stride,mesh,dyn){const v=gl.createVertexArray();gl.bindVertexArray(v);mesh();const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);let o=0;
  for(const [loc,n] of layout){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,stride*4,o*4);gl.vertexAttribDivisor(loc,1);o+=n;}return {v,b};}
const NE=9000;let dron,ecl,eh=0;function viderCiel(){fin.fill(-1e9);gl.bindBuffer(gl.ARRAY_BUFFER,ring.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(MAX*FL));gl.bindBuffer(gl.ARRAY_BUFFER,ecl.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(NE*12));}function addEclair(a){let n=a.length/12,o=0;gl.bindBuffer(gl.ARRAY_BUFFER,ecl.b);while(n>0){const k=Math.min(n,NE-eh);gl.bufferSubData(gl.ARRAY_BUFFER,eh*48,a,o*12,k*12);eh=(eh+k)%NE;o+=k;n-=k;}}
const BA=[[2,4],[3,4]],PA=[[2,4],[3,4],[4,4]];
function lieu(o){if(LI)for(const k of['c','l','p','nc','np','mo',...LI.bat.map((_,i)=>'b'+i),'t'])if(LI[k]){gl.deleteBuffer(LI[k].b);gl.deleteVertexArray(LI[k].v);}
  const F=a=>new Float32Array(a),mk=(a,la,st,me)=>a.length?{...inst(F(a),la,st,me),n:a.length/st}:null;LI={o,bat:o.bat,c:mk(o.b,BA,8,mc),l:mk(o.l,[[1,4],[2,4],[3,4]],12,mq),p:mk(o.p,PA,12,mp),nc:mk(o.nb,BA,8,mc),mo:mk(o.mo||[],BA,8,mc),np:mk(o.np,PA,12,mp)};
  o.bat.forEach((b,i)=>LI['b'+i]=mk(b.b,BA,8,mc));if(o.terr){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,o.terr.v,gl.STATIC_DRAW);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}LI.t={v,b,n:o.terr.v.length/6};}}
function init(canvas,mobile){gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('WebGL 2 indisponible');
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('Rendu HDR indisponible');
  if(mobile)MAX=46080;MAX=Math.ceil(MAX/BL)*BL;fin=new Float64Array(MAX/BL).fill(-1e9);
  for(const k in SRC)P[k]=prog(k);
  const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  mq=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);};
  quad=gl.createVertexArray();gl.bindVertexArray(quad);mq();
  const cu=[];for(const [n,a,b] of[[[0,0,-1],[1,0,0],[0,1,0]],[[0,0,1],[1,0,0],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,1]]])for(const [s,t] of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])cu.push(...[0,1,2].map(i=>(n[i]+a[i]*s+b[i]*t)*.5+(i===1?.5:0)),...n);
  const cb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cu),gl.STATIC_DRAW);
  mc=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,cb);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);}};
  noiseTex=noise();
  // capsule : deux demi-sphères reliées par un anneau, étirée entre deux points
  const sp=[],U=10,M=4;const S=(i,j,h)=>{const a=i/U*6.28319,e=j/M*1.5708,c=Math.cos(e);return[Math.cos(a)*c,h*Math.max(Math.sin(e),1e-4),Math.sin(a)*c];};
  for(const h of[-1,1])for(let j=0;j<M;j++)for(let i=0;i<U;i++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])sp.push(...S(i+a,j+b,h));
  for(let i=0;i<U;i++)for(const[a,h]of[[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]])sp.push(...S(i+a,0,h));NP=sp.length/3;
  const sb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sp),gl.STATIC_DRAW);mp=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);};
  gensBuf=inst(new Float32Array(900*12),PA,12,mp,1);dron=inst(new Float32Array(420*12),[[1,4],[2,4],[3,4]],12,mq,1);ecl=inst(new Float32Array(NE*12),[[1,4],[2,4],[3,4]],12,mq,1);
  ring=inst(new Float32Array(MAX*FL),[[1,4],[2,4],[3,4],[4,4],[5,4],[6,2]],FL,mq,1);smokeBuf=inst(new Float32Array(64*SM),[[1,4],[2,4],[3,1]],SM,mq,1);
  RT.m=target(32,32,0,0,1);return gl;}
const L0=new Float32Array(32),L0c=new Float32Array(24);const HU={};let humOk=false;
// Personnages : deux poses mélangées par la carte graphique
const octets=x=>{const b=atob(x),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const vbo=(tg,d,m)=>{const B=gl.createBuffer();gl.bindBuffer(tg,B);gl.bufferData(tg,d,m||gl.STATIC_DRAW);return B;};
// Danseuse HD : squelette de 22 os, mouvement lissé entre les images, peau en double quaternion
const DA={tc:-1,br:new Float32Array(88),bd:new Float32Array(88)};
function danseInit(o,u){const M=DAN_META,dv=new DataView(u.buffer),n=M.v;DA.M=M;DA.q=new Int16Array(u.buffer,M.q,M.n*M.b*4);DA.r=new Float32Array(u.buffer,M.r,M.n*3);
 // un sommet sur onze suffit pour connaître l'encombrement du corps
 DA.s=[];for(let i=0;i<n;i+=11){const p=M.po+i*16;DA.s.push([dv.getInt16(p,true)/12000,dv.getInt16(p+2,true)/12000,dv.getInt16(p+4,true)/12000,u[p+8]]);}
 gl.bindVertexArray(null);const v=gl.createVertexArray(),P=vbo(gl.ARRAY_BUFFER,u.subarray(M.po,M.po+n*16)),U=vbo(gl.ARRAY_BUFFER,u.subarray(M.uv,M.uv+n*4));gl.bindVertexArray(v);vbo(gl.ELEMENT_ARRAY_BUFFER,u.subarray(M.ix,M.ix+M.i*2));gl.bindBuffer(gl.ARRAY_BUFFER,U);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.UNSIGNED_SHORT,true,4,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,P);for(const k of[0,2]){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.SHORT,true,16,0);gl.enableVertexAttribArray(k+1);gl.vertexAttribPointer(k+1,2,gl.BYTE,true,16,6);}gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,16,8);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,4,gl.UNSIGNED_BYTE,true,16,12);gl.bindVertexArray(null);o.hi=o.lo={v,n:M.i,nv:n,dq:1,p:['x']};}
// Textures 2048 : chargées seulement quand une danseuse ou une gymnaste arrive
let hdP=null;const danseHD=()=>hdP??=(async()=>{const im=async(f,al)=>{const i=new Image();i.src=f;await i.decode();const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const F=al?gl.RGBA:gl.RGB;gl.texImage2D(gl.TEXTURE_2D,0,F,F,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;};
 const[te,rl,ch,c0,c1]=await Promise.all([im('dan_tete.webp'),im('dan_relief.webp'),im('dan_cheveux.webp',1),im('danse_corps.webp'),im('gym_corps.webp')]);DA.hd={te,rl,ch,co:[c0,c1]};})().catch(e=>{hdP=null;console.warn('danseuse HD',e);});
// Courbe de Catmull-Rom entre les images : vitesse continue, aucun à-coup
const quatre=tc=>{const n=DAN_META.n,f=Math.max(0,tc)*30,i=Math.min(f|0,n-2),k=Math.min(1,f-i),k2=k*k,k3=k2*k;return[[Math.max(0,i-1),i,i+1,Math.min(n-1,i+2)],[-.5*k3+k2-.5*k,1.5*k3-2.5*k2+1,-1.5*k3+2*k2+.5*k,.5*k3-.5*k2]];};
function danseRacine(tc){const r=DA.r;if(!r)return[0,1,0];const[I,W]=quatre(tc);return[0,1,2].map(a=>W[0]*r[I[0]*3+a]+W[1]*r[I[1]*3+a]+W[2]*r[I[2]*3+a]+W[3]*r[I[3]*3+a]);}
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],qv=(q,v)=>{const[x,y,z,w]=q,a=y*v[2]-z*v[1]+w*v[0],b=z*v[0]-x*v[2]+w*v[1],c=x*v[1]-y*v[0]+w*v[2];return[v[0]+2*(y*c-z*b),v[1]+2*(z*a-x*c),v[2]+2*(x*b-y*a)];};
function dansePeau(tc){if(!DA.q)return null;if(DA.tc===tc)return DA.boite;DA.tc=tc;const M=DA.M,B=M.b,[I,W]=quatre(tc),Q=[],P=[],T=[];
 for(let b=0;b<B;b++){let q=[0,0,0,0];for(let j=0;j<4;j++){const o=(I[j]*B+b)*4;for(let e=0;e<4;e++)q[e]+=W[j]*DA.q[o+e];}const l=Math.hypot(...q);q=q.map(v=>v/l);const p=M.par[b],h=M.hd[b];let pos=[0,0,0];if(p>=0){const g=M.hd[p],d=qv(Q[p],[h[0]-g[0],h[1]-g[1],h[2]-g[2]]);pos=[P[p][0]+d[0],P[p][1]+d[1],P[p][2]+d[2]];q=qm(Q[p],q);}
  Q.push(q);P.push(pos);const r=qv(q,h),t=[pos[0]-r[0],pos[1]-r[1],pos[2]-r[2]];T.push(t);DA.br.set(q,b*4);const e=qm([t[0]*.5,t[1]*.5,t[2]*.5,0],q);DA.bd.set(e,b*4);}
 const bo=[9,9,9,-9,-9,-9];for(const s of DA.s){const v=qv(Q[s[3]],s),t=T[s[3]];for(let r=0;r<3;r++){const q=v[r]+t[r];if(q<bo[r])bo[r]=q;if(q>bo[3+r])bo[3+r]=q;}}DA.tete=(()=>{const b=5,v=qv(Q[b],[0,.09,.05]);return[P[b][0]+v[0],P[b][1]+v[1],P[b][2]+v[2]];})();return DA.boite=bo;}
async function humains(prog){const SRC=[[HUM_META,octets(HUM_BIN)],[MAR_META,octets(MAR_BIN)],[{Danseuse:{}},null]],ks=SRC.flatMap(([M,u])=>Object.keys(M).map(k=>[k,M,u]));let fait=0;
 await Promise.all(ks.map(async([k,HM,u])=>{const o=HU[k]={};const im=new Image();im.src=k.toLowerCase()+'.webp';await im.decode();const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);o.t=t;
  if(k==='Danseuse'){const r=await fetch('danseuse.bin');if(!r.ok)throw Error('danseuse '+r.status);danseInit(o,new Uint8Array(await r.arrayBuffer()));}else for(const q of['hi','lo']){const M=HM[k][q];if(!M)continue;const mk=(tg,s,l)=>{const B=gl.createBuffer();gl.bindBuffer(tg,B);gl.bufferData(tg,u.subarray(s,s+l),gl.STATIC_DRAW);return B;};gl.bindVertexArray(null);const v=gl.createVertexArray();const P=mk(gl.ARRAY_BUFFER,M.po,M.v*8*M.p.length),U=mk(gl.ARRAY_BUFFER,M.uv,M.v*4);gl.bindVertexArray(v);const I=mk(gl.ELEMENT_ARRAY_BUFFER,M.ix,M.i*2);gl.bindBuffer(gl.ARRAY_BUFFER,U);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.UNSIGNED_SHORT,true,4,0);for(let i=0;i<4;i++)gl.enableVertexAttribArray(i);o[q]={v,P,n:M.i,nv:M.v,p:M.p};}
  prog?.(++fait/ks.length);}));humOk=true;}
const ou=(K,M,p)=>{const i=M.p.indexOf(p);if(i>=0)return[M.P,i];const j=K.no?K.no.p.indexOf(p):-1;return j>=0?[K.no.P,j]:[M.P,0];},lier=(P,o,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,P);gl.vertexAttribPointer(i,3,gl.SHORT,true,8,o);gl.vertexAttribPointer(i+1,2,gl.BYTE,true,8,o+6);};
const blanc=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t;};
function gensDessin(C,X,L){if(!humOk||!L.length)return;use('hum',{...C,...X,uVo:0,uDq:0,uHd:0});for(const[n,i]of[['uTe',1],['uRl',2],['uCh',3],['uCo',4]])tex(n,RT.vide??=blanc(),i);let vo=null;for(const h of L){const K=HU[h.k],M=K[h.q]||K.lo||K.hi;if(!M)continue;if(M.dq){dansePeau(h.tc||0);const H=DA.hd;set({uPo:h.p,uAn:h.an,uHt:h.h||1,uMx:0,uSil:h.sil??1,uDq:1,uBr:DA.br,uBd:DA.bd,uHd:H?1:0});tex('uA',K.t,0);if(H){tex('uTe',H.te,1);tex('uRl',H.rl,2);tex('uCh',H.ch,3);tex('uCo',H.co[h.gym?1:0],4);}gl.bindVertexArray(M.v);gl.drawElements(gl.TRIANGLES,M.n,gl.UNSIGNED_SHORT,0);set({uDq:0,uHd:0});continue;}const[PA_,A]=ou(K,M,h.a),[PB_,B]=ou(K,M,h.b??h.a);set({uPo:h.p,uAn:h.an,uHt:h.h||1,uMx:h.m||0,uSil:h.sil??1});tex('uA',K.t,0);gl.bindVertexArray(M.v);lier(PA_,A*M.nv*8,0);lier(PB_,B*M.nv*8,2);gl.drawElements(gl.TRIANGLES,M.n,gl.UNSIGNED_SHORT,0);if(h.k==='Mariee')vo=h;}
 if(vo){const h=vo,M=HU.Mariee.hi,[PA_,A]=ou(HU.Mariee,M,h.a),[PB_,B]=ou(HU.Mariee,M,h.b??h.a);set({uPo:h.p,uAn:h.an,uHt:h.h||1,uMx:h.m||0,uSil:1,uVo:1});tex('uA',HU.Mariee.t,0);gl.bindVertexArray(M.v);lier(PA_,A*M.nv*8,0);lier(PB_,B*M.nv*8,2);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawElements(gl.TRIANGLES,M.n,gl.UNSIGNED_SHORT,0);gl.depthMask(true);gl.disable(gl.BLEND);set({uVo:0});}gl.bindVertexArray(null);}
function size(w,h,rect){W=w;H=h;for(const k of['far','fr','a','b','s','nr','rf'])free(RT[k]);
  RT.far=target(w,h,0,1);RT.fr=target(w,h);RT.nr=target(w,h,0,1);RT.a=target(w,h);RT.b=target(w,h);RT.s=target(w,h,1);RT.rf=target(w>>1,h>>1,1,1);}
function add(arr){// arr : Float32Array de n*FL
  let n=arr.length/FL,o=0;gl.bindBuffer(gl.ARRAY_BUFFER,ring.b);while(n>0){const k=Math.min(n,MAX-head);gl.bufferSubData(gl.ARRAY_BUFFER,head*FL*4,arr,o*FL,k*FL);
   for(let b=head/BL|0;b<=(head+k-1)/BL|0;b++){if(b*BL>=head)fin[b]=-1e9;}for(let i=0;i<k;i++){const a=(o+i)*FL,f=arr[a+3]+arr[a+7],b=(head+i)/BL|0;if(f>fin[b])fin[b]=f;}head=(head+k)%MAX;o+=k;n-=k;}}
// On ne dessine que les blocs où il reste une étoile allumée
const LAY=[[1,4],[2,4],[3,4],[4,4],[5,4],[6,2]];
function etoiles(t){gl.bindVertexArray(ring.v);gl.bindBuffer(gl.ARRAY_BUFFER,ring.b);const n=fin.length;for(let b=0;b<n;b++){if(fin[b]<t)continue;let e=b+1;while(e<n&&fin[e]>=t)e++;let o=b*BL*FL*4;for(const[l,k]of LAY){gl.vertexAttribPointer(l,k,gl.FLOAT,false,FL*4,o);o+=k*4;}gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,(e-b)*BL);b=e;}}
function basis(c){const sy=Math.sin(c.yaw),cy=Math.cos(c.yaw),sp=Math.sin(c.pitch),cp=Math.cos(c.pitch),r=Math.cos(c.roll),s=Math.sin(c.roll);const X=[cy,0,-sy],Y=[-sy*sp,cp,-cy*sp];
  return {x:X.map((v,i)=>r*v+s*Y[i]),y:Y.map((v,i)=>r*v-s*X[i]),z:[sy*cp,sp,cy*cp]};}
// Rend la radiance moyenne de l'intervalle [t-dt, t]
function scene(o){const b=basis(o.cam),pb=basis(o.prev);const f=o.fpx;const L={uF:o.fl.pos,uFc:o.fl.col};
  const G=LI.o,tt=o.t%3600,ng=G.neige?1:0;
  const cam=(w,h,m)=>({uCam:o.pos,uRx:b.x,uRy:b.y,uRz:b.z,uP:[2*f/W,2*f/H],uRes:[w,h],uMir:m,uT:tt,uJ:o.jit||[0,0],uFog:o.fog,uNeige:ng,uOff:[0,0,0],uNear:0,uFl:0,uCiel:G.ciel,uOr:G.orage?1:0,uCrep:o.crep||0,uNuit:o.nuit||0,uRoue:o.roue??1,uTaps:o.taps||9,uDor:o.dor||0,uL:o.lp||L0,uLc:o.lc||L0c,...L});
  const boites=(C,B,x)=>{if(!B)return;use('city',{...C,...x});tex('uN',noiseTex,0);gl.bindVertexArray(B.v);gl.drawArraysInstanced(gl.TRIANGLES,0,30,B.n);};
  const parts=(C,B,n,x)=>{if(!B||!n)return;use('part',{...C,...x});tex('uN',noiseTex,0);gl.bindVertexArray(B.v);gl.drawArraysInstanced(gl.TRIANGLES,0,NP,n);};
  const world=(w,h,m)=>{const C=cam(w,h,m);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);use('sky',C);tex('uN',noiseTex,0);full();
    gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);boites(C,LI.c);LI.bat.forEach((b,i)=>{const q=b.R||420,x=((b.x+tt*b.v+q)%(2*q)+2*q)%(2*q)-q;boites(C,LI['b'+i],{uOff:[x,Math.sin(tt*.7+i)*.12,b.z]});});
    if(LI.p)parts(C,LI.p,LI.p.n,{uAmbN:ng?[.07,.07,.09]:[.20,.125,.07],uFk:.35});if(LI.t){use('terr',C);tex('uN',noiseTex,0);gl.bindVertexArray(LI.t.v);gl.drawArrays(gl.TRIANGLES,0,LI.t.n);}return C;};
  const lights=(C,sc)=>{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const s0=Math.max(.62,o.s0*sc);use('lamp',{...C,uF0:f*sc,uS0:s0,uCoc:o.coc*sc,uN2:o.N});gl.bindVertexArray(LI.l.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,LI.l.n);if(o.drN){gl.bindBuffer(gl.ARRAY_BUFFER,dron.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.dr,0,o.drN*12);gl.bindVertexArray(dron.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,o.drN);}};
  const stars=(C,sc)=>{const s0=Math.max(.62,o.s0*sc);use('star',{...C,uT:o.t,uD:o.dt,uF0:f*sc,pF:o.pfpx*sc,uS0:s0,uCoc:o.coc*sc,uGain:o.gain,uWind:o.wind,pRx:pb.x,pRy:pb.y,pRz:pb.z});etoiles(o.t-o.dt);};
  const foudre=(C,sc)=>{if(!G.orage)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);use('eclair',{...C,uT:o.t,uD:o.dt,uF0:f*sc,uS0:Math.max(.62,o.s0*sc),uCoc:sc<1?0:o.coc,uG:o.gainE});gl.bindVertexArray(ecl.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NE);};
  let C;
  if(G.eau||o.wet>0){to(RT.rf);C=world(RT.rf.w,RT.rf.h,-1);gl.disable(gl.DEPTH_TEST);const sv=o.coc;o.coc=0;lights(C,.5);stars(C,.5);foudre(C,.5);o.coc=sv;mips(RT.rf);}
  to(RT.far);C=world(W,H,1);if(G.eau){{const wb=new Float32Array(9);LI.bat.forEach((b,i)=>{if(i<3){const q=b.R||420;wb.set([((b.x+tt*b.v+q)%(2*q)+2*q)%(2*q)-q,b.z,b.v],i*3);}});use('water',{...C,uZ:G.eau,uB:wb});}tex('uN',noiseTex,0);tex('uR',RT.rf.t,1);full();}
  if(G.plan){use('sol',{...C,uZ:G.plan.slice(0,4),uY:0,uTy:G.plan[4],uWet:0,uNs:-1,uAmbN:[.05,.04,.04]});tex('uN',noiseTex,0);tex('uR',RT.rf.t,1);full();}
  // premier plan : sol, garde-corps, arbres et public, avec sa propre profondeur de champ
  to(RT.nr);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const X={uFz:o.cone||[0,0],uAmbN:o.ambN,uFl:o.flash,uFk:.07,uNear:1};
  use('sol',{...C,...X,uZ:G.noce?[o.pos[0]-70,o.pos[0]+70,o.pos[2]-70,o.pos[2]+70]:[o.pos[0]-70,o.pos[0]+70,o.pos[2]-3,G.garde+.4],uY:G.sol,uTy:G.typ,uWet:o.wet,uNs:o.ombN,uO:o.omb});tex('uN',noiseTex,0);tex('uR',RT.rf.t,1);full();
  boites(C,LI.nc,X);if(LI.mo&&o.mob)boites(C,LI.mo,{...X,uOff:o.mob});if(LI.np)parts(C,LI.np,LI.np.n,X);if(o.gensN){gl.bindBuffer(gl.ARRAY_BUFFER,gensBuf.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.gens,0,o.gensN*12);parts(C,gensBuf,o.gensN,X);}
  gensDessin(C,X,o.hum||[]);if(o.bille){use('bille',{...C,...X,uBi:o.bille,uW:o.billeW});tex('uA',RT.s.t,0);full();}
  gl.disable(gl.DEPTH_TEST);
  to(RT.fr);use('blur',{uC:o.coc,uRes:[W,H]});tex('uA',RT.far.t,0);full();lights(C,1);
  if(o.smokeN){gl.bindBuffer(gl.ARRAY_BUFFER,smokeBuf.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.smoke,0,o.smokeN*SM);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);use('smoke',C);tex('uN',noiseTex,0);gl.bindVertexArray(smokeBuf.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,o.smokeN);}
  gl.blendFunc(gl.ONE,gl.ONE);stars(C,1);foudre(C,1);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);use('nblur',{uC:o.cocN,uRes:[W,H]});tex('uA',RT.nr.t,0);full();
  if(o.pluie){gl.blendFunc(gl.ONE,gl.ONE);use('chute',{...C,uD:o.dt,uF0:f,uS0:Math.max(.62,o.s0),uCk:o.ck,uDi:o.di,uFl:o.flash,uSn:o.neige?1:0,uI:o.pluie,uPv:o.neige?[o.wind[0]*.25,-1.1,0]:[o.wind[0]*.3,-7.5,0]});gl.bindVertexArray(quad);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,o.neige?1700:1300);}
  gl.disable(gl.BLEND);}
let na=0;
function clearAcc(){for(const k of['a','b']){to(RT[k]);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);}na=0;}
function accumulate(w){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);to(RT.a);use('copy',{uW:w});tex('uA',RT.fr.t,0);full();
  if(++na>=24){to(RT.b);use('copy',{uW:1});tex('uA',RT.a.t,0);full();to(RT.a);gl.clear(gl.COLOR_BUFFER_BIT);na=0;}gl.disable(gl.BLEND);}
function sensor(acc,e){gl.disable(gl.BLEND);to(RT.s);use('sensor',{uW:e,uW2:acc?1:0});tex('uA',acc?RT.a.t:RT.fr.t,0);tex('uB',RT.b.t,1);full();mips(RT.s);}
const uvRect=r=>[r.x/W,r.y/H,r.w/W,r.h/H];
function show(rect,d,x){to(null);use('live',{...d,uR:uvRect(rect),uRes:[W,H],...x});tex('uA',RT.s.t,0);full();}
function meter(rect,e){to(RT.m);use('meter',{uR:uvRect(rect),uW:e});tex('uA',RT.s.t,0);full();gl.readPixels(0,0,32,32,gl.RGBA,gl.UNSIGNED_BYTE,meterBuf);return meterBuf;}
function shootRaw(rect,x){if(!RT.raw||RT.raw.w!==rect.w||RT.raw.h!==rect.h){free(RT.raw);free(RT.out);RT.raw=target(rect.w,rect.h);RT.out=target(rect.w,rect.h,0,0,1);}gl.disable(gl.BLEND);to(RT.raw);use('raw',{...x,uR:uvRect(rect),uRes:[rect.w,rect.h]});tex('uA',RT.s.t,0);full();RT.hasRaw=true;}
function develop(rect,d){rect=RT.raw;d={uZoo:1,uRot:0,uGra:0,uVi:0,...d,uAs:rect.w/rect.h};gl.disable(gl.BLEND);to(RT.out);use('dev',d);tex('uA',RT.raw.t,0);full();const n=rect.w*rect.h*4,p=new Uint8Array(n);gl.readPixels(0,0,rect.w,rect.h,gl.RGBA,gl.UNSIGNED_BYTE,p);
  const q=new Uint8ClampedArray(n),s=rect.w*4;for(let y=0;y<rect.h;y++)q.set(p.subarray((rect.h-1-y)*s,(rect.h-y)*s),y*s);return new ImageData(q,rect.w,rect.h);}
return {init,lieu,addEclair,viderCiel,humains,danseHD,get danseTete(){return DA.tete},danseRacine,dansePeau,get humOk(){return humOk},size,add,scene,clearAcc,accumulate,sensor,show,meter,shootRaw,develop,basis,FL,SM,get max(){return MAX},get hasRaw(){return RT.hasRaw}};
})();
