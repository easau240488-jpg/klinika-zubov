// Сцена одного зуба: объёмная модель, разрез, болезни, лечение
import * as THREE from 'three';
export const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
export function unpack(d){const q=b64(d.p,Uint16Array),p=new Float32Array(q.length);for(let i=0;i<q.length;i+=3)for(let k=0;k<3;k++)p[i+k]=q[i+k]*d.s+d.o[k];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(b64(d.i,d.w===4?Uint32Array:Uint16Array),1));g.computeVertexNormals();return g}

const tx=()=>({value:null});
const U={vol:tx(),volB:tx(),noi:tx(),vLo:{value:new THREE.Vector3},vSz:{value:new THREE.Vector3},clipZ:{value:.25},cut:{value:1},time:{value:0},
 car:{value:0},prep:{value:0},fill:{value:0},spot:{value:0},plaque:{value:0},calc:{value:0},gumI:{value:0},boneD:{value:0},pulpI:{value:0},absc:{value:0},gel:{value:0},cold:{value:0},flow:{value:1},
 PIT:{value:new THREE.Vector3},PR:{value:new THREE.Matrix3},CS:{value:1},A1:{value:new THREE.Vector3},A2:{value:new THREE.Vector3},B1:{value:new THREE.Vector3},B2:{value:new THREE.Vector3},cyq:{value:new THREE.Vector3},coq:{value:new THREE.Vector3},cax:{value:0},crad:{value:1.3},bnd:{value:new THREE.Vector2(10,99)},
 damU:{value:0},LW:{value:1},dW:{value:new THREE.Vector2(4,4)},numb:{value:0},bnd1:{value:0},cure:{value:1},pol:{value:1},rc:{value:0},gp:{value:0},acc:{value:0},chip:{value:0},CP:{value:new THREE.Vector3},CN:{value:new THREE.Vector3(0,1,0)},crk:{value:0},ero:{value:0},HB:{value:new THREE.Vector3},HH:{value:4.4},topY:{value:9},
 hiT:{value:0},hiA:{value:0},sE:{value:1},sD:{value:1},sC:{value:1},sP:{value:1},sG:{value:1},sB:{value:1},sL:{value:1}};
export const NOI=U.noi;
export function tex3(img,n,cols,mip){const[a,b,c]=n,cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const px=x.getImageData(0,0,cv.width,cv.height).data,D=new Uint8Array(a*b*c*4);
 for(let j=0;j<b;j++){const ox=(j%cols)*a,oy=(j/cols|0)*c;for(let k=0;k<c;k++)for(let i=0;i<a;i++){const p=((oy+k)*cv.width+ox+i)*4,q=(k*b*a+j*a+i)*4;D[q]=px[p];D[q+1]=px[p+1];D[q+2]=px[p+2];D[q+3]=255}}
 const t=new THREE.Data3DTexture(D,a,b,c);t.format=THREE.RGBAFormat;t.magFilter=THREE.LinearFilter;t.minFilter=mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.generateMipmaps=!!mip;if(mip)t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;t.D=D;return t}
export const NOISE=/*glsl*/`
uniform sampler3D noi;const mat3 RT=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);
float h31(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 p){return clamp((texture(noi,p*.125).r+texture(noi,RT*p*.0771+.37).r-1.)*.8+.5,0.,1.);}
float fb(vec3 p){return clamp((texture(noi,p*.125).g+texture(noi,RT*p*.0771+.21).b-1.)*.8+.5,0.,1.);}`;
// подповерхностное рассеяние: мягкий переход света в тень с тёплым краем
export const SSS=(c,k,v)=>`{vec3 kl=${v||'normalize((viewMatrix*vec4(-.42,.66,.62,0.)).xyz)'};float nl=dot(normal,kl);vec3 w=vec3(.62,.38,.26)*${k};vec3 wr=clamp((nl+w)/(1.+w),0.,1.)-clamp(nl,0.,1.);reflectedLight.directDiffuse+=diffuseColor.rgb*${c}*wr*1.15;float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*${c}*rim*.16;}`;
const GL=/*glsl*/`
precision highp sampler3D;
uniform sampler3D vol,volB;uniform vec3 vLo,vSz;uniform float LW,clipZ,cut,time,car,prep,fill,spot,plaque,calc,gumI,boneD,pulpI,absc,gel,cold,flow,sE,sD,sC,sP,sG,sB,sL,CS,cax,crad,rc,gp,acc,chip,crk,ero,HH,topY,damU,numb,bnd1,cure,pol,hiT,hiA;uniform vec3 PIT,A1,A2,B1,B2,cyq,coq,CP,CN,HB;uniform mat3 PR;uniform vec2 bnd,dW;${NOISE}
vec3 Lq(vec3 p){vec3 q=PR*(p-PIT)/CS;q.xz*=LW;return q;}
float seg(vec3 p,vec3 a,vec3 b){vec3 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
vec2 canC(vec3 p){float t=cax<.5?p.x:p.z;return vec2(cyq.x+t*(cyq.y+t*cyq.z),coq.x+t*(coq.y+t*coq.z));}
float canD(vec3 p){vec2 c=canC(p);return length(vec2(p.y-c.x,(cax<.5?p.z:p.x)-c.y))-crad;}
vec3 V(vec3 p){vec3 q=clamp(p,vLo+.13,vLo+vSz-.13);return (texture(vol,(q-vLo)/vSz).rgb-.5)*8.+vec3(length(p-q),0.,0.);}
float damY(vec3 p){float r=max(length(p.xz),.01);vec2 c=p.xz/r;float r0=1./length(c/dW),r1=min(13.5/max(.001,abs(c.x)),min(12./max(.001,abs(c.y)),14.6));float u=clamp((r-r0)/(r1-r0),0.,1.);return 3.95+.3*exp(-u*14.)-.05*(r-r0)+1.5*u*abs(c.x)-1.1*u*u*abs(c.y);}
float gLim(vec3 p){return 3.5-boneD*(1.4+4.2*exp(-p.x*p.x/60.))+(boneD>.01?0.:90.);}
float bLim(vec3 p){return 1.2-boneD*(1.+6.6*exp(-p.x*p.x/60.))+(boneD>.01?0.:90.);}
vec3 W(vec3 p){vec3 q=clamp(p,vLo+.13,vLo+vSz-.13);vec3 t=texture(volB,(q-vLo)/vSz).rgb-.5;vec3 r=vec3(t.x*8.,t.y*8.,t.z*16.);r.x-=gumI*.22*smoothstep(-6.,1.,p.y);r.x=max(r.x,p.y-gLim(p));r.y=max(r.y,p.y-bLim(p));return r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cav(vec3 p){ if(car<.01)return 9.;
  float dp=car*3.75;vec3 q=Lq(p);
  float a=length(q-vec3(0.,.25,0.))-(.3+car*1.55);
  float b=length((q-vec3(.1,-dp*.62,0.))/vec3(1.15+car*.35,1.,1.15))-dp*.44;
  return (smin(a,b,.7)+(fb(p*1.5/CS)-.5)*.8*min(1.,car*3.))*CS;}
float prp(vec3 p){ if(prep<.01)return 9.;vec3 q=Lq(p)-vec3(.1,0.,0.);float r=length(q.xz*vec2(.86,1.))-(.5+1.7*prep)+.12*sin(atan(q.z,q.x)*3.);r+=acc*.9;float d=max(r,-(q.y+2.4*prep+acc*1.6));if(acc>.01){float w=length(q.xz*vec2(.86,1.))-2.2;d=min(d,max(w,-(q.y+2.4*prep)));}return (d-.12)*CS;}
float chS(vec3 p){return dot(p-CP,CN)+(fb(p*.35)-.5)*1.0;}
float hole0(vec3 p){float h=min(cav(p),prp(p));if(chip>.01)h=min(h,-chS(p)+(1.-chip)*6.);return h;}
float fL(){return mix(-2.8-acc*1.6,1.3,fill);}
float hole(vec3 p){float h=hole0(p);if(fill<=0.)return h;if(chip>.01)return max(h,mix(-.4,8.,fill)-chS(p));return max(h,(fL()-Lq(p).y+.12*sin(p.x*3.)*(1.-fill))*CS);}
bool gone(vec3 p){return cut>.5&&p.z>clipZ;}
bool alone(vec3 p){return abs(p.x)>bnd.x||abs(p.z)>bnd.y;}
float scn(vec3 p){if(gone(p))return 4.;float d=max(V(p).x,-hole0(p)*step(.01,car+prep+chip)*(1.-step(.99,fill)));if(sG>.5)d=min(d,W(p).x);return d;}
float aoF(vec3 p,vec3 n){float o=0.,k=.62;for(int i=1;i<=4;i++){float h=.32*float(i*i)*.62;o+=k*max(0.,h-scn(p+n*h))/h;k*=.72;}return clamp(1.-o*.62,0.,1.);}
float shF(vec3 p,vec3 n){vec3 L=normalize(vec3(-.42,.66,.62));float r=1.,t=.45;p+=n*.12;for(int i=0;i<11;i++){float d=scn(p+L*t);r=min(r,.5+3.2*d/t);t+=clamp(d,.35,1.6);if(r<.02||t>13.)break;}return smoothstep(0.,1.,clamp(r,0.,1.));}
float occ(vec3 p,vec3 n){return clamp(V(p+n*1.05).x/1.05,0.,1.);}
vec3 enamelC(vec3 p,vec3 n,float h){float o=occ(p,n);vec3 c=mix(vec3(.91,.84,.73),vec3(.945,.915,.86),smoothstep(-.2,2.6,h));c=mix(c,vec3(.915,.925,.925),smoothstep(4.2,7.4,h)*.62);
  c*=mix(vec3(.80,.73,.66),vec3(1.),smoothstep(.1,.78,o));c*=.95+.10*fb(p*vec3(.5,.22,.5));float crk=smoothstep(.022,.0,abs(ns(p*vec3(.62,.11,.62)+3.)-.5))*smoothstep(1.,3.,h);c=mix(c,vec3(.72,.62,.48),crk*.18);
  c=mix(c,vec3(.93,.92,.90),smoothstep(.62,.8,fb(p*.9+11.))*.22*smoothstep(2.,5.,h));c=mix(c,vec3(.66,.53,.38),(1.-smoothstep(.12,.42,o))*.55*step(3.,h));return c;}
vec3 rootC(vec3 p){return mix(vec3(.83,.70,.51),vec3(.90,.80,.63),fb(p*vec3(1.3,.5,1.3)))*(.93+.14*ns(p*vec3(5.,1.2,5.)));}
vec3 decay(vec3 c,vec3 p,float soft){vec3 lq=Lq(p);float d=length(lq*vec3(1.,1.15,1.));float n=fb(p*2.)*.9;
  float w=smoothstep(2.3,.6,d+n*.9)*spot*(1.-smoothstep(.0,.25,car));c=mix(c,vec3(.95,.94,.90),w*.85);
  float hh=cav(p)/CS;float b=smoothstep(1.2+soft,0.,hh+n*.35)*step(.01,car);vec3 br=mix(vec3(.66,.46,.27),vec3(.30,.17,.09),smoothstep(.75,-.1,hh+n*.3));
  if(prep>.5)b*=1.-smoothstep(.5,1.,prep);c=mix(c,br,b*.93);if(crk>.01){float u=lq.x*.55+lq.z*.85+(ns(p*.7)-.5)*2.2;float l=smoothstep(.075,.0,abs(u))*smoothstep(-5.,-3.6,lq.y)*crk;c=mix(c,vec3(.34,.22,.14),l*.92);}return c;}
vec3 comp(vec3 p){return mix(vec3(.90,.80,.64),vec3(.945,.915,.86),cure)*(.98+.04*fb(p*4.))*mix(.93+.12*ns(p*vec3(7.,7.,22.)),1.,pol);}
float isComp(vec3 p){return fill>0.&&hole0(p)<.0&&(chip>.01?chS(p)<mix(-.4,8.,fill)+.2:Lq(p).y<fL()+.2)?1.:0.;}
`;
const TRAB=/*glsl*/`
float trb(vec3 p){return min(abs(fb(p*vec3(.55,.62,.55)+4.)-.5)*1.15,abs(fb(p*vec3(.8,.72,.8)+17.)-.5))-.062;}
vec3 cell2(vec2 q){vec2 i=floor(q),f=fract(q);float a=9.,b=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float h=h31(vec3(i+g,3.1));vec2 r=g+vec2(h,fract(h*57.31))-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
`;
const mats=[];
const LP=THREE.ShaderChunk.lights_fragment_end;
function mat(par,{pre='',disc='',col='',nor='',emi='',vert='',rough='',sss='',ao=0,lit=''},cache){const {_raw,...q}=par;const m=new THREE.MeshPhysicalMaterial(q);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vON;uniform float boneD,gumI,time,pulpI,cax;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert+'\nvP=(modelMatrix*vec4(transformed,1.)).xyz;vON=mat3(modelMatrix)*normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vON;'+GL+pre)
   .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nvec3 P=vP;vec3 ON=normalize(vON);if(alone(P))discard;\n'+disc)
   .replace('#include <color_fragment>','#include <color_fragment>\n'+col+(_raw?'':'\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,0.),vec3(1.85));'))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(nor?`{vec3 g=${nor};normal=normalize(normal-(viewMatrix*vec4(g-ON*dot(g,ON),0.)).xyz);}`:''))
   .replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n'+(nor&&!q._cn?'\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normalize(mix(clearcoatNormal,normal,.75));\n#endif\n':''))
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(ao?`{float ao=aoF(P,ON),sh=shF(P,ON);vec3 tint=mix(diffuseColor.rgb,vec3(1.),ao);reflectedLight.indirectDiffuse*=ao*tint;reflectedLight.indirectSpecular*=ao*.9+.1;reflectedLight.directDiffuse*=mix(.34,1.,sh);reflectedLight.directSpecular*=mix(.2,1.,sh);
   #ifdef USE_CLEARCOAT
   clearcoatSpecularIndirect*=smoothstep(.1,.8,ao);clearcoatSpecularDirect*=mix(.15,1.,sh);
   #endif
   ${sss}}`:sss)+lit)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+emi)};
 m.customProgramCacheKey=()=>cache;mats.push(m);return m}
const CLIP='if(gone(P))discard;';
const G3=(f,k,a)=>`(vec3(${f}(P*${k}+vec3(.35,0.,0.))-${f}(P*${k}-vec3(.35,0.,0.)),${f}(P*${k}+vec3(0.,.35,0.))-${f}(P*${k}-vec3(0.,.35,0.)),${f}(P*${k}+vec3(0.,0.,.35))-${f}(P*${k}-vec3(0.,0.,.35)))*${a})`;
const PLQ=`if(plaque+calc>.01){float o=occ(P,ON);float gl=W(P).x;float neck=smoothstep(3.4,.1,gl);float n=fb(P*1.5+vec3(0.,0.,4.));float w=smoothstep(.95,.5,n+.58-plaque*(.16+.62*neck+.4*(1.-o)));vec3 pc=mix(vec3(.88,.79,.60),vec3(.80,.66,.45),fb(P*3.));diffuseColor.rgb=mix(diffuseColor.rgb,pc,w*.88);pq=w;
 float cw=smoothstep(.60,.52,fb(P*vec3(1.1,1.9,1.1)+9.)+abs(gl-.7)*.42-calc*.42)*step(.01,calc);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.74,.60,.40),vec3(.62,.47,.30),fb(P*3.)),cw*.95);pq=max(pq,cw);}`;
const TOOTH={sss:SSS('vec3(1.,.93,.84)','.95'),ao:1,pre:'float pq=0.;float hC=0.;',
   disc:CLIP+'hC=W(P).z;if(hC>0.&&sE<.5)discard;if(hC<=0.&&sC<.5)discard;if(hole(P)<0.)discard;',
   col:`{float hh=hC+.35*(ns(P*.6)-.5);diffuseColor.rgb=mix(rootC(P),enamelC(P,ON,hC),smoothstep(-.12,.16,hh));if(ero>.01&&hC>0.){float e=ero*smoothstep(.35,.62,fb(P*.45+5.)+.35*smoothstep(1.,7.,hC));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.78,.50)*(.95+.08*fb(P)),e*.85);}diffuseColor.rgb=decay(diffuseColor.rgb,P,.25);${PLQ}if(isComp(P)>.5)diffuseColor.rgb=comp(P);
     if(gel>0.&&hole0(P)<.5&&hole0(P)>-.3)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.22,.85),gel*.85);}`,
   rough:'roughnessFactor=mix(hC>0.?.26:.58,.8,pq);if(isComp(P)>.5)roughnessFactor=mix(.72,.20,pol);',
   nor:`${G3('ns','vec3(1.6,5.5,1.6)','.05')}+${G3('fb','3.2','(.05+pq*.85+(hC<0.?.16:0.))')}`,
   lit:'\n#ifdef USE_CLEARCOAT\nif(isComp(P)>.5){clearcoatSpecularDirect*=mix(.08,1.15,pol);clearcoatSpecularIndirect*=mix(.08,1.1,pol);}clearcoatSpecularDirect*=1.-.85*pq;clearcoatSpecularIndirect*=1.-.8*pq;if(hC<0.){clearcoatSpecularDirect*=.25;clearcoatSpecularIndirect*=.25;}\n#endif\n'};
export function studio(R){const s=new THREE.Scene;s.background=new THREE.Color(0x1b2124);const box=(w,h,x,y,z,i,c=0xffffff)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 box(7,9,-9,8,9,7.5,0xfff4e6);box(3,11,11,3,4,3.2,0xdcefff);box(13,5,0,13,-3,3.4);box(5,8,-10,2,-8,2.2,0xe6f3ff);box(26,26,0,-14,0,.22,0xffe0cc);box(1.3,9,4,3,13,2.6);return new THREE.PMREMGenerator(R).fromScene(s,.02).texture}

export class ToothScene{
 constructor(noise,renderer,env){this.U=U;const s=this.scene=new THREE.Scene;s.environment=env;s.environmentIntensity=.62;s.background=null;
  this.cam=new THREE.PerspectiveCamera(26,1,.05,400);
  const k=this.key=new THREE.DirectionalLight(0xfff1e0,1.75);k.position.set(-12.6,19.8,18.6);s.add(k);const f=new THREE.DirectionalLight(0xd6ecff,.38);f.position.set(18,4,12);s.add(f);const r=new THREE.DirectionalLight(0xffffff,.8);r.position.set(6,8,-20);s.add(r);
  this.lampL=new THREE.PointLight(0x3b6bff,0,40,1.4);this.lampL.position.set(1,10,2);s.add(this.lampL);
  U.noi.value=tex3(noise,[96,96,96],12,true);this.cache={};const E0=new THREE.BufferGeometry;
  const add=(g,m,ro=0)=>{const o=new THREE.Mesh(g,m);o.renderOrder=ro;o.frustumCulled=false;s.add(o);return o};this.m={};
  const tm=mat({roughness:.26,clearcoat:.85,clearcoatRoughness:.09,side:THREE.DoubleSide},TOOTH,'tooth');
  this.m.tooth=add(E0,tm);
  this.m.dentin=add(E0,mat({roughness:.55,clearcoat:.12},{sss:SSS('vec3(1.,.86,.66)','.8'),ao:1,pre:'float hC=0.;',
   disc:CLIP+'hC=W(P).z;if(sD<.5)discard;if(hole(P)<0.)discard;if((hC>0.?sE:sC)>.5&&hole0(P)>1.6)discard;',
   col:'{vec3 d=mix(vec3(.78,.60,.36),vec3(.88,.75,.53),fb(P*vec3(1.2,.5,1.2)));d*=.94+.1*ns(P*vec3(9.,1.6,9.));diffuseColor.rgb=decay(d,P,.7);if(isComp(P)>.5)diffuseColor.rgb=comp(P);}',nor:G3('fb','2.6','.16')},'dentin'));
  const pg=E0;
  this.m.cavity=add(pg,mat({side:THREE.BackSide,roughness:.42,clearcoat:.35,clearcoatRoughness:.3},{disc:CLIP+'if(sD<.5)discard;if(cut<.5)discard;',col:'{vec3 d=vec3(.80,.58,.38);float dp=smoothstep(0.,-1.6,P.z-clipZ);diffuseColor.rgb=mix(d,mix(vec3(.92,.54,.52),vec3(.84,.24,.27),pulpI),sP*.9*(1.-rc))*(.80+.35*fb(P*1.6))*mix(1.18,.85,dp);}',nor:G3('fb','2.2','.35')},'cavity'));
  this.m.pulp=add(pg,mat({transparent:true,roughness:.3,clearcoat:.7,depthWrite:false},{vert:'transformed+=normal*pulpI*.05*(.6+.4*sin(time*7.));',
   disc:'if(sP<.5||(sD>.5&&cut>.5))discard;'+CLIP,col:'{diffuseColor.rgb=mix(vec3(.93,.55,.53),vec3(.86,.26,.29),pulpI)*(.8+.4*fb(P*1.5));float f=1.-abs(dot(normalize(vViewPosition),normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)))));diffuseColor.a=.30+.5*f*f;}',nor:G3('fb','2.2','.3')},'pulp'),5);
  const lim=(n,a,b,c)=>`if(boneD>.01){float L=${a}-boneD*(${b}+${c}*exp(-transformed.x*transformed.x/60.));transformed.y=min(transformed.y,L+.03*(1.-exp(-max(0.,transformed.y-L))));}`;
  this.m.gum=add(E0,mat({roughness:.36,clearcoat:.75,clearcoatRoughness:.16},{sss:SSS('vec3(1.,.55,.46)','1.25'),ao:1,vert:lim('g','3.5','1.4','4.2')+'transformed+=normal*vec3(cax,1.,1.-cax)*gumI*.22*smoothstep(-6.,1.,transformed.y);',disc:CLIP+'if(sG<.5)discard;if(V(P).x<-.05||(damU>.5&&P.y>damY(P)-.12))discard;',
   col:`{float near=smoothstep(2.6,.1,V(P).x);float att=smoothstep(-5.2,-2.2,P.y+1.2*(fb(P*.35)-.5));vec3 g=mix(vec3(.90,.62,.59),mix(vec3(.90,.63,.60),vec3(.93,.69,.65),fb(P*.7)),att);g=mix(g,vec3(.88,.55,.53),near*.45*att);
     float ve=smoothstep(.035,.0,abs(fb(P*vec3(.42,.30,.42)+20.)-.5))+.6*smoothstep(.03,.0,abs(fb(P*vec3(.8,.6,.8)+5.)-.5));g=mix(g,vec3(.82,.46,.47),clamp(ve,0.,1.)*.35*(1.-att));g=mix(g,vec3(.88,.33,.35)*(.88+.3*fb(P*2.)),gumI*(.25+.65*near));diffuseColor.rgb=g;}`,
   nor:`${G3('ns','vec3(3.2)','.20*(1.-gumI*.8)*smoothstep(-5.,-2.,P.y)')}+${G3('fb','.8','.22')}`},'gum'));
  this.m.bone=add(E0,mat({roughness:.72},{sss:SSS('vec3(1.,.86,.70)','.5'),ao:1,vert:lim('b','1.2','1.','6.6'),disc:CLIP+'if(sB<.5||(cut<.5&&sG>.5))discard;if(V(P).x<.1)discard;{float a=absc>0.?length(P-A1-vec3(0.,-.9,0.))-(.5+absc*1.7):9.;if(a<0.)discard;}',
   col:'{float n=fb(P*1.2);diffuseColor.rgb=mix(vec3(.88,.80,.67),vec3(.95,.90,.80),n);float por=smoothstep(.33,.24,ns(P*1.7));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.25,.18),por*.75);}',nor:`${G3('fb','2.2','.5')}`},'bone'));
  // Плоскости среза
  const cm=mat({roughness:.4,clearcoat:.55,clearcoatRoughness:.22},{sss:'',
   pre:TRAB+`float mt=0.;vec3 vv;vec3 gN=vec3(0.);float dpx=0.;
   vec3 capCol(vec3 p,vec3 pn){vec3 v=V(p),w=W(p);vv=v;float hl=hole(p);
    if(alone(p))discard;if(hl<0.&&v.x<0.)discard;
    float ab=absc>0.?length(p-A1-vec3(0.,-1.,0.))-(.45+absc*1.7)+(fb(p*1.3)-.5)*.7:9.;
    vec2 cc=canC(p);float cn=canD(p);float ap=min(seg(p,A1,B1),seg(p,A2,B2))-.3;
    if(v.x<0.){
     if(v.z<0.){if(gp>.01&&p.y<mix(A1.y,PIT.y-3.4*CS*PR[1][1],gp)+.1*sin(p.x*4.)){mt=1.;return vec3(.96,.66,.48)*(.97+.05*fb(p*3.));}discard;}
     if(isComp(p)>.5){mt=1.;float ly=abs(fract((p.y-2.4)/1.35)-.5);return comp(p)*(1.-.10*smoothstep(.03,.0,ly));}
     float e=.35;vec3 gr=vec3(V(p+vec3(e,0,0)).z-V(p-vec3(e,0,0)).z,V(p+vec3(0,e,0)).z-V(p-vec3(0,e,0)).z,V(p+vec3(0,0,e)).z-V(p-vec3(0,0,e)).z);gr-=pn*dot(gr,pn);gr=normalize(gr+1e-4);
     if(v.y<0.){ if(sD<.5)discard;mt=2.;
       float s=0.;for(int i=-4;i<=4;i++)s+=ns((p+gr*float(i)*.16)*6.5);s/=9.;float s2=0.;for(int i=-3;i<=3;i++)s2+=ns((p+gr*float(i)*.045)*24.);s2/=7.;
       vec3 c=mix(vec3(.90,.76,.54),vec3(.96,.86,.68),smoothstep(-3.6,-.2,v.y+fb(p*.8)*1.2-.6));c*=.95+.16*(s-.5)*2.+.20*(s2-.5)*2.;c=mix(c,c*vec3(.93,.86,.74),smoothstep(.35,.65,fb(p*.5+7.))*.5);c=mix(c,vec3(.90,.74,.55),smoothstep(.4,.0,v.z)*.55);c*=mix(.93,1.,smoothstep(0.,-.18,v.y));return decay(c,p,.8);}
     bool en=w.z>0.;if((en?sE:sC)<.5)discard;
     if(en){mt=3.;float s=0.;for(int i=-3;i<=3;i++)s+=ns((p+gr*float(i)*.06)*15.);s/=7.;float rz=.5+.5*sin(v.y*11.+w.z*2.4+fb(p*.8)*3.);float th=smoothstep(0.,1.3,v.y);
       vec3 c=mix(vec3(.93,.90,.82),vec3(.97,.965,.94),th);c*=.95+.2*(s-.5);c=mix(c,vec3(.72,.62,.47),rz*.12*smoothstep(.1,.6,v.y));c=mix(c,vec3(.84,.86,.86),smoothstep(-.5,-.05,v.x)*.3);return decay(c,p,.1);}
     mt=2.;return vec3(.72,.56,.36)*(.9+.2*fb(p*4.));}
    if(w.x>0.)discard;
    if(ab<0.&&sB>.5){mt=5.;return mix(vec3(.95,.90,.66),vec3(.90,.50,.45),smoothstep(-.7,0.,ab)+fb(p*2.)*.3-.15);}
    if(ap<0.&&cn>0.&&w.y<.3){mt=5.;return vec3(.84,.50,.45);}
    if(cn<0.&&w.y<.3){if(cax<.5&&cc.y>p.z+.1){mt=5.;return vec3(.86,.55,.50);}if(cax<.5&&abs(pn.x)>.5||cax>.5&&cut<.5){mt=5.;return vec3(.88,.58,.52);}discard;}
    if(v.x<.24&&w.y<.55){ if(sL<.5)discard;mt=4.;vec3 g2=normalize(vec3(V(p+vec3(.1,0,0)).x-V(p-vec3(.1,0,0)).x,V(p+vec3(0,.1,0)).x-V(p-vec3(0,.1,0)).x,0.)+1e-4);float s=0.;for(int i=-2;i<=2;i++)s+=ns((p+g2*float(i)*.07)*vec3(22.));return mix(vec3(.86,.52,.50),vec3(.95,.76,.71),smoothstep(.35,.65,s/5.));}
    if(w.y<0.){ if(sB<.5)discard;mt=6.;float cort=smoothstep(1.35,.75,-w.y+.5*(fb(p*.7)-.5));cort=max(cort,smoothstep(.62,.36,min(v.x,abs(cn)+.1)));cort*=.17;
      vec3 rd=normalize(p-cameraPosition);float d0=trb(p)-cort,dep=0.,d=d0;vec3 q=p;float px=dpx;
      if(d0>0.){float st=.13;for(int i=0;i<10;i++){dep+=st;q=p+rd*dep;d=trb(q)-cort;if(d<0.)break;st*=1.13;}if(d<0.){dep-=st*.5;q=p+rd*dep;}}
      vec3 e=vec3(.09,0.,0.);vec3 gn=vec3(trb(q+e.xyy)-trb(q-e.xyy),trb(q+e.yxy)-trb(q-e.yxy),trb(q+e.yyx)-trb(q-e.yyx))/.18;
      vec3 bc=mix(vec3(.90,.80,.64),vec3(.965,.91,.80),fb(q*1.6));bc*=.93+.12*ns(q*vec3(7.,11.,7.));
      if(d0<0.){mt=6.;gN=gn*smoothstep(-.075,-.005,d0)*2.3+(vec3(fb(p*4.),fb(p*4.+3.),fb(p*4.+6.))-.5)*.35;float osteo=smoothstep(.10,.03,abs(cell2(p.xy*2.1).x-.16))*smoothstep(.02,.008,px);bc=mix(bc,vec3(.74,.58,.42),osteo*.35);return mix(bc,bc*vec3(.93,.80,.72),smoothstep(-.03,0.,d0));}
      mt=5.;vec3 mr=mix(vec3(.86,.33,.30),vec3(.95,.54,.47),fb(p*1.5+3.));vec3 fc=cell2(p.xy*4.6+fb(p*2.)*1.2);float fatz=smoothstep(.42,.62,fb(p*.9+31.));float bub=smoothstep(.0,.16,fc.y-fc.x);mr=mix(mr,mix(vec3(.90,.46,.40),mix(vec3(.96,.80,.60),vec3(.99,.88,.70),fc.z),bub),fatz*.75);mr*=.86+.22*ns(p*9.);
      gN=vec3((fb(p*2.6)-.5),(fb(p*2.6+4.)-.5),0.)*.7-vec3(gn.xy,0.)*smoothstep(.05,.0,d0)*1.0;
      float sha=max(0.,dot(normalize(gn+1e-4),normalize(vec3(-.42,.66,.62))));vec3 back=d<0.?bc*(.66+.45*sha)*mix(1.,.72,smoothstep(0.,1.6,dep)):mr*.72;float op=1.-exp(-dep*1.15);vec3 c=mix(back*vec3(1.06,.80,.74),mr*(1.-.16*smoothstep(0.,1.4,dep)),clamp(op,.22,.93));return c*mix(.80,1.,smoothstep(0.,.05,d0));}
    if(sG<.5||(damU>.5&&p.y>damY(p)-.12))discard;mt=5.;vec3 g=mix(vec3(.88,.56,.54),vec3(.93,.68,.65),fb(p*vec3(2.,2.,2.)));g=mix(vec3(.95,.74,.70),g,smoothstep(0.,.28,-w.x));g=mix(g,vec3(.86,.30,.32),gumI*.6*smoothstep(4.,0.,v.x));return g;}`,
   disc:'if(gone(P-ON*.02))discard;',col:'if(!gl_FrontFacing)discard;dpx=length(fwidth(P));diffuseColor.rgb=min(capCol(P,ON)*vec3(1.05,1.035,1.01),1.);',rough:'roughnessFactor=mt>5.5?.58:mt>4.5?.20:mt>2.5&&mt<3.5?.22:.46;',emi:'if(mt>1.5&&mt<2.5&&cold>.0&&1.>0.){float w=smoothstep(.5,.0,abs(vv.y+cold*3.2))*step(-2.,P.y);totalEmissiveRadiance+=vec3(.25,.75,1.)*w*.7;}if(hiA>.01){vec3 hw=W(P);float kk=vv.x<0.?(vv.y<0.?1.:hw.z>0.?2.:3.):(vv.x<.24&&hw.y<.55)?4.:hw.y<0.?5.:6.;if(abs(kk-hiT)<.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.55,.62,.42)*hiA*(.8+.2*sin(time*4.));else diffuseColor.rgb*=1.-.6*hiA;}',
   nor:`gN+${G3('fb','3.4','(mt>4.5?.10:.04)')}`},'cap2');
  this.m.cap=add(new THREE.PlaneGeometry(29.2,42),cm);this.m.cap.position.set(0,-7,0);
  const pm=mat({transparent:true,roughness:.16,clearcoat:1,clearcoatRoughness:.12,depthWrite:false},{sss:SSS('vec3(1.,.55,.5)','1.2'),pre:'float pz=0.;',
   disc:'if(gone(P-ON*.02)||sP<.5||rc>.5)discard;{vec3 v=V(P);pz=v.z;if(v.x>0.||pz>0.||hole(P)<0.)discard;if(rc>.01&&P.y>mix(topY,A1.y,rc*2.))discard;}',
   col:`{float ed=smoothstep(-.34,-.02,pz),od=smoothstep(-.15,-.07,pz);vec3 c=mix(vec3(.90,.46,.45),vec3(.95,.60,.57),fb(P*1.3));c=mix(c,vec3(.80,.16,.19),pulpI*.65);
     float a1=abs(fb(P*1.7+13.)-.5),a2=abs(fb(P*3.1+41.)-.5);float cp=smoothstep(.030,.006,a1)*.8+smoothstep(.032,.008,a2)*.55;c=mix(c,vec3(.72,.12,.15),clamp(cp,0.,1.)*(.55+.4*pulpI)*(1.-od));
     float cel=smoothstep(.35,.65,ns(P*vec3(26.)));c=mix(c,mix(vec3(.80,.45,.60),vec3(.93,.66,.70),cel),od*.85);diffuseColor.rgb=c;diffuseColor.a=mix(.30+.22*pulpI,.80,ed*.7)+cp*.22;}`,
   nor:`${G3('fb','1.7','.55')}+${G3('fb','4.2','.20')}`},'pgel');
  this.m.gel_=add(new THREE.PlaneGeometry(14,34),pm,4);this.m.gel_.position.set(0,-4,0);
  this.ends=[-1,1].map(q=>add(new THREE.PlaneGeometry(31,42),cm));
  // Стенки полости: трассировка луча внутри объёма
  this.m.hole=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,
   vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:GL+`varying vec3 vP;uniform mat4 projectionMatrix;
   bool solid(vec3 p,out vec3 v){v=V(p);if(v.x>0.||v.z<0.)return false;if(gone(p))return false;if(v.y<0.?sD<.5:sE<.5)return false;return hole(p)>0.;}
   void main(){vec3 rd=normalize(vP-cameraPosition),lo=HB-HH,hi=HB+HH;vec3 a=(lo-cameraPosition)/rd,b=(hi-cameraPosition)/rd,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(mx.x,min(mx.y,mx.z));
    if(cut>.5&&rd.z<0.){t0=max(t0,(clipZ-cameraPosition.z)/rd.z);}
    float st=(t1-t0)/84.;bool in0=false;float t=t0+st*.5;vec3 v;bool hit=false;
    for(int i=0;i<84;i++){vec3 p=cameraPosition+rd*t;bool s=solid(p,v);if(s){hit=in0;break;}in0=v.x<.14&&hole(p)<.0;t+=st;}
    if(!hit)discard;float l=t-st,h=t;for(int i=0;i<7;i++){float m=.5*(l+h);if(solid(cameraPosition+rd*m,v))h=m;else l=m;}
    vec3 p=cameraPosition+rd*h;v=V(p);float e=.07;vec3 n=-normalize(vec3(hole(p+vec3(e,0,0))-hole(p-vec3(e,0,0)),hole(p+vec3(0,e,0))-hole(p-vec3(0,e,0)),hole(p+vec3(0,0,e))-hole(p-vec3(0,0,e))));
    float dj=smoothstep(-.06,.06,v.y);vec3 c=mix(mix(vec3(.80,.62,.38),vec3(.89,.76,.54),fb(p*vec3(3.,1.2,3.))),vec3(.88,.85,.78),dj);float dirty=chip>.01?0.:1.-smoothstep(.35,1.,prep);
    vec3 br=mix(vec3(.60,.40,.22),vec3(.27,.15,.08),fb(p*1.8));c=mix(c,br,dirty*.94);if(isComp(p-n*.1)>.5)c=comp(p);
    c=mix(c,vec3(.04,.18,.80),gel*.9);
    n=normalize(n+(vec3(fb(p*3.),fb(p*3.+3.),fb(p*3.+6.))-.5)*(.18+dirty*1.5));
    vec3 L=normalize(vec3(-.42,.66,.62)),H=normalize(L-rd);float depth=chip>.01?.1:clamp(-Lq(p).y/4.6,0.,1.);float ao=mix(1.,.36,depth);
    c=pow(max(c,0.),vec3(1.9))*.86;vec3 col=c*(max(dot(n,L),0.)*1.15+.34+.2*n.y)*ao+pow(max(dot(n,H),0.),50.)*(.12+gel*.5);if(bnd1>.01){float lv=mix(-5.,1.2,bnd1);float q=Lq(p).y+.35*(fb(p*1.4)-.5);float w=smoothstep(lv,lv-.25,q);col=mix(col,col*vec3(1.10,1.02,.84)+pow(max(dot(n,H),0.),18.)*.55+pow(1.-max(dot(n,-rd),0.),3.)*.22,w);col+=vec3(.9,.8,.4)*smoothstep(.16,.0,abs(q-lv))*.5*step(bnd1,.98);}
    gl_FragColor=vec4(col,1.);vec4 cp=projectionMatrix*viewMatrix*vec4(p,1.);gl_FragDepth=clamp(cp.z/cp.w*.5+.5,0.,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));this.m.hole.frustumCulled=false;s.add(this.m.hole);
  this.m.canal=add(E0,mat({side:THREE.BackSide,roughness:.7},{disc:'if(P.z>clipZ||(cut<.5&&cax<.5)||sB<.5)discard;',col:'diffuseColor.rgb=mix(vec3(.90,.70,.60),vec3(.84,.55,.48),fb(P*1.6));'},'canal'));
  this.xray();this.tools();this.particles();}
 // ───────── загрузка выбранного зуба
 async load(key,get){this.wantKey=key;if(this.key_===key)return;const c=this.cache[key]??=await get(key);if(this.wantKey!==key)return;const d=c.d,v=d.vol;if(!c.g){c.g={};for(const k of['tooth','dentin','pulp','gum','bone'])c.g[k]=unpack(d[k]);c.a=tex3(c.A,v.n,v.cols);c.b=tex3(c.B,v.n,v.cols);for(const k of['tooth','dentin','pulp','gum','bone'])delete d[k]}
  this.key_=key;this.d=d;U.vol.value=c.a;U.volB.value=c.b;this.D=c.a.D;this.DB=c.b.D;this.dn=v.n;this.dv=v;U.vLo.value.set(...v.lo);U.vSz.value.set(...v.n.map(x=>x*v.h));
  for(const k of['tooth','dentin','gum','bone'])this.m[k].geometry=c.g[k];this.m.cavity.geometry=this.m.pulp.geometry=c.g.pulp;
  const V3=THREE.Vector3,n=new V3(...d.pit.n),mol=key==='mol';U.PIT.value.set(...d.pit.p);const Q=this.pq=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),n);U.PR.value.setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(Q.clone().invert()));U.CS.value=d.pit.s;U.LW.value={mol:1,pre:1.42,can:1.05,inc:1.05}[key];U.topY.value=d.top;
  const cn=d.canal,ev=(q,t)=>q[0]+t*(q[1]+t*q[2]);this.cAt=t=>cn.ax?new V3(ev(cn.o,t),ev(cn.y,t),t):new V3(t,ev(cn.y,t),ev(cn.o,t));this.cT=cn.ax?6.6:10.2;U.cyq.value.set(...cn.y);U.coq.value.set(...cn.o);U.cax.value=cn.ax?1:0;U.crad.value=cn.r;
  const ap=d.apex.map(a=>new V3(...a)).reverse(),bs=ap.map(a=>this.cAt(cn.ax?0:a.x));U.A1.value.copy(ap[0]).y-=.2;U.A2.value.copy(ap[ap.length-1]).y-=.2;U.B1.value.copy(bs[0]);U.B2.value.copy(bs[bs.length-1]);U.bnd.value.set(...d.ends);
  U.CN.value.set(...(mol?[-.62,.6,.5]:key==='pre'?[-.55,.8,.25]:[-.68,.72,.14])).normalize();U.CP.value.set(...(mol?[-3.4,6.6,2.2]:key==='pre'?[-1.6,d.top-2.4,.6]:key==='can'?[-1.1,d.top-2.6,.5]:[-1.,d.top-2.2,.5]));
  const N=40,cc=new THREE.CatmullRomCurve3([...Array(17)].map((_,i)=>this.cAt(-this.cT+i/8*this.cT)));this.cc=cc;this.m.canal.geometry=new THREE.TubeGeometry(cc,N,cn.r+.02,20);
  this.ends.forEach((o,i)=>{const q=i?1:-1;if(cn.ax){o.rotation.y=q>0?0:Math.PI;o.position.set(0,-7,q*(d.ends[1]-.03))}else{o.rotation.y=q*Math.PI/2;o.position.set(q*(d.ends[0]-.03),-7,0)}});
  if(this.vg){this.scene.remove(this.vg);this.vg.traverse(o=>o.geometry?.dispose())}this.vessels(d);this.dam_(d.w);this.tg.position.copy(U.PIT.value);this.tg.quaternion.copy(Q);this.anchors();this.reset()}
 // точки для подписей ищем по самой модели
 anchors(){const v=new THREE.Vector3,c=(x,y)=>this.classify(v.set(x,y,.12)),t=this.d.top,an=this.an={};let px=0;for(const y of[1,.5,0,1.8]){let a=0,n=0;for(let x=-5;x<5;x+=.1)if(c(x,y)[2]<-.05){a+=x;n++}if(n){px=a/n;an.pulp=[px,y];break}}an.pulp??=[0,.5];for(let y=t+.5;y>2;y-=.1)if(c(px,y)[0]<-.55){an.enamel=[px,y];break}{let a=null,b=null;for(let x=px;x<7;x+=.05){const q=c(x,2.6);if(a===null&&q[2]>.05)a=x;if(a!==null&&q[1]>0){b=x;break}}an.dentin=[((a??1)+(b??2.4))/2,2.6]}for(let x=-9;x<2;x+=.05)if(c(x,-5)[0]<.16){an.pdl=[x,-5];break}for(let x=9;x>-2;x-=.05)if(c(x,-6.4)[0]<-.08){an.cement=[x,-6.4];break}for(let y=6;y>-3;y-=.1)if(c(-7.2,y)[3]<-.4){an.gum=[-7.2,y-.2];break}an.bone=[6.9,-8.4];an.vessels=[-6.6,this.cAt(-6.6).y+.35];const s=this.paths.nerve[1]?.c.getPoint(.32);an.nerve=s?[s.x,s.y]:[2,-6];an.pdl??=[-3,-5];an.cement??=[3,-6.4];an.gum??=[-7,1]}
 // ───────── сосуды и нервы: ветвящиеся деревья, которые растут внутри пульпы и соединяются капиллярами
 vessels(data){const g=this.vg=new THREE.Group;this.scene.add(g);const V3=THREE.Vector3;let sd=91;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const dv=this.dv,[na,nb,nc]=this.dn,D=this.D,dP=p=>{const i=Math.round((p.x-dv.lo[0])/dv.h-.5),j=Math.round((p.y-dv.lo[1])/dv.h-.5),k=Math.round((p.z-dv.lo[2])/dv.h-.5);return i<0||j<0||k<0||i>=na||j>=nb||k>=nc?4:(D[(k*nb*na+j*na+i)*4+2]/255-.5)*8};
  const R=data.roots.map(r=>r.map(p=>new V3(...p))),one=R.length===1,ks=one?.8:1;const T=this.cT,cs=this.d.canal.r/1.32;const lo=Math.min(...R.map(r=>r[r.length-1].y))-(one?7:1.5);
  // точки, к которым тянутся ветви
  const cand=[];for(let k=0;k<nc;k++)for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const d=(D[(k*nb*na+j*na+i)*4+2]/255-.5)*8;if(d>-.08)continue;const y=dv.lo[1]+(j+.5)*dv.h;if(y<lo)continue;cand.push([dv.lo[0]+(i+rn())*dv.h,y,dv.lo[2]+(k+rn())*dv.h,d])}
  const pickA=(n,min,f)=>{const a=[];for(let q=0;q<n*14&&a.length<n;q++){const c=cand[rn()*cand.length|0];if(!f(c))continue;const v=new V3(c[0],c[1],c[2]);if(a.every(b=>b.distanceToSquared(v)>min*min))a.push(v)}return a};
  this.paths={art:[],vein:[],nerve:[]};const leaves={};const parts={art:[],vein:[],nerve:[],cap:[]};
  const tube=(kd,pts,r0,r1,s0,seg,N=7)=>{const c=new THREE.CatmullRomCurve3(pts),L=c.getLength(),n=seg||Math.max(3,Math.ceil(L/.16)),fr=c.computeFrenetFrames(n),pos=[],nor=[],aS=[],aA=[],ix=[];for(let i=0;i<=n;i++){const u=i/n,p=c.getPointAt(u),r=r0+(r1-r0)*u;for(let j=0;j<=N;j++){const a=j/N*6.2832,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));pos.push(p.x+d.x*r,p.y+d.y*r,p.z+d.z*r);nor.push(d.x,d.y,d.z);aS.push(kd==='cap'?u:s0+L*u);aA.push(a);if(i&&j){const k=(i-1)*(N+1)+j-1;ix.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}}}parts[kd].push([pos,nor,aS,aA,ix]);return{c,L,r0,r1}};
  for(const[kd,ph,rad0]of[['art',.2,.135],['vein',2.4,.165],['nerve',4.4,.13]]){const rad=rad0*ks,oy={art:.40,vein:-.44,nerve:.02}[kd],oz={art:.30,vein:.22,nerve:-.42}[kd];const at=(t,k)=>{const p=this.cAt(Math.max(-T,Math.min(T,t)));p.y+=oy*k*cs;p.z+=oz*k*cs;return p};
   const mc=tube(kd,[...Array(17)].map((_,i)=>{const p=at(-T+i/8*T,1);p.y+=.07*Math.sin(i*1.1+ph);return p}),rad0*2.9*cs,rad0*2.9*cs,0,130,18);this.paths[kd].push({c:mc.c,r:rad0*2.9*cs*.72,w:11});
   const nodes=[];const nn=(p,par,s)=>{nodes.push({p,par,s,ch:[],r:0});if(par>=0)nodes[par].ch.push(nodes.length-1);return nodes.length-1};const roots=[];
   R.forEach((r,ri)=>{const off=(i,k)=>{const a=ph+i*.42;return new V3(Math.cos(a)*k,0,Math.sin(a)*k*.8)};const b0=r[0].x,sg=kd==='vein'?1:-1;const stem=[at(b0+sg*1.5,1),at(b0+sg*.5,1).lerp(r[0],.34),new V3(r[0].x,r[0].y-.55,r[0].z).add(off(0,.05)),...r.map((p,i)=>{const w=Math.max(.05,Math.min(one?.12:.24,-dP(p)*.5));return p.clone().add(off(i,w))})];const top=r[r.length-1];const cx=new V3(...data.cham);if(!one)stem.push(top.clone().lerp(cx,.4).add(off(8,.3)));const c=new THREE.CatmullRomCurve3(stem),L=c.getLength(),n=Math.round(L/.3);let par=-1;for(let i=0;i<=n;i++){par=nn(c.getPointAt(i/n),par,L*i/n);nodes[par].stem=1;if(i===0)roots.push(par)}});
   // рост к точкам
   let A=kd==='nerve'?pickA(one?60:95,.42,c=>c[3]>-.45):pickA(one?75:130,.40,c=>c[3]>-.6);const step=.26;for(let it=0;it<46&&A.length;it++){const pull=new Map;for(const a of A){let b=-1,bd=one?5:3.4;for(let i=0;i<nodes.length;i++){if(nodes[i].stem&&nodes[i].p.y<lo-.4)continue;const d=nodes[i].p.distanceTo(a);if(d<bd){bd=d;b=i}}if(b>=0){const v=pull.get(b)||new V3;v.add(a.clone().sub(nodes[b].p).normalize());pull.set(b,v)}}if(!pull.size)break;const m0=nodes.length;for(const[b,v]of pull){v.normalize();const pr=nodes[b].par;if(pr>=0)v.addScaledVector(nodes[b].p.clone().sub(nodes[pr].p).normalize(),.55);v.x+=(rn()-.5)*.5;v.z+=(rn()-.5)*.5;v.normalize();const q=nodes[b].p.clone().addScaledVector(v,step);if(dP(q)>-.05)q.lerp(nodes[b].p,.45);if(dP(q)>-.01)continue;nn(q,b,nodes[b].s+step)}if(nodes.length===m0)break;A=A.filter(a=>{for(let i=m0;i<nodes.length;i++)if(nodes[i].p.distanceTo(a)<.32)return false;return true})}
   for(let k=0;k<2;k++)nodes.forEach(o=>{if(o.stem||o.par<0||!o.ch.length)return;const a=nodes[o.par].p.clone();let n=1;for(const c of o.ch){a.add(nodes[c].p);n++}o.p.lerp(a.multiplyScalar(1/n),.45)});
   const tip=kd==='nerve'?.013:.019;for(let i=nodes.length-1;i>=0;i--){const o=nodes[i];o.r=o.ch.length?Math.cbrt(o.ch.reduce((s,c)=>s+nodes[c].r**3,0)):tip}const mx=Math.max(...roots.map(r=>nodes[r].r));for(const o of nodes)o.r=tip+(o.r-tip)*(rad-tip)/(mx-tip);
   leaves[kd]=nodes.filter(o=>!o.ch.length).map(o=>o.p);const st=roots.map(r=>[r,null]);while(st.length){const[i0,pre]=st.pop();const ch=pre==null?[i0]:[pre,i0];let i=i0;while(nodes[i].ch.length){const b=nodes[i].ch.reduce((a,c)=>nodes[c].r>nodes[a].r?c:a);for(const c of nodes[i].ch)if(c!==b)st.push([c,i]);ch.push(b);i=b}if(ch.length<2)continue;const P=ch.map(k=>nodes[k].p);const big=nodes[i0].r>.07;
    // радиус меняется вдоль ветви: режем на куски
    const k0=pre==null?0:1;for(let a=0;a<ch.length-1;a+=8){const e=Math.min(ch.length-1,a+8);const q=P.slice(a,e+1);if(q.length<2)break;tube(kd,q,Math.min(nodes[ch[Math.max(a,k0)]].r,pre==null?9:nodes[i0].r),nodes[ch[e]].r,nodes[ch[a]].s,Math.max(2,(e-a)*2),big?12:6)}
    if(P.length>5)this.paths[kd].push({c:new THREE.CatmullRomCurve3(P),r:nodes[i0].r*.55,w:pre==null?13:1.6})}}
  // капилляры: петли от артерии к вене
  this.tag={};for(const kd of['art','vein','nerve']){let b=null,bd=9;for(const p of this.paths[kd].slice(1))for(const u of[.45,.6,.75,.88]){const q=p.c.getPoint(u),e=Math.abs(q.y-({art:2.2,vein:.2,nerve:-1.6}[kd]))+Math.abs(q.z)*.5;if(e<bd){bd=e;b=q}}this.tag[kd]=b?b.toArray():[0,0,0]}
  const vl=leaves.vein.slice();leaves.art.forEach((a,i)=>{const o=vl.map(v=>[v.distanceTo(a),v]).sort((x,y)=>x[0]-y[0]);for(let k=0;k<2&&k<o.length;k++){const[d,v]=o[k];if(d>1.5||d<.1)continue;const m=a.clone().lerp(v,.35).add(new V3((rn()-.5)*.4,(rn()-.2)*.4,(rn()-.5)*.35)),m2=a.clone().lerp(v,.68).add(new V3((rn()-.5)*.4,(rn()-.2)*.4,(rn()-.5)*.35));tube('cap',[a,m,m2,v],.016,.016,0,12,5);if(!this.tag.cap||Math.abs(m.y-3)+Math.abs(m.z-.2)*2<Math.abs(this.tag.cap[1]-3)+Math.abs(this.tag.cap[2]-.2)*2)this.tag.cap=m.toArray()}});
  for(const kd of['art','vein','nerve','cap']){let n=0,k=0;const G=parts[kd];G.forEach(x=>{n+=x[0].length;k+=x[4].length});const P=new Float32Array(n),Nn=new Float32Array(n),S=new Float32Array(n/3),An=new Float32Array(n/3),I=new Uint32Array(k);let a=0,b=0;for(const x of G){P.set(x[0],a);Nn.set(x[1],a);S.set(x[2],a/3);An.set(x[3],a/3);for(let i=0;i<x[4].length;i++)I[b+i]=x[4][i]+a/3;a+=x[0].length;b+=x[4].length}
   const ge=new THREE.BufferGeometry;ge.setAttribute('position',new THREE.BufferAttribute(P,3));ge.setAttribute('normal',new THREE.BufferAttribute(Nn,3));ge.setAttribute('aS',new THREE.BufferAttribute(S,1));ge.setAttribute('aA',new THREE.BufferAttribute(An,1));ge.setIndex(new THREE.BufferAttribute(I,1));
   const ner=kd==='nerve',art=kd==='art',cap=kd==='cap';this.vm??={};const m=this.vm[kd]??=this.vmat(kd,ner,art,cap);const o=new THREE.Mesh(ge,m);o.renderOrder=5;o.frustumCulled=false;g.add(o);this.m[kd==='cap'?'cap_':kd]=o}
  const L=new THREE.LatheGeometry([[0,.012],[.02,.013],[.042,.022],[.056,.018],[.06,0],[.056,-.018],[.042,-.022],[.02,-.013],[0,-.012]].map(p=>new THREE.Vector2(...p)),14);const NR=900,rb=this.rbc=new THREE.InstancedMesh(L,this.rbm??=new THREE.MeshPhysicalMaterial({color:0xe8372f,roughness:.32,clearcoat:.5,emissive:0x5a0505,side:THREE.DoubleSide}),NR);rb.frustumCulled=false;rb.renderOrder=6;g.add(rb);
  const wl=[];for(const kd of['art','vein'])for(const p of this.paths[kd])if(p.r>.03)wl.push([p,kd,p.w]);const tot=wl.reduce((s,x)=>s+x[2],0);this.rb=[...Array(NR)].map(()=>{let q=rn()*tot,k=0;while(k<wl.length-1&&(q-=wl[k][2])>0)k++;const[p,kd]=wl[k],a=rn()*6.28,d=Math.sqrt(rn());const len=p.len??=p.c.getLength();return{p,u:rn(),v:(kd==='art'?1.5:-.95)*(1.1-d*.5)/len,a,d,r:rn()*6,k:.6+rn(),z:Math.min(1.7,p.r/.06)*(.95+rn()*.2)}});this.imp??={value:0}}
 vmat(kd,ner,art,cap){const m=mat({color:{art:0xe0453d,vein:0x4c62ad,nerve:0xffe9ae,cap:0xffffff}[kd],roughness:ner?.42:.26,clearcoat:ner?.35:.9,clearcoatRoughness:.18,side:THREE.DoubleSide,_raw:1},{sss:SSS(ner?'vec3(1.,.9,.6)':'vec3(1.,.5,.45)','.9'),pre:'varying float vS,vA;uniform float imp,opn;',
    disc:`if(cut>.5&&P.z>clipZ+(canD(P)<.3?1.2:.55))discard;if(rc>.01&&canD(P)>.5&&P.y>mix(topY,A1.y-1.,rc))discard;${ner?'':cap?'if(opn>.5)discard;':'if(opn>.5&&dot(ON,normalize(cameraPosition-P))>.12&&gl_FrontFacing)discard;'}`,
    col:ner?'{float f=ns(vec3(vS*1.3,cos(vA*3.)*2.4,sin(vA*3.)*2.4));diffuseColor.rgb*=.80+.34*f;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.60,.74),numb*smoothstep(-1.,1.5,numb*30.-vS));}':cap?'{diffuseColor.rgb=mix(vec3(.92,.24,.20),vec3(.52,.32,.66),smoothstep(.25,.85,vS));}':`{float fl=ns(vec3(vS*6.${art?'-':'+'}time*${art?'5.2':'2.6'}*flow,cos(vA)*1.6,sin(vA)*1.6));float beat=pow(max(0.,sin(time*3.4-vS*.35)),5.)*flow;float fr=abs(dot(normalize(cameraPosition-P),ON));if(gl_FrontFacing){diffuseColor.rgb*=mix(.62,1.22,fl)*mix(.72,1.08,fr);${art?'diffuseColor.rgb*=1.+beat*.28;':''}}else{diffuseColor.rgb=mix(${art?'vec3(.80,.20,.19),vec3(.93,.42,.38)':'vec3(.42,.20,.36),vec3(.62,.36,.50)'},fb(vec3(vS*2.,cos(vA)*1.5,sin(vA)*1.5)));}}`,
    emi:ner?'{float s=vS-(26.-imp*30.);float a=exp(-s*s*2.2)*step(.001,imp);float s2=vS-(29.-imp*30.);a+=.6*exp(-s2*s2*2.2)*step(.001,imp);totalEmissiveRadiance+=vec3(1.,.92,.5)*a*3.4;float am=pow(max(0.,sin(vS*.55+time*2.1)),40.);totalEmissiveRadiance+=vec3(1.,.85,.35)*am*.55*(1.-numb);}':'totalEmissiveRadiance+=diffuseColor.rgb*.12;'},'ves3'+kd);
  const obc=m.onBeforeCompile;m.onBeforeCompile=s=>{obc(s);s.uniforms.imp=this.imp??=({value:0});s.uniforms.opn=this.opn??=({value:0});s.vertexShader='attribute float aS,aA;varying float vS,vA;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aS;vA=aA;'+(art?'transformed+=normal*.028*pow(max(0.,sin(time*3.4-aS*.35)),5.);':''))};return m}
 xray(){this.xr=new THREE.Mesh(new THREE.PlaneGeometry(29,34),new THREE.ShaderMaterial({uniforms:U,transparent:true,vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:GL+`varying vec3 vP;void main(){float a=0.;for(int i=0;i<44;i++){float sg=-10.+float(i)*.45+.25*h31(vP*9.);vec3 p=cax<.5?vec3(vP.xy,sg):vec3(sg,vP.y,-vP.x);vec3 v=V(p);float h=hole0(p);
   if(v.x<0.){float d=v.z<0.?.18:(v.y<0.?1.:(W(p).z>0.?2.5:1.));if(h<0.)d=isComp(p)>.5?3.6:.03;else if(v.z<0.&&gp>.01&&p.y<mix(A1.y,PIT.y-3.4*CS*PR[1][1],gp))d=3.4;else d*=1.-.45*smoothstep(.6,0.,cav(p))*step(.01,car);a+=d*.36;}
   else{vec3 w=W(p);float ab=absc>0.?length(p-A1-vec3(0.,-1.,0.))-(.45+absc*1.7):9.;if(w.y<0.&&v.x>.25&&ab>0.)a+=.45*(.27+.5*smoothstep(1.1,.2,-w.y)+.35*(fb(p*vec3(.55,.62,.55)+4.)-.5));else if(w.x<0.)a+=.45*.06;}}
   float e=max(abs(vP.x)-(cax<.5?9.6:6.3),abs(vP.y-topY+15.5)-16.5);float g=1.-exp(-a*.105);g=pow(g,1.35)*1.12;g+=(h31(vP*37.)-.5)*.03;gl_FragColor=vec4(vec3(g)*vec3(.93,.98,1.),1.-smoothstep(-.4,0.,e));}`}));this.xr.position.set(0,-6,14);this.xr.renderOrder=9;this.xr.visible=false;this.scene.add(this.xr)}
 // ───────── инструменты
 tools(){const S=(c,r,m,e)=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,emissive:e||0,emissiveIntensity:2});const st=S(0xd6dade,.18,1),wh=S(0xf2f4f5,.25,0),tl=S(0x0c8f93,.3,0),dk=S(0x23282d,.4,0);
  const lathe=(pts,m)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),28),m);const G={};this.tg=new THREE.Group;this.scene.add(this.tg);const grp=(n,...o)=>{const g=new THREE.Group;o.forEach(x=>g.add(x));g.visible=false;(n==='syringe'?this.scene:this.tg).add(g);G[n]=g;return g};
  const bur=lathe([[0,0],[.35,.08],[.5,.5],[.36,.9],[.17,1.1],[.15,3.4],[0,3.4]],S(0xb9c2c9,.35,1));this.bur=bur;const head=lathe([[0,3.2],[1.05,3.2],[1.25,3.6],[1.25,5.6],[.9,6.1],[0,6.1]],st);const body=lathe([[0,0],[.72,0],[.8,2],[1.05,7],[1.0,16],[0,16]],wh);body.position.set(0,4.6,0);body.rotation.z=-1.25;const ring=lathe([[1.03,5.2],[1.12,5.3],[1.12,6.1],[1.05,6.2]],tl);ring.position.copy(body.position);ring.rotation.copy(body.rotation);grp('drill',bur,head,body,ring);
  const ne=lathe([[0,0],[.05,.1],[.06,4.4],[.35,4.6],[.42,5.6],[0,5.6]],st),ba=lathe([[0,5.6],[.85,5.6],[.85,12],[0,12]],new THREE.MeshPhysicalMaterial({color:0xcfeff5,roughness:.05,transparent:true,opacity:.55})),ga=lathe([[0,12],[.95,12],[.95,12.5],[.3,12.6],[.3,16],[.9,16.1],[.9,16.4],[0,16.4]],st);const sy=grp('syringe',ne,ba,ga);sy.rotation.set(.75,0,.35);
  const gs=lathe([[0,0],[.13,0],[.17,2.6],[.5,3],[.62,3.4],[.62,11],[0,11]],S(0x2456d8,.3,0));const gl=grp('gel',gs);gl.rotation.z=-.5;
  const br=lathe([[0,0],[.42,.3],[.5,.8],[.2,1.2],[.14,4],[.32,5],[.35,14],[0,14]],S(0x222831,.4,0));const bg=grp('bond',br);bg.rotation.z=-.55;
  const sp=lathe([[0,0],[.45,.05],[.5,.35],[.13,.7],[.13,4],[.45,5.2],[.45,14],[.2,15],[0,15]],st);const sg=grp('comp',sp);sg.rotation.z=-.5;
  const tip=lathe([[0,0],[.95,0],[.95,1],[.75,4],[.75,8],[1.5,9],[1.5,20],[0,20]],dk),gw=lathe([[0,-.03],[.9,-.03],[.9,.02],[0,.02]],S(0x5b86ff,.3,0,0x3c62ff));const lg=grp('lamp',tip,gw);lg.rotation.z=-.35;
  const ps=lathe([[0,0],[.75,.1],[1.05,.7],[.6,1.5],[.2,1.8],[.18,3.2],[1,3.4],[1,6],[0,6]],S(0xf4a23a,.6,0));const pb=body.clone(),pg=grp('polish',ps,pb);const ws=lathe([[0,0],[.22,0],[.26,3],[.5,4],[.6,14],[0,14]],st);const wg=grp('spray',ws);wg.rotation.z=-.5;
  const fl=lathe([[0,0],[.05,.2],[.13,5],[.13,7]],st);fl.geometry.applyMatrix4(new THREE.Matrix4);const fh=lathe([[0,7],[.55,7],[.6,7.4],[.45,8.2],[.6,9.2],[.5,9.8],[0,9.8]],S(0xf2c21a,.4,0)),fs=lathe([[.13,5.2],[.42,5.25],[.42,5.5],[.13,5.55]],S(0xe5493a,.6,0));grp('file',fl,fh,fs);
  const gt=lathe([[0,0],[.12,.3],[.3,6],[0,6.1]],S(0xf6a274,.6,0)),tw=lathe([[0,5.4],[.16,5.4],[.3,8],[.42,16],[0,16]],st);tw.rotation.z=-.18;tw.position.set(-.9,.2,0);grp('gutta',gt,tw);
  const uc=new THREE.CatmullRomCurve3([[0,0,0],[.25,1.2,0],[.2,2.6,0],[.9,3.8,0],[2.6,5.4,0]].map(p=>new THREE.Vector3(...p))),ut=new THREE.Mesh(new THREE.TubeGeometry(uc,40,.2,12),st),ub=lathe([[0,0],[.5,0],[.8,1.2],[.95,8],[1.05,18],[0,18]],wh);ub.position.set(2.5,5.3,0);ub.rotation.z=-.95;grp('scaler',ut,ub);
  const vb=lathe([[0,0],[.3,.15],[.42,.7],[.3,1.3],[.16,1.6],[.13,5]],S(0xffffff,.8,0)),vh=lathe([[0,5],[.4,5],[.45,15],[0,15]],S(0x35b38a,.35,0));const vg=grp('varnish',vb,vh);vg.rotation.z=-.5;
  // коффердам строится под размер зуба
  this.dam=new THREE.Mesh(new THREE.BufferGeometry,new THREE.MeshPhysicalMaterial({color:0x2f9fc0,roughness:.5,side:THREE.DoubleSide,sheen:.6,clearcoat:.15}));this.dam.visible=false;this.scene.add(this.dam);this.T=G}
 dam_(w){const nA=96,nR=22,dp=[],di=[],ra=w[0]/2-.5,rb=w[1]/2-.5;U.dW.value.set(ra,rb);for(let i=0;i<=nR;i++)for(let j=0;j<nA;j++){const a=j/nA*6.2832,c=Math.cos(a),q=Math.sin(a),r0=1/Math.hypot(c/ra,q/rb),r1=Math.min(13.5/Math.max(.001,Math.abs(c)),12/Math.max(.001,Math.abs(q)),14.6),u=i/nR,r=r0+(r1-r0)*u;dp.push(c*r,3.95+.3*Math.exp(-u*14)-.05*(r-r0)+1.5*u*Math.abs(c)-1.1*u*u*Math.abs(q),q*r);if(i<nR){const k=i*nA+j,m=i*nA+(j+1)%nA;di.push(k,m,k+nA,m,m+nA,k+nA)}}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));g.setIndex(di);g.computeVertexNormals();this.dam.geometry=g}
 particles(){const n=160,g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));this.sp=new THREE.Points(g,new THREE.PointsMaterial({color:0xdff6ff,size:.13,transparent:true,opacity:.75,depthWrite:false}));this.sp.frustumCulled=false;this.sp.visible=false;this.scene.add(this.sp);this.spv=[...Array(n)].map(()=>({l:0,p:new THREE.Vector3,v:new THREE.Vector3}))}
 tool(n){for(const k in this.T)this.T[k].visible=k===n;this.cur=n}
 apply(){const v=k=>U[k].value>.5;this.m.pulp.visible=v('sP');this.m.gum.visible=v('sG');for(const e of this.ends)e.visible=v('sG')||v('sB');this.m.bone.visible=v('sB');this.m.cap.visible=this.m.gel_.visible=v('cut');const ch=U.chip.value>.01;this.m.hole.visible=(U.car.value>.01||U.prep.value>.01||ch)&&U.fill.value<.995;U.HB.value.copy(ch?U.CP.value:U.PIT.value);U.HH.value=ch?5.6:4.3*Math.max(.75,U.CS.value);this.m.hole.position.copy(U.HB.value);this.m.hole.scale.setScalar(U.HH.value);this.dam.visible=!!this.damOn&&!v('cut');U.damU.value=this.dam.visible?1:0}
 set(o){for(const k in o)U[k].value=o[k];this.apply()}
 reset(){this.set({hiT:0,hiA:0,cut:1,clipZ:.25,car:0,prep:0,fill:0,spot:0,plaque:0,calc:0,gumI:0,boneD:0,pulpI:0,absc:0,gel:0,numb:0,bnd1:0,cure:1,pol:1,cold:0,rc:0,gp:0,acc:0,chip:0,crk:0,ero:0,flow:1,sE:1,sD:1,sC:1,sP:1,sG:1,sB:1,sL:1});for(const k of['art','vein','nerve','cap_'])if(this.m[k])this.m[k].visible=true;if(this.opn)this.opn.value=0;this.rbcOn=true;this.xr.visible=false;this.damOn=false;this.dam.visible=false;this.tool(null);this.work=false;this.impT=-1;this.lampL.intensity=0}
 classify(p){const v=this.dv,[a,b,c]=this.dn,g=k=>Math.floor((p.getComponent(k)-v.lo[k])/v.h),i=g(0),j=g(1),k=g(2);if(i<0||j<0||k<0||i>=a||j>=b||k>=c)return[4,4,4,4,4,4];const q=(k*b*a+j*a+i)*4;return[0,1,2].map(n=>(this.D[q+n]/255-.5)*8).concat([(this.DB[q]/255-.5)*8,(this.DB[q+1]/255-.5)*8,(this.DB[q+2]/255-.5)*16])}
 impulse(){this.impT=0}
 openV(on){(this.opn??={value:0}).value=on?1:0}
 tick(dt,t){U.time.value=t;this.m.cap.position.z=U.clipZ.value;this.m.gel_.position.z=U.clipZ.value+.015;const cp=this.cam.position.length();
  if(this.impT>=0){this.impT+=dt/3.4;U.cold.value=this.impT<.35?this.impT/.35:0;this.imp.value=Math.max(0,(this.impT-.25)/.75);if(this.impT>1.12){this.impT=-1;this.imp.value=0;U.cold.value=0}}
  if(U.pulpI.value>.4&&this.impT<0&&this.autoPain){this.impT=.3}
  const op=this.opn?.value>.5;if(this.rbc.visible=this.rbcOn!==false&&op&&U.rc.value<.05){const m=this._m??=new THREE.Matrix4,q=new THREE.Quaternion,e=new THREE.Euler,s=new THREE.Vector3,p=new THREE.Vector3,beat=.55+.9*Math.pow(Math.max(0,Math.sin(t*3.4)),3);this.rb.forEach((r,i)=>{const ar=r.v>0;r.u=(r.u+r.v*dt*(U.flow.value?ar?beat:.8:0)+1)%1;r.p.c.getPoint(r.u,p);const rr=r.p.r*r.d;p.x+=Math.cos(r.a)*rr*.5;p.y+=Math.cos(r.a)*rr*.8;p.z+=Math.sin(r.a)*rr-r.p.r*.15;e.set(r.r+t*r.k,r.r*2+t*r.k*.7,0);q.setFromEuler(e);const hide=U.cut.value>.5&&p.z>U.clipZ.value+1.2;s.setScalar(hide?.0001:r.z);m.compose(p,q,s);this.rbc.setMatrixAt(i,m)});this.rbc.instanceMatrix.needsUpdate=true}
  const g=this.cur&&this.T[this.cur];if(g){const w=this.work,K=U.CS.value,c=this.cur,mol=this.key_==='mol',chp=U.chip.value>.01;const o=w?0:2.6;
   if(c==='syringe'){p3.set(-this.d.w[0]*.5-1.6-o*.8,-.6+o*.7,.35);g.rotation.set(0,0,.85)}else{const y={drill:-2.3*U.prep.value-U.acc.value*1.5,gel:-1.8,bond:-2.2,comp:-2.3+2.8*U.fill.value,lamp:1.7,polish:.1,spray:-.2,file:-3.2-5*(.5+.5*Math.sin(t*2.6))*(w?1:0),gutta:-3-4*U.gp.value,scaler:-1.,varnish:.05}[c]*K,mv=/drill|polish|bond|comp|varnish|scaler/.test(c)&&w?1:0,am=(c==='drill'?U.prep.value:c==='varnish'||c==='scaler'?2.2:1)*K;p3.set(Math.sin(t*3)*.9*am*mv,y+o,Math.cos(t*2.3)*.8*am*mv);if(chp)p3.add(v3b.copy(U.CP.value).sub(U.PIT.value).applyMatrix3(U.PR.value));if(c==='scaler')p3.add(v3b.set(mol?0:-.2,mol?-3.6:-1.6,mol?5.2:.6))}
   g.position.lerp(p3,1-Math.exp(-dt*8));if(c==='drill'&&w)this.bur.rotation.y+=dt*60;if(c==='file'&&w)g.rotation.y+=dt*3;
   const spray=w&&/drill|spray|scaler/.test(this.cur);this.sp.visible=spray;if(spray){const a=this.sp.geometry.attributes.position;this.spv.forEach((s,i)=>{s.l-=dt*2.4;if(s.l<=0){s.l=Math.random();g.getWorldPosition(s.p);s.p.y+=.3;s.v.set((Math.random()-.5)*9,Math.random()*7+1,(Math.random()-.5)*9)}s.v.y-=dt*22;s.p.addScaledVector(s.v,dt);a.setXYZ(i,s.p.x,s.p.y,s.p.z)});a.needsUpdate=true}
   this.lampL.intensity=w&&this.cur==='lamp'?260:0}else{this.sp.visible=false;this.lampL.intensity=0}}
}
const p3=new THREE.Vector3,v3b=new THREE.Vector3;
