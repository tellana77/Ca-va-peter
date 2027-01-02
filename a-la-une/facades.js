// Façades parisiennes : dix familles selon l'époque et l'usage réels de chaque immeuble
// 0 pierre de taille, 1 faubourg enduit, 2 brique (HBM), 3 béton 1950-75, 4 1976-99, 5 contemporain, 6 bureaux vitrés, 7 monument, 8 halle, 9 tour BnF
export const FAC_V=`in vec4 iA,iB,iD,iE;out vec3 vP,vN;out vec2 vU;flat out vec4 vS,vT;flat out vec3 vG;
void main(){vec2 q=position.xy;vec2 a=iA.xy,b=iA.zw,d=b-a;float L=max(length(d),.01);d/=L;vec2 f=mix(iE.xy,iE.zw,q.x);vec2 p=mix(a,b,q.x)+f*q.y;float lo=iB.x;if(iD.y<1.5&&iD.w<.5)lo-=1.5;vec4 W=modelMatrix*vec4(p.x,mix(lo,iB.y,q.y),p.y,1.);
float pen=length(iE.xy)+length(iE.zw)>.01?length(f)/max(iB.y-iB.x,.1):0.;vN=normalize(vec3(d.y,pen*.9,-d.x));vG=vec3(d.x,0.,d.y);vU=vec2(q.x*L,W.y-iB.z);vS=vec4(iB.w,iD.x,L,iD.z);vT=vec4(iD.y,iD.w,iB.y-iB.z,iB.x-iB.z);vP=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`;
export const FAC_F=`in vec3 vP,vN;in vec2 vU;flat in vec4 vS,vT;flat in vec3 vG;uniform sampler2D uBriq,uBriN,uBet,uBetN;
float bx(float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);}
vec3 piece(vec3 D,vec2 f,vec2 C,float sd,vec3 tint,float I,float P){
 vec3 p=vec3((f-.5)*C,0.),d=D;vec3 lim=vec3(C*.5,P);vec3 k=(sign(d)*vec3(lim.xy,0.)+vec3(0.,0.,lim.z)*step(0.,d.z)-p)/(d+1e-5*sign(d+1e-9));float t=min(min(k.x,k.y),k.z);vec3 h=p+d*t;vec3 c;float pr=h.z/P;
 if(t==k.z){vec2 q=h.xy/C+.5;c=tint*(.30+.40*h1(sd))*(.45+.75*q.y)*mix(vec3(1.),vec3(h1(sd+21.),h1(sd+22.),h1(sd+23.))*1.3,.35);float a=h1(sd+3.);if(q.y<.30+.25*a&&abs(q.x-.3-.4*h1(sd+5.))<.2)c*=.25;if(a>.55)c=mix(c,vec3(h1(sd+7.),h1(sd+8.),h1(sd+9.))*.9,bx(q.x,.35,.68,.02)*bx(q.y,.5,.78,.02));}
 else if(t==k.y)c=d.y>0.?vec3(.9)+6.*bx(h.x/C.x,-.14,.14,.05)*bx(fract(h.z*.5),.2,.7,.05):vec3(.20,.13,.08);else c=tint*.60*(.45+.55*h.y/C.y+.3);
 return c*I*(1.-.45*pr);}
void main(){float sd=vS.x,st=vS.y,Lw=vS.z,fl=vS.w,kd=vT.x,man=vT.y,Hg=vT.z;vec3 N=normalize(vN),V=normalize(uOeil-vP);vec3 al,c,em=vec3(0.);vec2 g=vU;float far=length(uOeil-vP);vec3 tg=vG;
 float r1=h1(sd),r2=h1(sd+1.7),r3=h1(sd+4.1),r4=h1(sd+9.3);vec2 fg=fwidth(g)+1e-4;
 // matière
 bool bri=st>1.5&&st<2.5;vec2 tu=g/(bri?2.2:5.);vec3 tx=bri?texture(uBriq,tu).rgb:texture(uBet,tu).rgb;vec3 nn=bri?texture(uBriN,tu).rgb:texture(uBetN,tu).rgb;vec3 Nm=normalize(N+(tg*(nn.r-.5)+vec3(0.,1.,0.)*(nn.g-.5))*(bri?1.1:.7));
 vec3 tb=st<.5?mix(vec3(.66,.57,.43),vec3(.54,.48,.38),r1):st<1.5?(r1<.45?vec3(.64,.59,.49):r1<.7?vec3(.52,.47,.39):r1<.85?vec3(.68,.66,.61):r1<.93?vec3(.62,.50,.36):vec3(.60,.46,.40)):st<2.5?(r1<.55?vec3(1.35,.86,.66):r1<.8?vec3(1.9,1.45,1.0):vec3(1.05,.72,.6)):st<3.5?(r1<.5?vec3(.60,.59,.56):r1<.8?vec3(.52,.48,.41):vec3(.44,.43,.42)):st<4.5?(r1<.4?vec3(.64,.62,.58):r1<.7?vec3(.60,.52,.43):vec3(.58,.49,.44)):st<5.5?(r1<.45?vec3(.66,.66,.64):r1<.65?vec3(.16,.17,.18):r1<.85?vec3(.42,.40,.37):vec3(.38,.26,.15)):st<6.5?vec3(.11,.12,.14):st<7.5?vec3(.60,.54,.43):st<8.5?vec3(.36,.35,.33):vec3(.09,.10,.11);
 al=bri?tx*tx*tb*1.25:(.55+.9*tx*tx)*tb*.62;al*=.80+.30*n2(g*vec2(.35,.10)+sd);
 // coulures sous les appuis et pied de mur sali
 al*=1.-.22*smoothstep(.55,.9,n2(vec2(g.x*2.3,g.y*.16)+sd))*step(st,4.5);al*=.72+.28*smoothstep(0.,1.4,g.y);
 float cas=man>.5?1.:0.;
 if(kd>1.5&&cas<.5){ // mur mitoyen, aveugle
  al=mix(al,vec3(.40,.37,.32)*(.6+.6*tx.g),.55);al*=.82+.25*n2(g*vec2(.9,.22)+3.);float cf=step(.72,r3)*bx(fract(g.x/3.6+r2),.42,.58,fg.x/3.6);al=mix(al,al*.72,cf);c=al*eclaire(vP,Nm,.12);o=vec4(brume(c,vP),1.);return;}
 // ---- toit en zinc à la Mansart : lucarnes
 if(cas>.5){float hm=Hg-vT.w,y=g.y-vT.w;float nb=max(1.,floor(Lw/2.9+.3)),bw=Lw/nb;float id=floor(g.x/bw);vec2 f=vec2(fract(g.x/bw)*bw-bw*.5,y);al=vec3(.20,.215,.235)*(.8+.35*n2(g*.7+sd));if(r2>.72)al=vec3(.075,.08,.095)*(.7+.6*h2(floor(g*vec2(4.,5.))));else al*=1.-.28*bx(abs(fract(g.x/.62)-.5),-.1,.035,fg.x/.62);
  float ht=min(hm-.35,2.45),pl=hm>3.6?step(.5,fract(id*.5+.25)):1.;float ca=pl*bx(abs(f.x),-1.,.74,fg.x)*bx(f.y,.35,ht,fg.y),vi=pl*bx(abs(f.x),-1.,.52,fg.x)*bx(f.y,.55,ht-.27,fg.y);hm=min(hm,2.8);al=mix(al,vec3(.42,.40,.36),ca*(1.-vi));float hL=h2(vec2(id+sd,7.)),on=step(hL,.30);vec3 ti=fract(hL*9.)<.6?vec3(1.,.68,.36):vec3(1.,.86,.66);
  vec3 D=vec3(dot(-V,tg),-V.y,max(-dot(-V,normalize(vec3(N.x,0.,N.z))),.05));vec3 w=on>.5?(far<120.?piece(D,vec2(f.x/1.1+.5,f.y/hm),vec2(1.1,hm),hL*311.,ti*.6,.5,3.):ti*.2):vec3(.004)+refl(V,N,1.)*.25;w*=1.-.8*bx(abs(f.x),-1.,.03,fg.x);
  c=al*(1.-vi)*eclaire(vP,N,.2)+refl(V,N,3.)*.10*(1.-ca)+w*vi;o=vec4(brume(c,vP),1.);return;}
 // ---- trame : rez-de-chaussée puis étages
 float cw=st<.5?2.9:st<1.5?2.55:st<2.5?2.7:st<3.5?3.3:st<4.5?3.1:st<5.5?2.8:st<6.5?1.5:st<7.5?3.8:st<8.5?5.5:1.8;
 float y0=st<.5?4.3:st<1.5?3.5:st<2.5?3.8:st<3.5?3.4:st<4.5?3.6:st<5.5?3.9:st<6.5?4.8:0.;if(fl<1.5&&st<6.5)y0=0.;float hE=Hg;float nE=max(1.,fl-step(.1,y0));if(st>6.5&&st<7.5)nE=max(1.,floor(Hg/6.5+.4));if(st>7.5&&st<8.5)nE=max(1.,floor(Hg/8.+.4));
 vec2 C=vec2(cw,(hE-y0)/nE);float nx=max(1.,floor(Lw/cw+.3));C.x=Lw/nx;bool etroit=Lw<1.5;
 if(g.y<y0){ // rez-de-chaussée sans boutique : les devantures réelles sont posées par-dessus
  float bi=floor(g.x/C.x);vec2 f=vec2(fract(g.x/C.x)*C.x-C.x*.5,g.y);float e=h2(vec2(bi+sd,3.));
  if(st<.5){float rf=bx(fract(g.y/.46),-.1,.07,fg.y/.46);al*=1.-.42*rf*(1.-smoothstep(.05,.3,fg.y));al*=1.05;}
  else if(st<2.5){float so=bx(g.y,-1.,.9,fg.y);al=mix(al,al*.55,so);}
  bool porte=kd<.5?(abs(bi-floor(nx*fract(r3*7.)))<.5):(e>.86);float ow=porte?(st<.5?1.05:.62):(st<2.5?.56:.9),oh=porte?(st<.5?3.2:2.35):2.75,ob=porte?0.:(st<2.5?1.05:.95);
  float m=etroit?0.:bx(abs(f.x),-1.,ow,fg.x)*bx(f.y,ob,oh-(st<.5?max(0.,abs(f.x)-ow*.1)*abs(f.x)*.55:0.),fg.y);float ca=etroit?0.:bx(abs(f.x),-1.,ow+.14,fg.x)*bx(f.y,ob-.1,oh+.16,fg.y)*(1.-m);al=mix(al,al*1.35,ca*step(st,2.5));
  vec3 pc=r4<.3?vec3(.05,.10,.075):r4<.55?vec3(.13,.065,.035):r4<.75?vec3(.05,.07,.13):vec3(.16,.155,.145);
  if(m>0.){if(porte){vec3 b=pc*(.8+.3*n2(f*vec2(30.,3.)));float pn=bx(abs(abs(f.x)-ow*.5),-1.,ow*.36,fg.x)*(bx(f.y,.25,1.1,fg.y)+bx(f.y,1.3,oh-.55,fg.y));b*=.75+.45*pn;b*=1.-.85*bx(abs(f.x),-1.,.012,fg.x);al=mix(al,b,m);em+=m*vec3(1.,.72,.42)*.35*bx(f.y,oh-.42,oh-.12,fg.y)*step(.35,r2);}
   else if(e<.38){float la=.6+.4*sin(f.y*46.);al=mix(al,mix(vec3(.42,.41,.38),pc*2.,step(.5,r4))*mix(la,.8,smoothstep(.02,.08,fg.y)),m);}
   else{float on=step(.62,e);vec3 D=vec3(dot(-V,tg),-V.y,max(-dot(-V,N),.05));vec3 w=on>.5?piece(D,vec2(f.x/C.x+.5,f.y/3.2),vec2(C.x,3.2),e*211.,vec3(1.,.74,.45)*.6,.55,3.5)*.55:vec3(.004,.0045,.006)+refl(V,N,1.)*.3;if(st<2.5)w*=1.-.9*bx(abs(fract(f.x/.15)-.5),-1.,.09,fg.x/.15)*(1.-smoothstep(.03,.1,fg.x));w*=1.-.8*bx(abs(f.x),-1.,.03,fg.x);em+=w*m;al*=1.-m;}}
  float ba=bx(g.y,y0-.42,y0,fg.y);al=mix(al,al*1.25,ba*step(st,2.5));al*=1.-.45*bx(g.y,y0-.52,y0-.42,fg.y)*step(st,2.5);
  c=al*eclaire(vP,Nm,.12)+em;o=vec4(brume(c,vP),1.);return;}
 vec2 k=vec2(g.x/C.x,(g.y-y0)/C.y),id=floor(k),f=fract(k);vec2 fw=max(fwidth(k),1e-4);float loin=smoothstep(.22,.62,max(fw.x,fw.y));
 float etg=id.y+1.,dern=nE-1.;
 // ouverture : demi-largeur et hauteurs, en fraction de travée
 float hw,b0,b1,rt;float var=floor(r2*3.);
 if(st<.5){hw=.60;b0=.05;b1=.78;rt=.30;if(id.y>=dern&&nE>3.){b1=.74;}}
 else if(st<1.5){hw=.50;b0=.27;b1=.80;rt=.22;}
 else if(st<2.5){hw=.80;b0=.28;b1=.80;rt=.20;}
 else if(st<3.5){if(var<1.){hw=C.x*.46;b0=.33;b1=.80;rt=.18;}else if(var<2.){hw=C.x*.43;b0=.04;b1=.86;rt=1.15;}else{hw=1.0;b0=.28;b1=.80;rt=.16;}}
 else if(st<4.5){hw=var<1.?1.15:.82;b0=var<1.?.08:.27;b1=.80;rt=.22;}
 else if(st<5.5){hw=.62+.5*h2(id+sd);b0=h2(id.yy+sd)>.5?.05:.18;b1=.86;rt=.30;}
 else if(st<6.5){hw=C.x*.47;b0=.05;b1=.97;rt=.06;}
 else if(st<7.5){hw=.75;b0=.18;b1=.80;rt=.5;}
 else if(st<8.5){hw=C.x*.42;b0=.58;b1=.88;rt=.15;}
 else{hw=C.x*.485;b0=.02;b1=.985;rt=.05;}
 hw/=C.x;float cx=st>4.5&&st<5.5?(h2(id+sd*1.3)-.5)*.28:0.;float fx=f.x-.5-cx;hw=min(hw,.49-abs(cx));
 float m=bx(fx,-hw,hw,fw.x)*bx(f.y,b0,b1,fw.y);if(st>6.5&&st<7.5)m*=step(length(vec2(fx*C.x,max(0.,(f.y-b1)*C.y+.75))),.76+.0);if(etroit||id.x<0.||id.x>=nx||g.y>Hg-.35)m=0.;float mo=2.*hw*(b1-b0);
 // modénature : encadrements, bandeaux, garde-corps au loin
 if(st<2.5){float ca=bx(fx,-hw-.16/C.x,hw+.16/C.x,fw.x)*bx(f.y,b0-.03,b1+.07,fw.y)-m;al=mix(al,al*(st<.5?1.28:st<1.5?1.2:1.),max(ca,0.)*(1.-loin));float bd=bx(f.y,-.1,.045,fw.y);al=mix(al,al*(bri?vec3(1.5,1.6,1.7):vec3(1.22)),bd*(1.-loin)*(st<.5?1.:step(.5,r4)));al*=1.-.35*bx(f.y,.955,1.1,fw.y)*(1.-loin);
  if(st>.5&&st<1.5&&r3>.42&&m<.5){float vo=bx(abs(fx),hw+.02,min(hw*1.95,.49),fw.x)*bx(f.y,b0,b1,fw.y);vec3 vc=r4<.4?vec3(.50,.49,.45):r4<.7?vec3(.22,.27,.26):vec3(.30,.20,.13);al=mix(al,vc*(.65+.35*sin(f.y*C.y*52.)*(1.-smoothstep(.01,.03,fg.y))),vo*(1.-loin*.6));}
  if(bri&&r4>.4)al=mix(al,vec3(.50,.47,.40),bx(f.y,.86,.95,fw.y)*.8);}
 else if(st<4.5){float jo=max(bx(abs(fx),.485,.6,fw.x),bx(f.y,-.1,.02,fw.y));al*=1.-.3*jo*(1.-loin);if(st<3.5&&var<1.){vec3 pa=r4<.25?vec3(.10,.22,.30):r4<.45?vec3(.42,.16,.07):r4<.6?vec3(.40,.33,.10):al;al=mix(al,pa,bx(f.y,.05,.30,fw.y)*.75);}}
 else if(st>5.5&&st<6.5)al=mix(al,vec3(.20,.21,.22),bx(f.y,-.1,.05,fw.y));
 vec3 Dv=vec3(dot(-V,tg),-V.y,-dot(-V,N));Dv.z=max(Dv.z,.12);vec2 fo=vec2(fx,f.y)+Dv.xy/Dv.z*rt/C*(1.-loin);float mr=m;
 if(loin<.99&&m>0.){float m2=bx(fo.x,-hw,hw,fw.x)*bx(fo.y,b0,b1,fw.y);al=mix(al,al*(fo.y>b1?.35:.72),mr*(1.-m2));if(rt>1.){ // loggia : garde-corps, fond vitré
   float gc=bx(f.y,b0,b0+.34,fw.y);vec3 gp=r4<.5?vec3(.42,.41,.39):vec3(.10,.12,.13);if(gc>.5&&m>.5){al=gp*(.8+.3*tx.g);m2=0.;}}m*=m2;}
 float ofc=step(5.5,st)*step(st,6.5)*step(.62,h2(vec2(id.y,sd)));float hL=h3(vec3(id,sd));float p=st<1.5?.34:st<2.5?.36:st<4.5?.38:st<5.5?.36:st<6.5?.16:st<7.5?.06:st<8.5?.3:.20;if(ofc>.5)p=.75;p*=.65+.7*r3;float on=step(hL,p);
 float h_=fract(hL*77.7+r1);vec3 ti=h_<.55?vec3(1.,.66,.34):h_<.8?vec3(1.,.84,.62):vec3(.78,.89,1.);if(st>5.5&&st<6.5)ti=mix(ti,vec3(.92,.96,1.),.6);if(st>8.5)ti=vec3(1.,.72,.42);float I=.16+.62*fract(h_*13.3)*fract(h_*13.3);
 vec3 mi=vec3(1.,.76,.5)*p*.34;
 if(loin<.99&&m>0.){vec2 fc=vec2(fo.x+.5,fo.y);float F=.06+.94*pow(1.-max(dot(N,V),0.),5.);vec3 rf=refl(V,normalize(N+vec3(h2(id+sd)-.5,h2(id+3.+sd)-.5,h2(id+7.+sd)-.5)*.03),.8);vec3 w;
  if(on>.5){vec3 D=vec3(dot(-V,tg),-V.y,-dot(-V,N));D.z=max(D.z,.05);w=far<150.?piece(D,fc,C,hL*517.,ti*.62,I,4.):ti*I*.45;float cu=h1(hL*91.);if(cu<.5&&st<5.5)w=mix(w,ti*I*.42*(.7+.3*sin(fo.x*C.x*22.)),step(hw*(.35+cu),abs(fo.x)));if(cu>.7)w=mix(w,ti*I*.30*(st>8.5?vec3(.8,.5,.3):vec3(1.)),step(1.-.55*(cu-.45),fo.y)*(.75+.25*step(.3,fract(fo.y*26.))));}
  else w=vec3(.0035,.004,.006)+eclaire(vP,N,.3)*.012;
  w=w*(1.-F)+rf*F*(st>5.5&&st<6.5||st>8.5?1.15:.75);
  float ba=st<1.5?max(bx(abs(fo.x)*C.x,-1.,.035,fw.x*C.x),bx(fo.y,b1-.13,b1-.10,fw.y)):st<2.5?bx(abs(abs(fo.x)*C.x-.27),-1.,.03,fw.x*C.x):st<6.5?bx(abs(fo.x)*C.x,-1.,.03,fw.x*C.x):0.;w=mix(w,vec3(.40,.39,.36)*eclaire(vP,N,.1)*(st<2.5?.8:.25),ba*(st<2.5?.9:.8));
  em=w*m;}
 // garde-corps en fonte dessinés au loin (de près, ce sont de vrais volumes)
 if(st<.5||st>.5&&st<1.5&&r4>.5){float gd=smoothstep(52.,66.,far)*(1.-loin);bool fil=st<.5&&(abs(id.y-1.)<.5||abs(id.y-dern)<.5)&&kd<.5;float ga=bx(f.y,0.,.30,fw.y)*(fil?1.:bx(fx,-hw-.04,hw+.04,fw.x));float br=.45+.25*bx(f.y,.27,.30,fw.y);al=mix(al,vec3(.018),ga*br*gd*(st<.5?1.:step(b0-.02,f.y)));em*=1.-ga*br*gd*.8;}
 al*=1.-m*(1.-loin)-mo*loin*.9;if(loin<.99)al*=1.-.35*(1.-loin)*mr*(1.-m);em=mix(em,(mi+refl(V,N,3.)*.08)*mo*(.55+.9*h2(floor(k/3.)+sd)),loin);if(g.y>Hg-.6||etroit)em*=1.-loin;
 float co=bx(g.y,Hg-.55,Hg+1.,fg.y)*step(st,2.5);al=mix(al,al*1.25,co);al*=1.-.5*bx(g.y,Hg-.75,Hg-.55,fg.y)*step(st,2.5);
 c=al*eclaire(vP,Nm,.12)+em;
 o=vec4(brume(c,vP),1.);}`;
// toitures : zinc à joints debout, tuiles, gravillons, végétation, avec la vraie teinte vue du ciel
export const TOI_V=`in vec4 aT;out vec3 vP,vN;flat out vec4 vT;void main(){vec4 W=modelMatrix*vec4(position,1.);vN=vec3(0.,1.,0.);vT=aT;vP=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`;
export const TOI_F=`in vec3 vP,vN;flat in vec4 vT;void main(){vec3 V=normalize(uOeil-vP),N=vec3(0.,1.,0.);vec3 al=vT.rgb*vT.rgb*.9;float d=length(uOeil-vP);if(vT.a>.5&&vT.a<1.5){al=mix(al,vec3(.19,.205,.225),.6);al*=1.-.3*step(.9,fract(vP.x/.65))*smoothstep(160.,40.,d);}else al*=.7+.6*n2(vP.xz*2.);al*=.8+.35*n2(vP.xz*.3);
vec3 c=al*(eclaire(vP,N,.2)+vec3(.020,.017,.018))+(vT.a>.5&&vT.a<1.5?refl(V,N,3.)*.12:vec3(0.));o=vec4(brume(c,vP),1.);}`;
// devantures : vitrine en profondeur, bandeau avec le vrai nom, store ou rideau baissé
export const DEV_V=`in vec4 iA,iB,iD;out vec3 vP,vN;out vec2 vU;flat out vec4 vB,vR;flat out vec3 vG;void main(){float c=cos(iA.w),s=sin(iA.w);vec2 q=position.xy*vec2(iB.x,3.75);vec4 W=modelMatrix*vec4(iA.xyz+vec3(q.x*c,q.y,-q.x*s),1.);vG=vec3(c,0.,-s);vN=vec3(s,0.,c);vU=vec2(q.x,q.y);vB=iB;vR=iD;vP=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`;
export const DEV_F=`in vec3 vP,vN;in vec2 vU;flat in vec4 vB,vR;flat in vec3 vG;uniform sampler2D uAt;
float bx(float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)*clamp((b-x)/w+.5,0.,1.);}
void main(){float w=vB.x,cat=vB.y,sd=vB.z;vec3 N=vN,V=normalize(uOeil-vP),tg=vG;vec2 g=vU;vec2 fw=fwidth(g)+1e-3;float r=h1(sd),r2=h1(sd+3.1),r3=h1(sd+7.7);
 vec3 pc=cat<.5?vec3(.05,.05,.055):cat<1.5?vec3(.24,.11,.045):cat<2.5?vec3(.02,.20,.08):cat<3.5?(r<.4?vec3(.26,.025,.02):r<.7?vec3(.05,.10,.07):vec3(.05,.05,.06)):cat<4.5?(r<.5?vec3(.20,.03,.025):vec3(.06,.09,.05)):cat<5.5?vec3(.05,.09,.22):cat<6.5?(r<.5?vec3(.05,.20,.07):vec3(.30,.10,.02)):r<.25?vec3(.28,.27,.25):r<.5?vec3(.06,.08,.14):r<.75?vec3(.04,.04,.045):vec3(.17,.05,.09);
 vec3 al=pc*(.8+.3*n2(g*vec2(3.,9.)+sd)),em=vec3(0.);float ouv=vB.w;
 float vi=bx(g.x,-w*.5+.16,w*.5-.16,fw.x)*bx(g.y,.42,2.78,fw.y);float po=step(r2,.5)*2.-1.;float px=g.x-po*(w*.5-.75);float pr=bx(abs(px),-1.,.48,fw.x);vi=max(vi,pr*bx(g.y,.08,2.78,fw.y));float mn=bx(abs(px)-.52,-.04,.04,fw.x)+bx(abs(fract((g.x+w*.5)/1.35)-.5),.475,.6,fw.x)*(1.-pr);vi*=1.-clamp(mn,0.,1.);
 if(ouv<.5){float la=.5+.5*sin(g.y*44.);vec3 rd=vec3(.17,.175,.18)*(.6+.5*la)*(.7+.5*n2(g*3.+sd));float tag=smoothstep(.62,.66,n2(g*vec2(1.6,2.3)+sd*3.))*step(.55,r3);rd=mix(rd,vec3(h1(sd+1.),h1(sd+2.),h1(sd+5.))*.4,tag);al=mix(al,rd,vi);}
 else if(vi>0.){vec3 D=vec3(dot(-V,tg),-V.y,max(-dot(-V,N),.06));float P=4.5;vec3 lim=vec3(w*.5,0.,P);vec3 p=vec3(g.x,g.y,0.);float tx=(sign(D.x)*w*.5-p.x)/(D.x+1e-5*sign(D.x+1e-9)),ty=D.y>0.?(2.9-p.y)/(D.y+1e-5):(.05-p.y)/(D.y-1e-5),tz=P/D.z;float t=min(tx,min(ty,tz));vec3 h=p+D*t;vec3 ti=cat<.5||cat>6.5?(r<.5?vec3(1.,.90,.76):vec3(.92,.96,1.)):cat<1.5?vec3(1.,.70,.38):cat<2.5?vec3(.86,1.,.94):cat<4.5?vec3(1.,.60,.28):vec3(1.,.93,.82);vec3 cc;
  if(t==tz){vec2 q=vec2(h.x*2.6,h.y*1.7);vec2 i=floor(q),u=fract(q);float a=h2(i+sd);vec3 pr_=.5+.5*cos(6.28*(a+vec3(0.,.33,.67)));float ob=step(.14,u.x)*step(u.x,.86)*step(.08,u.y)*step(u.y,.35+.5*h2(i+sd+9.))*step(.2,a);cc=ti*.42;if(cat>2.5&&cat<4.5){cc=ti*.28*(.6+.5*n2(h.xy*2.));cc+=ti*3.*bx(length(fract(vec2(h.x*.8,h.y*.55))-.5),-1.,.07,.03)*step(1.2,h.y);}else cc=mix(cc*.6,pr_*ti*.8,ob*step(h.y,2.2));}
  else if(t==ty)cc=D.y>0.?vec3(.75)*ti+5.*ti*bx(abs(fract(h.x*.7)-.5),-1.,.12,.04)*bx(abs(fract(h.z*.6)-.5),-1.,.3,.05):vec3(.16,.13,.10)*ti*(.7+.3*step(.5,fract(h.x*1.6))*step(.5,fract(h.z*1.6)));else cc=ti*.34*(.5+.25*h.y);
  // présentoir derrière la vitre
  float s=h2(vec2(floor(g.x*3.4),sd));vec2 fo=g+D.xy/D.z*.35;vec2 cq=vec2(fo.x*7.,fo.y*6.),ci=floor(cq),cf=fract(cq);float oh=h2(vec2(floor(fo.x*1.7),sd+2.));if(cat>.5&&cat<6.5&&cat!=3.&&cat!=4.&&fo.y>.45&&fo.y<.75+.85*oh&&oh>.2&&h2(ci+sd)>.18&&cf.x>.08&&cf.x<.92&&cf.y<.5+.45*h2(ci+sd+3.)){vec3 pc2=.5+.5*cos(6.28*(h2(ci*.37+floor(fo.x*1.7)+sd)*.4+h1(sd+floor(fo.y*3.))*.6+vec3(0.,.3,.6)));cc=mix(cc,mix(vec3(dot(pc2,vec3(.33))),pc2,.55)*ti*.5*(.6+.5*cf.y),.85);}else if(cat!=3.&&cat!=4.&&fo.y>.42&&fo.y<.47)cc=ti*.5;if((cat<.5||cat>6.5)&&fo.y<1.9&&fo.y>.6&&abs(fract(fo.x*.42+r)-.5)<.17){vec2 k=vec2((fract(fo.x*.42+r)-.5)/.34+.5,(fo.y-.6)/1.3);cc=ti*(k.y>.3&&k.y<.9?mix(vec3(.75),mix(pc*2.5,vec3(.9,.6,.4),r3),step(.35,n2(k*3.+sd))):vec3(.85))*.75;}
  float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);em+=vi*(cc*(.75-.05*t)*.95*(1.-F)+refl(V,N,1.)*F*.8);al*=1.-vi;}
 // bandeau et nom
 float ba=bx(g.y,2.92,3.62,fw.y)*bx(g.x,-w*.5,w*.5,fw.x);al=mix(al,pc*1.15+.01,ba);if(vR.z>0.){vec2 u=vec2(g.x/(min(w-.3,4.6))+.5,(g.y-2.98)/.58);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float a=texture(uAt,vR.xy+u*vR.zw).r;vec3 lc=cat>1.5&&cat<2.5?vec3(.2,1.,.45):r3<.35?vec3(1.,.82,.5):r3<.75?vec3(1.,.95,.88):vec3(1.,.55,.3);if(ouv>.5)em+=a*lc*(r2<.55?2.4:.95);else al=mix(al,vec3(.55),a);}}
 if(g.y>3.62)al=pc*.7;
 vec3 c=al*eclaire(vP,N,.15)+em+(vi>.5?vec3(0.):refl(V,N,3.)*.03);o=vec4(brume(c,vP),1.);}`;
