// Photographes et passants : modèles Microsoft Rocketbox (MIT), poses mélangées
import * as T from './three.min.js';
import {mat,U,Vol,instancier} from './paris.js';
const KL=['Female_Adult_05','Male_Adult_07','Female_Adult_15','Male_Adult_12','Female_Adult_09','Male_Adult_05','Female_Adult_04','Male_Adult_03'];
export class Gens{
 constructor(sc,MO){this.sc=sc;this.L=[];this.K={};this.MO=MO;}
 async charger(){const M=await import('./humains.js'),j=M.INFO,z=atob(M.BIN),o8=new Uint8Array(z.length);for(let i=0;i<z.length;i++)o8[i]=z.charCodeAt(i);const b=o8.buffer;const dv=new DataView(b);
  await Promise.all(KL.map(async k=>{const m=j.m[k],P={};j.p.forEach((n,i)=>{const p=new Float32Array(m.v*3),q=new Float32Array(m.v*3);for(let v=0;v<m.v;v++){const o=m.po+(i*m.v+v)*8;for(let c=0;c<3;c++)p[v*3+c]=dv.getInt16(o+c*2,true)/12000;let x=dv.getInt8(o+6)/127,z=dv.getInt8(o+7)/127,y=1-Math.abs(x)-Math.abs(z);if(y<0){const a=(1-Math.abs(z))*(x>=0?1:-1),e=(1-Math.abs(x))*(z>=0?1:-1);x=a;z=e;}const l=Math.hypot(x,y,z)||1;q[v*3]=x/l;q[v*3+1]=y/l;q[v*3+2]=z/l;}P[n]=[new T.BufferAttribute(p,3),new T.BufferAttribute(q,3)];});
   const uv=new T.BufferAttribute(new Uint16Array(b.slice(m.uv,m.uv+m.v*4)),2,true),ix=new T.BufferAttribute(new Uint16Array(b.slice(m.ix,m.ix+m.i*2)),1);const t=await new T.TextureLoader().loadAsync(k.toLowerCase()+'.webp');t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=4;this.K[k]={P,uv,ix,t};}));
  const v=new Vol();v.box(-.01,-.05,0,.14,.10,.07,[.02,.02,.022],1).cyl(0,0,.09,.042,.045,.0,[.02,.02,.02],0);v.geo(new T.CylinderGeometry(.04,.045,.13,14),v.m(0,0,.10,1,1,1,Math.PI/2,0,0),[.025,.025,.028]);v.geo(new T.CylinderGeometry(.036,.036,.01,14),v.m(0,0,.168,1,1,1,Math.PI/2,0,0),[.05,.06,.12],2);v.box(0,.05,.0,.06,.10,.05,[.03,.03,.032]).box(0,.10,.03,.085,.05,.05,[.5,.5,.52]);this.boi=v.fin();}
 creer(i){const k=KL[((i%8)+8)%8],K=this.K[k];if(!K)return null;const g=new T.BufferGeometry();g.index=K.ix;g.setAttribute('uv',K.uv);const u={uA:{value:K.t},uMx:{value:0},uGil:{value:0}};
  const M=mat(`in vec3 aB,bN;uniform float uMx;out vec3 vP,vN,vL;out vec2 vT;void main(){vec3 p=mix(position,aB,uMx),n=normalize(mix(normal,bN,uMx));vL=p;vec4 W=modelMatrix*vec4(p,1.);vN=normalize(mat3(modelMatrix)*n*vec3(1.,uMir,1.));vT=uv;gl_Position=projectionMatrix*viewMatrix*W;vP=vec3(W.x,W.y*uMir,W.z);}`,
  `in vec3 vP,vN,vL;in vec2 vT;uniform sampler2D uA;uniform float uGil;void main(){vec4 t=texture(uA,vT);if(t.a<.42)discard;vec3 N=normalize(vN),V=normalize(uOeil-vP);if(!gl_FrontFacing)N=-N;vec3 al=t.rgb*t.rgb*1.1;bool te=vT.x>.3334;
  if(uGil>.5&&!te&&vL.y>.98&&vL.y<1.50&&abs(vL.x)<.24){float b=step(1.16,vL.y)*step(vL.y,1.21);al=mix(vec3(.02,.06,.30),vec3(.75,.75,.72),b);}
  vec3 c=al*eclaire(vP,N,te?.45:.25);float ri=pow(1.-max(dot(N,V),0.),3.);c+=ri*lm(vP.xz-V.xz*2.).rgb*(.04+al*.5);o=vec4(brume(c,vP),1.);}`,{u,side:T.DoubleSide});
  const m=new T.Mesh(g,M);m.frustumCulled=false;this.sc.add(m);const h={k,g,m,u,K,a:'regarde',b:'regarde',mx:1};this.poses(h,'regarde','regarde',0);return h;}
 poses(h,a,b,x){const P=h.K.P;if(h.pa!==a){h.pa=a;h.g.setAttribute('position',P[a][0]);h.g.setAttribute('normal',P[a][1]);}if(h.pb!==b){h.pb=b;h.g.setAttribute('aB',P[b][0]);h.g.setAttribute('bN',P[b][1]);}h.u.uMx.value=x;}
 marche(h,f){const c=((f*4)%4+4)%4,i=c|0;this.poses(h,'m'+i,'m'+(i+1)%4,c-i);h.b='m';}
 vers(h,p,dt){if(h.b!==p){h.a=h.b==='m'?h.pa:h.b;h.b=p;h.mx=0;}h.mx=Math.min(1,h.mx+dt*3.5);const e=h.mx*h.mx*(3-2*h.mx);this.poses(h,h.a,p,e);}
 placer(h,x,y,z,an,s=1,rx=0){h.m.position.set(x,y,z);h.m.rotation.set(rx,an,0,'YXZ');h.m.scale.setScalar(s);}
 appareil(h){if(!h.ap){const g=instancier(this.boi,1,{iA:new Float32Array(4),iB:new Float32Array([1,1,1,1]),iC:new Float32Array(2)});h.ap=new T.Mesh(g,this.MO);h.ap.frustumCulled=false;h.m.add(h.ap);h.ap.position.set(0,h.k[0]==='F'?1.45:1.53,h.k[0]==='F'?.33:.35);}return h.ap;}
 retirer(h){if(!h)return;this.sc.remove(h.m);h.m.material.dispose();h.g.index=null;}
}
