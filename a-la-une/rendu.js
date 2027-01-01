// Rendu : la ville en lumière réelle, et l'appareil qui additionne la lumière comme un vrai capteur
import * as T from './three.min.js';
import {U} from './ville.js';
import {DEV,RAW,TIRAGE,VISEE,CELLULE,COPIE} from './capteur.js';
const FS='precision highp float;in vec3 position;out vec2 uv;void main(){uv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export class Rendu{
 constructor(cv,Q){this.Q=Q;const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false});r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=true;r.setPixelRatio(1);r.info.autoReset=false;
  this.sc=new T.Scene();this.sc.matrixWorldAutoUpdate=false;this.rac=new T.Group();this.sc.add(this.rac);this.cam=new T.PerspectiveCamera(60,1,.12,3000);this.cam.rotation.order='YXZ';
  const H=T.HalfFloatType,o=(w,h,x={})=>new T.WebGLRenderTarget(w,h,{type:H,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...x});this.o=o;const mip={generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter};this.mip=mip;
  this.ref=o(Q.mobile?384:800,Q.mobile?384:800,mip);this.PW=Q.photo;const n=Q.photo,m=Math.round(n*2/3);this.ph=o(n,n,{...mip,samples:0});this.acc=o(n,n,{...mip,depthBuffer:false});this.brut=o(n,n,{depthBuffer:false});this.out=new T.WebGLRenderTarget(n,n,{depthBuffer:false});this.cel=new T.WebGLRenderTarget(32,32,{depthBuffer:false});this.cb=new Uint8Array(4096);
  this.q=new T.Mesh(new T.PlaneGeometry(2,2));this.q.frustumCulled=false;this.qs=new T.Scene();this.qs.add(this.q);this.qc=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const M=(f,u,x={})=>new T.RawShaderMaterial({glslVersion:T.GLSL3,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),vertexShader:FS,fragmentShader:'precision highp float;'+f,depthTest:false,depthWrite:false,...x});
  const V2=()=>new T.Vector2(),V3=()=>new T.Vector3(),V4=()=>new T.Vector4();const D={uEv:0,uK:4300,uCon:.4,uSat:1,uHi:0,uSh:0,uMono:0,uFade:0,uTo:V3(),uTh:V3(),uBl:1,uDrop:0,uAsp:1.5};
  this.m={vis:M(DEV+VISEE,{...D,uA:null,uZ:null,uDof:V4(),uR:V4(),uDim:1,uBlack:0,uPeak:0,uV:0,uBar:0,uRes:V2()}),brut:M(DEV+RAW,{...D,uA:null,uR:V4(),uIso:100,uSeed:1,uClip:8,uHot:0,uV:0,uNr:.5,uMou:0,uRes:V2()}),tir:M(DEV+TIRAGE,{...D,uA:null,uRot:0,uZoo:1,uGra:0,uVi:0,uAs:1.5}),cel:M(CELLULE,{uA:null,uR:V4(),uW:1}),add:M(COPIE,{uA:null,uW:1},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,transparent:true})};}
 taille(w,h){this.W=w;this.H=h;this.r.setSize(w,h,false);this.vif?.dispose();this.vif=this.o(w,h,{...this.mip,samples:this.Q.msaa});this.vif.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);}
 passe(m,cible,x){for(const k in x){const u=m.uniforms[k];if(!u)continue;const v=x[k];if(Array.isArray(v))u.value.fromArray(v);else u.value=v;}this.q.material=m;this.r.setRenderTarget(cible);this.r.render(this.qs,this.qc);}
 // o : p position, yaw, pitch, roll, f focale en pixels, w h, j décalage écran, lens décalage objectif, D distance nette
 monde(o,cible){const r=this.r,c=this.cam,{w,h}=o;c.position.set(...o.p);c.rotation.set(o.pitch,o.yaw+Math.PI,o.roll||0);c.updateMatrixWorld();const P=c.projectionMatrix.elements;let jx=o.j?o.j[0]:0,jy=o.j?o.j[1]:0;const fx=2*o.f/w,fy=2*o.f/h,n=.12,F=3000;
  if(o.lens){const[a,b]=o.lens,e=c.matrixWorld.elements;c.position.x+=e[0]*a+e[4]*b;c.position.y+=e[1]*a+e[5]*b;c.position.z+=e[2]*a+e[6]*b;c.updateMatrixWorld();jx+=fx*a/o.D;jy+=fy*b/o.D;}
  P.fill(0);P[0]=fx;P[5]=fy;P[8]=-jx;P[9]=-jy;P[10]=-(F+n)/(F-n);P[11]=-1;P[14]=-2*F*n/(F-n);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const E=c.position;const S=this.V;
  if(!o.sansRef){this.rac.scale.y=-1;this.sc.updateMatrixWorld(true);U.uMir.value=-1;U.uOeil.value.set(E.x,-E.y,E.z);S.sol.visible=S.eau.visible=false;const mv=S.mV.visible;S.mV.visible=false;U.uRes.value.set(this.ref.width,this.ref.height);S.uRef.value=null;r.setRenderTarget(this.ref);r.render(this.sc,c);S.sol.visible=S.eau.visible=true;S.mV.visible=mv;S.uRef.value=this.ref.texture;this.rac.scale.y=1;}
  this.sc.updateMatrixWorld(true);U.uMir.value=1;U.uOeil.value.set(E.x,E.y,E.z);U.uRes.value.set(w,h);r.setRenderTarget(cible);r.render(this.sc,c);}
 environnement(x,y,z){const rt=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});const k=new T.CubeCamera(.3,2500,rt);k.position.set(x,y,z);k.updateMatrixWorld(true);this.sc.updateMatrixWorld(true);U.uMir.value=1;U.uOeil.value.set(x,y,z);U.uRes.value.set(256,256);k.update(this.r,this.sc);U.uEnv.value=rt.texture;U.uEnvOn.value=1;}
 mesurer(R,e){const W=this.W,H=this.H;this.passe(this.m.cel,this.cel,{uA:this.vif.texture,uR:[R.x/W,R.y/H,R.w/W,R.h/H],uW:1});this.r.readRenderTargetPixels(this.cel,0,0,32,32,this.cb);return this.cb;}
 montrer(R,d,x){const W=this.W,H=this.H;this.passe(this.m.vis,null,{...d,uA:this.vif.texture,uZ:this.vif.depthTexture,uR:[R.x/W,R.y/H,R.w/W,R.h/H],uRes:[W,H],uDof:[0,.12,3000,0],uBlack:0,uDim:1,uPeak:0,uV:0,...x});}
 // ---- le capteur
 format(v){const a=this.PW,b=Math.round(a*2/3);const w=v?b:a,h=v?a:b;this.fw=w;this.fh=h;for(const t of[this.ph,this.acc,this.brut,this.out])if(t.width!==w||t.height!==h)t.setSize(w,h);}
 vider(){this.r.setRenderTarget(this.acc);this.r.setClearColor(0,0);this.r.clear();}
 poser(w){this.r.autoClear=false;this.passe(this.m.add,this.acc,{uA:this.ph.texture,uW:w});this.r.autoClear=true;}
 revelation(R,g,d,x){const W=this.W,H=this.H;this.r.autoClear=true;this.passe(this.m.vis,null,{...d,uEv:Math.log2(Math.max(g,1e-9)),uA:this.acc.texture,uZ:this.vif.depthTexture,uR:[0,0,1,1],uRes:[R.w,R.h],uDof:[0,.12,3000,0],uBlack:0,uDim:1,uPeak:0,...x});}
 developper(g,x,d){const w=this.fw,h=this.fh;this.passe(this.m.add,this.ph,{uA:this.acc.texture,uW:g});
  this.passe(this.m.brut,this.brut,{...x,uA:this.ph.texture,uR:[0,0,1,1],uRes:[w,h],uAsp:w/h});this.passe(this.m.tir,this.out,{...d,uA:this.brut.texture,uAs:w/h});const u=new Uint8Array(w*h*4);this.r.readRenderTargetPixels(this.out,0,0,w,h,u);const c=document.createElement('canvas');c.width=w;c.height=h;const k=c.getContext('2d'),I=k.createImageData(w,h);for(let y=0;y<h;y++)I.data.set(u.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<I.data.length;i+=4)I.data[i]=255;k.putImageData(I,0,0);return{c,px:I.data,w,h};}
}
