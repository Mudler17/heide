/* ===== Darstellung: ein Gelände, vom Luftbild bis zum Turmblick ===== */
const cv=document.getElementById('gl'),gl=cv.getContext('webgl2',{antialias:(()=>{try{return JSON.parse(localStorage.getItem('heide.ui')||'{}').gq==='spar'}catch(e){return false}})(),alpha:false,powerPreference:'high-performance'});
/* ===== Grafikstufen: 0 sparsam, 1 hoch, 2 ultra. Mehr Stufe heißt echte 3D-Bäume, Halme, Schattenwurf und Lichtnachbearbeitung ===== */
const gqW=(()=>{try{return JSON.parse(localStorage.getItem('heide.ui')||'{}').gq||'auto'}catch(e){return'auto'}})();
const MTS=gl.getParameter(gl.MAX_TEXTURE_SIZE),HQ=Math.min(innerWidth,innerHeight)>=700&&MTS>=4096?1:0;
/* Absturzschutz: endet ein Start ohne Abschied, läuft der nächste eine Stufe kleiner */
const GQ=(()=>{let q=gqW==='spar'?0:gqW==='hoch'?1:gqW==='ultra'?2:HQ?2:1;try{const L=localStorage,a=L.getItem('heide.gfx');if(a!=null)L.setItem('heide.gqmax',Math.max(0,+a-1));const m=L.getItem('heide.gqmax');if(m!=null)q=Math.min(q,+m);L.setItem('heide.gfx',q);const weg=()=>{try{L.removeItem('heide.gfx')}catch(e){}};setTimeout(weg,15000);addEventListener('pagehide',weg)}catch(e){}return q})();
const GF=[{sm:0,nb:0,ng:0,gr:0,px:1.3e6,dpr:1.25,np:0},{sm:1536,nb:34,ng:60000,gr:28,px:2.3e6,dpr:2,np:1300},{sm:2048,nb:90,ng:180000,gr:44,px:4.4e6,dpr:2,np:2600}][GQ];
const FS=GQ<1?384:GQ<2?512:MTS>=8192?640:512,FMASK=new Uint8Array(512*512);
const VX=GEL?1:1.6,CX=WX/W,CZ=WZ/H,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hAlt=(x,z)=>{let u=x/CX-.5,v=z/CZ-.5;u=u<0?-u:u>W-1?2*(W-1)-u:u;v=v<0?-v:v>H-1?2*(H-1)-v:v;const a=clamp(Math.floor(u),0,W-2),b=clamp(Math.floor(v),0,H-2),p=clamp(u-a),q=clamp(v-b),i=b*W+a;const A=hgt[i],B=hgt[i+1],C=hgt[i+W],D=hgt[i+W+1];return VX*(p+q<=1?A+(B-A)*p+(C-A)*q:D+(C-D)*(1-p)+(B-D)*(1-q))};
/* Amtliches Gelände: ein feineres Höhenraster. Netz und hAt nutzen dieselben Dreiecke, damit nichts schwebt */
const GS=GEL?(GQ>1?10:20):0,GB=GEL?Math.floor(WX/GS)+1:0,GH_=GEL?Math.floor(WZ/GS)+1:0,HG=GEL?new Float32Array(GB*GH_):null;
if(GEL){const {b,h,hoehe:Y}=GEL,f=GS/GEL.schritt,R=f>2?2:1;for(let j=0;j<GH_;j++)for(let i=0;i<GB;i++){let s=0,n=0;for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const g=(R+1-Math.abs(u))*(R+1-Math.abs(v));s+=g*Y[clamp(j*f+v,0,h-1)*b+clamp(i*f+u,0,b-1)];n+=g}HG[j*GB+i]=s/n}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)hgt[j*W+i]=Y[clamp(Math.round((j+.5)*CZ/GEL.schritt),0,h-1)*b+clamp(Math.round((i+.5)*CX/GEL.schritt),0,b-1)]}
const hNeu=(x,z)=>{let u=x/GS,v=z/GS;u=u<0?-u:u>GB-1?2*(GB-1)-u:u;v=v<0?-v:v>GH_-1?2*(GH_-1)-v:v;const a=clamp(Math.floor(u),0,GB-2),b=clamp(Math.floor(v),0,GH_-2),p=clamp(u-a),q=clamp(v-b),i=b*GB+a,B=HG[i+1],C=HG[i+GB];return p+q<=1?HG[i]+(B-HG[i])*p+(C-HG[i])*q:HG[i+GB+1]+(C-HG[i+GB+1])*(1-p)+(B-HG[i+GB+1])*(1-q)};
const hAt=GEL?hNeu:hAlt;
const cell=(x,z)=>clamp(Math.floor(z/CZ),0,H-1)*W+clamp(Math.floor(x/CX),0,W-1);
const NOISE=`
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.13+7.)*.27+vn(p*4.4+3.)*.15+vn(p*9.1)*.08;}`;
const SEAS=`uniform float uM;float bump(float c,float w){float d=abs(uM-c);d=min(d,12.-d);return clamp(1.-d/w,0.,1.);}
vec3 leafCol(float r){vec3 c=mix(vec3(.20,.31,.12),vec3(.30,.40,.15),r);c=mix(c,mix(vec3(.38,.50,.17),vec3(.50,.58,.24),r),bump(4.2,1.4)*.8);
 float au=smoothstep(0.,1.,bump(9.8,1.7));c=mix(c,mix(vec3(.62,.36,.10),vec3(.72,.55,.16),r),au);return mix(c,vec3(.34,.29,.23),smoothstep(0.,1.,bump(.6,3.1)));}`;
const FOG=`uniform vec3 uCam,uFogC;uniform float uFog,uT,uMi,uMy;vec3 fog(vec3 c,vec3 p){float d=length(p-uCam);c=mix(c,uFogC,1.-exp(-pow(d*uFog,1.5)));if(uMi>.01){float m=uMi*(1.-exp(-d*.011))*exp(-max(p.y-uMy,0.)*.17)*(.66+.34*sin(p.x*.021+uT*.13)*sin(p.z*.027-uT*.08));c=mix(c,uFogC*1.05,m);}return c;}`;
const WIND=`uniform float uWi;const vec2 WD=vec2(.86,.51);float gust(vec2 p){float n=vn(p/34.-uT*vec2(.17,.10))*.7+vn(p/11.-uT*vec2(.42,.25))*.3;return smoothstep(.25,.85,n)*uWi;}`;
const LICHT=`uniform highp sampler2DShadow uS1,uS2;uniform mat4 uL1,uL2;uniform vec3 uShC,uLiC;uniform float uWk,uSo;
float wolke(vec2 p){if(uWk<.01)return 1.;float n=vn(p/430.-uT*vec2(.021,.012))*.66+vn(p/150.-uT*vec2(.06,.035))*.34;return 1.-uWk*smoothstep(.43,.63,n);}
float schat(vec3 p){if(uSo<.5)return 1.;vec3 a=(uL1*vec4(p,1)).xyz,b=(uL2*vec4(p,1)).xyz;float e=max(abs(a.x-.5),abs(a.y-.5))*2.,w=smoothstep(.82,.96,e),s=1.,k=${(.75/Math.max(1,GF.sm)).toFixed(7)};
 if(e<.97)s=(textureLod(uS1,a+vec3(k,k*.5,0),0.)+textureLod(uS1,a+vec3(-k*.5,k,0),0.)+textureLod(uS1,a+vec3(-k,-k*.5,0),0.)+textureLod(uS1,a+vec3(k*.5,-k,0),0.))*.25;
 if(w>0.){float f=max(abs(b.x-.5),abs(b.y-.5))*2.,t=f<.98?(textureLod(uS2,b+vec3(k*.6,k*.6,0),0.)+textureLod(uS2,b-vec3(k*.6,k*.6,0),0.))*.5:1.;s=mix(s,mix(t,1.,smoothstep(.8,.97,f)),w);}
 return s;}
vec3 lum(vec3 c,float s){return c*mix(uShC,uLiC,s);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+s.split('\n').length);return o};
const prog=(v,f)=>{const p=gl.createProgram(),hd='#version 300 es\nprecision highp float;precision highp sampler2D;\n';gl.attachShader(p,sh(gl.VERTEX_SHADER,hd+v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,hd+f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
const pT=prog(`
in vec2 aP;in float aH;in vec2 aN;uniform mat4 uVP;uniform sampler2D uV;uniform float uLift,uTR;uniform vec3 uCam;out vec3 P;out vec2 Nn;
void main(){vec2 uv=aP/vec2(${WX}.,${WZ}.);vec4 v=texture(uV,uv);float f=smoothstep(.4,.72,v.r);
 float far=smoothstep(uTR*.72,uTR*.95,length(aP-uCam.xz));P=vec3(aP.x,aH+f*13.*uLift*far,aP.y);Nn=aN;gl_Position=uVP*vec4(P,1);}`,`
in vec3 P;in vec2 Nn;out vec4 o;uniform sampler2D uV,uC,uO,uG;uniform float uGe;uniform vec2 uGm;uniform vec3 uSun,uSunC,uBg;uniform float uTank,uSnow,uTree,uTR,uLayer,uAir;uniform vec4 uFoc[6];
${NOISE}${SEAS}${FOG}${LICHT}uniform vec3 uSkyC;uniform float uRe;
void main(){vec2 S=vec2(${WX}.,${WZ}.),p=P.xz;float px=max(length(dFdx(p)),length(dFdy(p)))+.01;
 vec2 w=(vec2(fb(p/70.),fb(p/70.+31.))-.5)*78.+(vec2(vn(p/13.),vn(p/13.+9.))-.5)*16.;vec2 uv=(p+w)/S;
 vec4 v=texture(uV,uv),c=texture(uC,uv);float F=v.r,Sh=v.g,E=v.b,D=v.a,wet=c.r,burn=c.g,fld=c.b,bld=c.a;
 float n=fb(p/38.),n2=vn(p/6.),n3=vn(p/1.7),d3=smoothstep(4.,.8,px),d2=smoothstep(14.,4.,px);
 float wi=smoothstep(0.,1.,bump(.6,3.2)),su=bump(6.8,2.6),pu=bump(7.6,1.35);
 vec3 gr=mix(vec3(.50,.52,.27),vec3(.60,.56,.33),n);gr=mix(gr,vec3(.43,.53,.22),bump(4.4,2.)*.75);gr=mix(gr,vec3(.61,.57,.38),su*.22);gr=mix(gr,vec3(.55,.49,.34),wi*.8);
 gr*=(.86+.2*n2*d2+.07*n3*d3+.1)*mix(1.,.86,d3*uSo*(1.-uAir));gr=mix(gr,gr*vec3(.66,.80,.60),smoothstep(.3,.7,wet));
 float mos=vn(p/19.+50.)*.58+vn(p/6.3+20.)*.27+vn(p/2.3)*.15;float d4=smoothstep(.5,.06,px),n4=vn(p/.42)*.6+vn(p*7.)*.4;gr*=1.+(n4-.5)*.55*d4;
 vec3 he=mix(vec3(.33,.28,.22),vec3(.42,.36,.26),n2*d2+.4*(1.-d2));he=mix(he,mix(vec3(.50,.31,.44),vec3(.70,.46,.63),n3*d3+.45*(1.-d3)),pu*(.62+.36*n2));he*=1.+(n4-.5)*.6*d4;
 vec3 sa=mix(vec3(.86,.77,.60),vec3(.93,.86,.71),n+.12*sin(dot(p,vec2(.9,.5))+n*30.)*d3)*(1.+(n4-.5)*.22*d4);
 vec3 shr=mix(vec3(.36,.42,.20),vec3(.47,.50,.25),n2);shr=mix(shr,vec3(.42,.36,.27),wi*.8);shr=mix(shr,vec3(.86,.74,.16),bump(4.5,1.1)*step(.6,vn(p/9.+80.))*.7);
 float tot=clamp(1.-F,.02,1.);vec3 g=gr;float a=smoothstep(.0,.14,E/tot-mos*.62);g=mix(g,he,a);a=smoothstep(.0,.16,D/tot-(1.-mos)*.62);g=mix(g,sa,a);
 vec2 sc=p/7.5;vec2 si=floor(sc);float bu=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=si+vec2(x,y),r=h22(q+9.);float k=step(r.x*.96+.02,Sh);bu=max(bu,k*smoothstep(.62,.2,length(sc-q-r)));}
 bu=mix(Sh*.8,bu,smoothstep(9.,3.,px));
 vec2 toS=-normalize(uSun.xz)*-1.;float sF=texture(uV,uv+toS*13./S).r,shd=smoothstep(.15,.7,sF-F*.6)*mix(1.,max(uAir,smoothstep(300.,420.,length(p-uCam.xz))),uSo);
 /* Kronen */
 vec2 tc=p/10.5,ti=floor(tc);float best=0.,id=0.,pin=0.;vec2 nn=vec2(0);float cover=0.;
 if(F>.03&&uTree<.98)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=ti+vec2(x,y),r=h22(q);float k=step(r.y*.93+.04,F);vec2 dd=tc-q-.15-.7*r;float rad=.62+.3*r.x,hh=k*(1.-dot(dd,dd)/(rad*rad))*(.7+.5*r.y);if(hh>best){best=hh;id=r.x;nn=dd/rad;pin=step(.62,vn(q/14.)*.8+r.y*.35);}}
 float td=smoothstep(8.,2.6,px);cover=mix(smoothstep(.05,.6,F),smoothstep(0.,.12,best),td);
 float pinA=smoothstep(.45,.75,vn(tc/14.)*.8+.17);pin=mix(pinA,pin,td);
 vec3 lf=leafCol(mix(n,id,td));vec3 pc=mix(vec3(.15,.23,.13),vec3(.22,.29,.16),id);vec3 cr=mix(lf,pc,pin*.85);
 cr*=.86+.32*(vn(p/33.)-.5)+.22*(vn(p/3.1)-.5)*td;float li=mix(.8+.3*(vn(p/21.+4.)-.5),clamp(.74+.62*dot(nn,normalize(uSun.xz)),.32,1.35),td);cr*=li;
 cr=mix(cr,vec3(.40,.35,.28)*(.8+.4*n2),(1.-pin)*wi*.35);
 vec3 floorC=mix(gr*vec3(.70,.76,.52),vec3(.36,.31,.19),(.25+.45*n2)*mix(1.,smoothstep(20.,90.,length(p-uCam.xz)),1.-uAir))*(1.+(n4-.5)*.4*d4);
 g=mix(g,shr*(.72+.4*n2),bu*.95);g*=1.-.42*shd*(1.-F*.5);
 float near=uTree*(1.-smoothstep(uTR*.72,uTR*.95,length(p-uCam.xz)));g=mix(g,floorC,smoothstep(.2,.7,F)*near);
 g=mix(g,cr,cover*(1.-near));
 /* Panzerspuren, Pfade */
 float pn=sqrt(length(dFdx(p))*length(dFdy(p))),dn=smoothstep(.15,.03,pn)*(1.-uAir);
 if(dn>.01){vec2 sd=normalize(uSun.xz)*.16;float h0=vn(p*1.7)+.45*vn(p*4.6)+.2*vn(p*11.),h1=vn((p+sd)*1.7)+.45*vn((p+sd)*4.6)+.2*vn((p+sd)*11.);g*=1.+clamp((h0-h1)*1.1,-.14,.14)*dn;
  float fo=smoothstep(.12,.5,F),be=max(D/tot,0.)*(1.-fo);vec2 lp=p*mix(7.,5.,fo),li2=floor(lp);float z0=-1.,lm=0.;vec3 lc=g;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 q=li2+vec2(x,y),r=h22(q+3.);float k=h12(q+11.),k2=fract(k*17.3),k3=fract(k*41.7);if(k2>mix(mix(.72,.30,be),.92,fo))continue;vec2 d=lp-q-r;float an=k*6.283;d=vec2(d.x*cos(an)+d.y*sin(an),d.y*cos(an)-d.x*sin(an));float asp=fo>.5?(k3<.35?9.:2.1):be>.5?1.4:8.;float len=be>.5?.13+.12*k3:.5;d.y+=d.x*d.x*.5;float e=length(d*vec2(1.,asp))/len;if(e<1.&&k>z0){z0=k;lm=1.-smoothstep(.72,1.,e);vec3 b=fo>.5?mix(mix(vec3(.36,.22,.12),vec3(.62,.42,.22),k3),leafCol(k3)*.9,.25+.3*bump(6.5,3.)):be>.5?mix(vec3(.62,.57,.48),vec3(.80,.74,.62),k3):g*mix(vec3(.62,.66,.55),vec3(1.42,1.38,1.2),k3);lc=b*(.82+.5*(.5-e*.5)+.25*sign(d.y)*step(asp,3.));}}
  g=mix(g,lc,lm*dn*(1.-smoothstep(.5,.75,wet)*.6)*.88);
  float ms=smoothstep(.60,.74,vn(p/2.3+40.)+.12*vn(p*3.))*(1.-be)*smoothstep(.05,.3,F+Sh)*dn;g=mix(g,vec3(.29,.37,.13)*(.75+.5*vn(p*13.)),ms*.75);}
 float op=clamp(1.-F*1.3,0.,1.);float t1=abs(vn(p/210.+3.)-.5),t2=abs(vn(p/120.+60.)-.5),tw=max(px,5.)/210.;
 g=mix(g,sa*.96,uTank*op*max(smoothstep(tw*1.1,tw*.3,t1),smoothstep(tw*2.,tw*.6,t2)*.75)*(1.-smoothstep(.5,.8,wet)));
 /* Acker */
 vec2 fc=floor((p+w*.2)/vec2(310.,190.)+vec2(0.,h12(floor(p.xx/310.))));float fr=h12(fc);vec3 fa=mix(vec3(.66,.60,.36),vec3(.46,.52,.24),step(.45,fr));fa=mix(fa,vec3(.55,.44,.32),step(.72,fract(fr*7.))*(.3+.7*wi));fa=mix(fa,vec3(.84,.78,.24),step(.86,fract(fr*13.))*bump(4.2,1.));fa=mix(fa,vec3(.50,.45,.32),wi*.45);
 float an=fr*3.1;fa*=.95+.07*sin(dot(p,vec2(cos(an),sin(an)))*1.3)*d2+.06*n;g=mix(g,fa,smoothstep(.35,.65,fld));
 /* Siedlung */
 if(bld>.2){vec2 hc=p/27.,hi=floor(hc),hf=fract(hc)-.5;float r=h12(hi);float a2=r>.5?1.:0.;vec2 q=a2>.5?hf.yx:hf;float ro=step(abs(q.x),.26)*step(abs(q.y),.17)*step(.25,r);vec3 rc=mix(vec3(.60,.33,.24),vec3(.42,.40,.41),step(.6,fract(r*9.)));rc*=q.y>0.?1.1:.78;
  vec3 b=mix(gr*.95,rc,ro);float st=smoothstep(.46,.49,max(abs(fract(hc.x/3.)-.5),abs(fract(hc.y/4.)-.5)));b=mix(b,vec3(.63,.62,.60),st);b=mix(vec3(.55,.51,.43),b,smoothstep(13.,5.,px));g=mix(g,b,smoothstep(.35,.6,bld));}
 g=mix(g,vec3(.10,.09,.08)*(1.+.8*n2),smoothstep(.12,.7,burn+.25*(n-.5))*.88);
 /* Wasser */
 float wa=smoothstep(.86,.92,wet);float pud=smoothstep(.60,.72,wet+.3*(vn(p/24.)-.5))*(1.-F)*(1.-fld)*.75;vec3 wc=mix(vec3(.17,.26,.28),uFogC*.8,.35+.12*vn(p/7.));g=mix(g,wc,max(wa,pud*.55));
 if(uSnow>.02)g=mix(g,vec3(1.12,1.19,1.30)*(.9+.1*n2+.05*n3*d3),max(uSnow*.5,smoothstep(.78-uSnow,1.12-uSnow,n*.65+n2*.35))*(1.-wa)*mix(.95,.42,cover*(1.-near)));
 vec2 Ng=Nn;if(uGe>.5){vec2 gr2=(texture(uG,(p/5.+.5)/uGm).rg*255./127.5-1.004)*1.;Ng=mix(Nn,gr2,step(0.,min(min(p.x,p.y),min(S.x-p.x,S.y-p.y))));Ng*=mix(1.,1.9,uAir);}vec3 N=normalize(vec3(-Ng.x,1.,-Ng.y));float l=.55+.62*max(dot(N,uSun),0.);g*=l*uSunC;float sh_=schat(P+vec3(0,.04,0))*wolke(p);g=lum(g,sh_);
 float wm=max(wa,pud*.8);if(wm>.02&&uAir<.9){vec3 vd=normalize(P-uCam);float e=.05,am=.085/(1.+px*14.);vec2 q1=p*1.3+uT*vec2(.45,.25),q2=p*3.7-uT*vec2(.35,.7);float a0=vn(q1)*.6+vn(q2)*.4;vec2 rg=vec2(vn(q1+vec2(e*1.3,0))*.6+vn(q2+vec2(e*3.7,0))*.4-a0,vn(q1+vec2(0,e*1.3))*.6+vn(q2+vec2(0,e*3.7))*.4-a0)/e*am;
  if(uRe>.01){vec2 rc=p*2.2,ri=floor(rc);vec2 rr=h22(ri+floor(uT*1.4+h12(ri)*9.));float ag=fract(uT*1.4+h12(ri)*9.),rd=length(fract(rc)-.25-.5*rr);rg+=normalize(fract(rc)-.25-.5*rr+.001)*sin((rd-ag*.5)*60.)*smoothstep(.08,.0,abs(rd-ag*.5))*(1.-ag)*.35*uRe*smoothstep(.12,.02,px);}
  vec3 wn=normalize(vec3(-rg.x,1.,-rg.y)),rf=reflect(vd,wn);rf.y=abs(rf.y);float fr=.05+.95*pow(1.-max(dot(-vd,wn),0.),4.);float bt=texture(uV,(p+vd.xz/max(-vd.y,.08)*9.+rg*30.)/S).r;vec3 sk=mix(uFogC,uSkyC,smoothstep(0.,.5,rf.y));sk=mix(sk,leafCol(.4)*.42*uSunC,smoothstep(.25,.6,bt)*smoothstep(.55,.15,rf.y));vec3 wt=mix(vec3(.10,.15,.13)*uSunC,sk,clamp(fr*1.1,0.,1.));wt+=vec3(1.3,1.15,.85)*pow(max(dot(rf,uSun),0.),mix(260.,90.,smoothstep(.05,.8,px)))*2.*sh_*uLiC;g=mix(g,wt,wm*(1.-uAir)*(1.-uSnow*.7));}
 if(uLayer>.5&&uLayer<1.5){vec3 f=vec3(.78,.80,.45);f=mix(f,vec3(.69,.40,.72),smoothstep(.25,.4,E));f=mix(f,vec3(.93,.85,.62),smoothstep(.25,.4,D));f=mix(f,vec3(.60,.66,.27),smoothstep(.25,.38,Sh));f=mix(f,vec3(.22,.40,.22),smoothstep(.42,.55,F));f=mix(f,vec3(.80,.78,.70),smoothstep(.4,.6,fld));f=mix(f,vec3(.72,.42,.36),smoothstep(.4,.6,bld));f=mix(f,vec3(.25,.50,.62),wa);f=mix(f,mix(f,vec3(.20,.52,.60),.45),smoothstep(.45,.6,wet)*(1.-wa));g=mix(f*(l*.9+.1),g,.12);}
 for(int i=0;i<6;i++)if(uFoc[i].z>0.){float d=length(p-uFoc[i].xy)-uFoc[i].z;g=mix(g,vec3(.98,.80,.13),smoothstep(max(px*2.2,4.),0.,abs(d))*.95+.10*step(d,0.));}
 vec4 ov=texture(uO,p/S);if(p.x>0.&&p.y>0.&&p.x<S.x&&p.y<S.y)g=mix(g,ov.rgb/max(ov.a,.001),ov.a*mix(smoothstep(120.,420.,length(p-uCam.xz)),1.,uAir));
 vec2 e=max(-p,p-S);float ed=max(max(e.x,e.y),0.);g=mix(g,uBg,uAir*smoothstep(0.,900.,ed));
 g=mix(fog(g,P),g,uAir);o=vec4(g,1);}`);
const pB=prog(`
layout(location=0) in vec2 aQ;layout(location=1) in vec4 aI;layout(location=2) in vec4 aJ;uniform mat4 uVP;uniform vec3 uR,uU,uCam;uniform float uTop,uT,uFade,uTR,uScale;uniform vec3 uSun,uN3;out vec2 T,Lq;out vec4 J;out vec3 P;
${NOISE}${WIND}
void main(){J=aJ;Lq=vec2(dot(uR,normalize(uSun))*aQ.x*2.*(aJ.w<0.?-1.:1.),aQ.y);float s=aI.w*uScale,d=length(aI.xz-uCam.xz);if(aJ.x<8.)s*=uFade*(1.-smoothstep(uTR*.9,uTR,d));if(aJ.x<5.)s*=smoothstep(1.2,3.6,d);if(aJ.x<3.5&&length(aI.xz-uN3.xy)<uN3.z)s=0.;vec2 q=aQ;float asp=aJ.z;
 vec3 up=mix(vec3(0,1,0),uU,uTop);vec3 c=aI.xyz+uR*q.x*s*asp*(aJ.w<0.?-1.:1.)+up*(mix(q.y,q.y-.5,uTop)*s);if(aJ.x>7.5)c.y-=aJ.y*s*q.y*max(-q.x+.1,0.);if(uTop>.5)c.y+=s*.45;
 if(aJ.x<7.5){float g=gust(aI.xz);c+=uR*(sin(uT*1.3+aI.x*.05+aI.z*.04)*.010+(g*.8+.25*sin(uT*2.6+aJ.y*50.))*(aJ.x>3.5&&aJ.x<6.5?.10:aJ.x>6.5?0.:.018)*dot(WD,uR.xz))*q.y*q.y*s;}
 P=c;float fo=floor(abs(aJ.w)-.5);T=vec2((aJ.x+q.x+.5)/8.,aJ.x<8.?((uTop>.5?6.+mod(fo,2.):fo)+1.-q.y)/8.:(1.-q.y)*.5);gl_Position=uVP*vec4(c,1);}`,`
in vec2 T,Lq;in vec4 J;in vec3 P;out vec4 o;uniform sampler2D uA,uB,uD;uniform vec3 uSunC,uSun;uniform float uSnow;
${NOISE}${SEAS}${FOG}${LICHT}
void main(){vec3 c;float s_=schat(P+(J.x<3.5?uSun*1.3:J.x>7.5?vec3(0):uSun*.25+vec3(0,.1,0)))*wolke(P.xz);${GF.nb?'if(J.x<3.5&&Lq.y>.968)discard;':''}if(J.x>7.5){vec2 t=T;t.x-=1.;bool tw=J.x>14.5&&J.x<15.5;float ci=floor(J.x-15.5);vec4 q=J.x>15.5?texture(uD,vec2((mod(ci,8.)+clamp(T.x*8.-J.x,0.,1.))/8.,(floor(ci/8.+.01)+t.y*2.)/12.)):texture(uB,vec2(t.x,t.y*2.));float ka=tw?step(.1,q.a):clamp((q.a-.45)/max(fwidth(q.a),.03)+.5,0.,1.);if(ka<.06||q.a<.02)discard;c=lum(q.rgb/q.a*uSunC,s_);if(tw)c=mix(c,uFogC,.62);else c=fog(c,P);o=vec4(c,ka);return;}
 float nah=(1.-smoothstep(.7,2.6,length(fwidth(T))*${FS*8}.))*step(J.x,4.5);vec2 Tw=T;if(nah>.01){float yb=fract(T.y*8.);Tw+=(vec2(vn(T*1250.),vn(T*1250.+17.))-.5)*.0030*nah*step(yb,.985)*step(.015,yb);}vec4 q=texture(uA,T);if(nah>.01&&(q.g<.3||q.g<max(q.r,q.b)))q=texture(uA,Tw);float r=J.y,wi=smoothstep(0.,1.,bump(.6,3.1)),k=J.x,f=floor(abs(J.w)-.5),r2=fract(r*7.31),r3=fract(r*23.7),mx=max(q.r,max(q.g,q.b)),tp=length(fwidth(T))*${FS*8}.,thr=mix(.33,.15,smoothstep(1.2,5.,tp)),al=clamp((mx-thr)/max(fwidth(mx)*.9,.03)+.5,0.,1.);bool nied=k>4.5&&k<6.5||k>6.5&&f>3.5;if(nied)al*=smoothstep(.0,.05,Lq.y-.03*vn(T*900.));if(al<.06)discard;float ao=nied?mix(.46,1.1,smoothstep(0.,.5,Lq.y)):k>2.5&&k<4.5?mix(.6,1.06,smoothstep(0.,.7,Lq.y)):mix(.74,1.06,smoothstep(.1,.95,Lq.y));ao*=1.+.24*Lq.x;bool lf=q.r>=q.g,bl=q.b>q.r&&q.b>q.g;
 bool laub=k<1.5||(k==3.&&f<4.5),gruen=k==0.&&f==4.;
 if(bl){float a=0.;vec3 b=vec3(.97,.95,.88);
  if(k<.5)a=bump(4.7,.9);else if(k<3.5){if(f<1.5)a=bump(4.4,.9);else if(f<2.5)a=bump(4.6,.8);else if(f<3.5){a=bump(2.7,1.1);b=vec3(.90,.86,.42);}else if(f<4.5){a=bump(5.4,1.);b=vec3(.96,.70,.76);float h=bump(9.9,2.9);if(h>a){a=h;b=vec3(.80,.16,.09);}}else{a=bump(5.7,1.3);float h=bump(8.,1.1);if(h>a){a=h;b=vec3(.16,.10,.18);}}}
  else if(k<4.5){a=bump(4.5,1.3);b=mix(vec3(.98,.84,.12),vec3(1.,.72,.10),r2);}
  else if(k<5.5){a=1.;vec3 v=mix(vec3(.66,.38,.60),vec3(.80,.52,.72),r2);if(r3>.96)v=vec3(.93,.88,.90);b=mix(mix(vec3(.44,.34,.26),vec3(.34,.36,.22),r2),v,smoothstep(0.,.6,bump(7.7,1.5)));}
  else if(k<6.5){if(f<1.5){a=1.;b=mix(vec3(.80,.72,.52),vec3(.70,.70,.62),wi);}else if(f<2.5){a=1.;b=mix(vec3(.66,.56,.46),vec3(.76,.68,.50),smoothstep(6.,8.,uM));}else if(f<3.5){a=1.;b=mix(vec3(.50,.36,.36),vec3(.70,.62,.50),wi);}
   else{a=f<4.5?bump(6.2,2.6):bump(6.9,2.2);b=f<4.5?(r2<.28?vec3(.97,.95,.88):r2<.52?vec3(.92,.79,.24):r2<.78?vec3(.76,.50,.70):vec3(.60,.64,.86)):(r2<.24?vec3(.42,.46,.76):r2<.60?vec3(.66,.42,.62):vec3(.86,.74,.28));if(a<.12){a=.42;b=vec3(.42,.33,.24);if(uM>3.&&uM<6.6)a=0.;}}}
  else{a=bump(6.5,1.7);b=vec3(.98,.86,.24);if(a<.12){a=1.;b=vec3(.44,.35,.25);if(uM>3.&&uM<6.6)a=0.;}}
  if(vn(T*vec2(520.,520.)+r*50.)<a*1.25+.04*step(.2,a)&&a>.03){b=mix(vec3(dot(b,vec3(.33))),b,.86);c=b*(.60+.42*q.b)*ao;o=vec4(fog(lum(c*uSunC,s_),P),al);return;}
  if(k<4.5||k>5.5){lf=true;q.r=q.b*.8;${GF.nb?'if(k<3.5&&wi>.4){if(q.a<.30)discard;lf=false;q.g=.62;q.r=0.;}':''}}else discard;}
 if(lf&&laub&&${GF.nb?'true':'!gruen'}&&vn(T*vec2(620.,620.)+r*90.)<wi*1.15){lf=false;${GF.nb?'if(q.a<.30)discard;al=clamp((q.a-.42)/max(fwidth(q.a),.05)+.5,0.,1.);if(al<.06)discard;q.g=.62;q.r=0.;':''}}
 if(lf){vec3 L=leafCol(r),b;
  if(k<.5)b=f==2.?mix(L*vec3(.82,.92,.86),vec3(.24,.32,.17),.35*(1.-wi)):f==3.?L*vec3(1.08,1.14,.92):gruen?mix(L,vec3(.52,.35,.20),wi):f==1.?L*.94:L;
  else if(k<1.5)b=(f<3.5?L*vec3(1.08,1.12,.92)+vec3(.02,.05,0.):mix(L*vec3(1.02,1.05,1.08),vec3(.80,.66,.16),bump(9.6,1.2)*.8));
  else if(k<2.5)b=mix(vec3(.15,.25,.14),vec3(.24,.33,.18),r2)*(f==3.?vec3(1.05,1.12,1.):vec3(1.));
  else if(k<3.5)b=f==3.?mix(vec3(.46,.52,.36),L,.3):f==2.?mix(L*vec3(.86,1.02,.8),vec3(.70,.32,.14),bump(9.7,1.2)*.7):f==5.?mix(vec3(.26,.36,.18),vec3(.42,.26,.20),wi*.7):f==4.?mix(vec3(.38,.46,.24),L,.4):mix(vec3(.34,.42,.19),L,.45);
  else if(k<4.5)b=mix(vec3(.24,.35,.15),vec3(.33,.40,.18),r2);
  else if(k<5.5)b=mix(vec3(.30,.33,.19),vec3(.38,.31,.22),r2*.7+wi*.3);
  else if(k<6.5){vec3 g=mix(mix(vec3(.46,.53,.24),vec3(.66,.61,.36),r2),vec3(.60,.53,.38),wi);g=mix(g,vec3(.68,.60,.36),bump(7.4,2.)*.45);b=f==1.?mix(vec3(.60,.68,.62),vec3(.68,.66,.54),max(wi*.6,r3*.4)):f==2.?mix(g,vec3(.72,.62,.40),.4):f==3.?mix(mix(vec3(.38,.50,.24),vec3(.52,.60,.30),r2),vec3(.76,.66,.44),max(wi,smoothstep(8.6,10.5,uM))):f>3.5?mix(g*vec3(.86,.98,.86),vec3(.46,.38,.27),wi):g;}
  else b=f==4.?mix(mix(vec3(.32,.46,.18),vec3(.42,.52,.20),r2),vec3(.56,.36,.18),max(wi,bump(9.8,1.6))):f==5.?mix(vec3(.56,.62,.48),vec3(.44,.40,.32),wi):vec3(.30,.38,.17);
  b*=mix(vec3(.84,.88,.82),vec3(1.14,1.08,1.02),r3);b*=1.+nah*(.75*vn(T*1500.+3.)+.35*vn(T*3300.)-.55);c=b*(${GF.nb?'(k<3.5?mix(.42+.95*(q.r-.62)/.38,.88,smoothstep(.64,.56,q.r)):max(q.r,.60)*1.22)':'max(q.r,.45)*1.32'});c=mix(c,vec3(.93,.95,.98),uSnow*.42*q.r);}
 else{if(q.g<max(thr*.8,q.r*1.02))discard;float ly=fract(T.y*8.);vec3 b=vec3(.40,.34,.28);if(k<.5)b=mix(vec3(.38,.33,.28),vec3(.46,.42,.36),r2);else if(k<1.5)b=f<3.5?mix(mix(vec3(.30,.22,.20),vec3(.90,.89,.84),smoothstep(.68,.80,q.g)),vec3(.16,.14,.13),clamp(smoothstep(.70,.78,vn(vec2(T.x*300.,T.y*900.+r*40.)))*step(.75,q.g)+smoothstep(.84,1.,ly)*.7*vn(T*vec2(700.,500.)),0.,1.)):mix(vec3(.60,.61,.52),vec3(.30,.29,.25),smoothstep(.70,.80,vn(vec2(T.x*400.,T.y*700.)))*.7);else if(k<2.5)b=mix(vec3(.74,.45,.26),vec3(.38,.31,.27),smoothstep(.42,.78,ly));else if(k>6.5)b=f<.5?vec3(.13,.11,.10):f<1.5?vec3(.52,.49,.45):mix(vec3(.42,.34,.27),vec3(.55,.50,.44),r2);b*=.74+.52*vn(vec2(T.x*1500.,T.y*230.+r*70.));c=b*(max(q.g,.45)*1.2);c=mix(c,vec3(.93,.95,.98),uSnow*.25*step(.78,q.g));}
 if(lf&&k<7.){vec3 vd=normalize(P-uCam);c+=c*vec3(1.1,1.2,.5)*pow(max(dot(vd,uSun),0.),3.)*.7*s_*Lq.y;}o=vec4(fog(lum(c*ao*uSunC*(.80+.24*uSun.y),s_),P),al);}`);
/* Gliedertiere: jede Fläche trägt Ort, Versatz und zwei Kanten; flache Tiere teilen sich eine Tiefe */
const pR=prog(`layout(location=0) in vec2 aQ;layout(location=1) in vec4 a0;layout(location=2) in vec4 a1;layout(location=3) in vec4 a2;layout(location=4) in vec4 a3;layout(location=5) in vec4 a4;layout(location=6) in vec4 a5;uniform mat4 uVP;out vec2 T;out vec3 P;flat out vec4 C;flat out float K;
void main(){float u=aQ.x+.5,v=aQ.y;vec3 p=a0.xyz+a1.xyz+a2.xyz*u+a3.xyz*v;P=p;K=a0.w;C=a5;T=K>8.?vec2(u,v):vec2(a2.w+a4.x*u,a3.w+a4.y*(1.-v));gl_Position=uVP*vec4(p,1);if(a1.w>.5){vec4 c=uVP*vec4(a0.xyz,1);gl_Position.z=(c.z/c.w-(a1.w-1.)*7e-7)*gl_Position.w;}}`,`
in vec2 T;in vec3 P;flat in vec4 C;flat in float K;out vec4 o;uniform sampler2D uP,uD;uniform vec3 uSunC,uSun;${NOISE}${FOG}${LICHT}
void main(){if(K>8.){vec2 d=T*2.-1.;float a=C.w*pow(max(0.,1.-dot(d,d)),0.8)*exp(-pow(length(P-uCam)*uFog,1.5));o=vec4(0,0,0,a);return;}vec4 q=K>.5?texture(uD,T):texture(uP,T);float ka=clamp((q.a-.45)/max(fwidth(q.a),.03)+.5,0.,1.);if(ka<.06||q.a<.02)discard;o=vec4(fog(lum(q.rgb/q.a*C.rgb*uSunC,schat(P+uSun*.9)*wolke(P.xz)),P),ka);}`);
const pS=prog(`layout(location=0) in vec2 aQ;out vec2 q;void main(){q=vec2(aQ.x*2.,aQ.y*2.-1.);gl_Position=vec4(q,.9999,1);}`,`in vec2 q;out vec4 o;uniform vec3 uFw,uR,uU,uFogC,uSun,uSkyC;uniform vec2 uTan;uniform float uT,uCl,uN,uG,uMp;uniform vec3 uMo;${NOISE}
void main(){vec3 d=normalize(uFw+uR*q.x*uTan.x+uU*q.y*uTan.y);float h=max(d.y,0.);vec3 c=mix(uFogC,uSkyC,pow(smoothstep(0.,.55,h),.7));vec2 p=d.xz/(h+.12)*1.3+uT*vec2(.011,.006);vec2 wp=p+(vec2(vn(p*2.3+uT*.01),vn(p*2.3+40.))-.5)*.35;float n=fb(wp*1.6)*.72+.20*fb(wp*5.+uT*.01)+.08*fb(wp*17.);vec2 sp_=normalize(uSun).xz/(max(normalize(uSun).y,.05)+.12)*1.3;float nS=fb((wp+normalize(sp_-d.xz/(h+.12)*1.3+.001)*.11)*1.6)*.72+.20*fb(wp*5.)+.08*.5;float lw=clamp(.55+(n-nS)*3.4,0.,1.);float k=smoothstep(.60-uCl*.42,.84-uCl*.26,n)*smoothstep(.01,.16,h);vec3 wf=mix(vec3(.70,.73,.80),vec3(1.05,1.02,.98),lw);wf=mix(wf,vec3(.66,.69,.75),smoothstep(.62,1.,n)*(.35+.65*uCl));wf=mix(wf,wf*(uFogC*1.25+.1),.35);c=mix(c,wf*mix(1.,.13,uN),k*.9);c+=mix(vec3(1.,.9,.7),vec3(.6,.7,1.),uN)*pow(clamp(dot(d,normalize(uSun)),0.,1.),24.)*k*(1.-smoothstep(.62,.9,n))*.55*uG;if(uN>.6&&h>.03){vec2 g=d.xz/(1.+d.y)*210.;float r=h12(floor(g));c+=step(.988,r)*smoothstep(.42,.05,length(fract(g)-.5))*(1.-k)*smoothstep(.6,.95,uN)*(.4+60.*(r-.988));}float s=clamp(dot(d,normalize(uSun)),0.,1.);c+=mix(vec3(1.,.85,.6),vec3(.7,.8,1.),uN)*(pow(s,7000.)*mix(1.5,.0,uN)+pow(s,160.)*.2+pow(s,7.)*.12)*uG;if(uMp>=0.&&uMo.y>-.02){vec3 mr=normalize(cross(uMo,vec3(0,1,0)));vec3 mu=cross(mr,uMo);vec2 m=vec2(dot(d,mr),dot(d,mu))/.021;float q=dot(m,m);if(q<1.&&dot(d,uMo)>0.){float w=sqrt(max(1.-m.y*m.y,0.)),k2=cos(uMp*6.2832)*w;float li=uMp<.5?smoothstep(-.09,.09,m.x-k2):smoothstep(-.09,.09,-k2-m.x);float sp=.82+.2*vn(m*2.6+4.);c=mix(c,vec3(1.,.97,.88)*sp,li*smoothstep(1.,.9,q)*(1.-k*.75)*mix(.35,1.,uN));}}o=vec4(c,1);}`);
/* Texturen */
const tex=(unit,min,mag,wrap)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,mag);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);return t};
const tV=tex(0,gl.LINEAR,gl.LINEAR,gl.MIRRORED_REPEAT),tC=tex(1,gl.LINEAR,gl.LINEAR,gl.MIRRORED_REPEAT),tO=tex(2,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE),tA=tex(3,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE),tB=tex(4,gl.LINEAR_MIPMAP_LINEAR,gl.LINEAR,gl.CLAMP_TO_EDGE);
const bV=new Uint8Array(N*4),bC=new Uint8Array(N*4);let curV=null;
function upLand(v){curV=v;for(let i=0,j=0;i<N;i++,j+=4){bV[j]=v.F[i]*255;bV[j+1]=v.S[i]*255;bV[j+2]=v.E[i]*255;bV[j+3]=v.D[i]*255;bC[j]=wetB[i]>=.99?255:Math.min(200,wetB[i]*(.35+.8*v.wet)*255);bC[j+1]=v.burn[i]*255;bC[j+2]=v.A[i]*255;bC[j+3]=v.R[i]*255}
 for(const [u,t,b] of[[0,tV,bV],[1,tC,bC]]){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,b)}dirty=1}
const upCan=(u,t,c,pm)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pm);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D)};
/* Straßen, Rundweg, Zaun */
const PL=s=>s.trim().split(/\s+/).map(q=>q.split(',').map(Number)).map(([a,b])=>[lx(a),lz(b)]);
const px14=(x,y,la=52.512,lo=13.03)=>[lx(lo+(x-697)*9.851e-5),lz(la-(y-456)*5.997e-5)];
const WEGE={b5:[[300,60],[400,97],[610,100],[700,98],[840,93],[960,92],[1080,80],[1150,82],[1230,105],[1330,128],[1450,146],[1560,172],[1700,190]].map(q=>px14(...q)),
 b2:[[640,900],[790,840],[985,798],[1100,790],[1200,745],[1366,650],[1480,590],[1560,520],[1700,470]].map(q=>px14(...q,52.48)),
 a10:[[-90,48],[-60,470],[5,740],[40,900]].map(q=>px14(...q)),
 bahn:[[138,48],[120,240],[100,420],[78,580],[70,760],[66,1100],[92,1290]].map(q=>px14(...q)),
 bach:[[966,110],[944,190],[985,275],[990,330],[975,378]].map(q=>px14(...q)),graben:[[410,440],[395,520],[385,650],[430,742],[490,760],[560,880],[640,990],[712,1010],[790,1070],[840,1190],[870,1230],[960,1260]].map(q=>px14(...q)),
 zaun:GEO.kern.map(([a,b])=>[lx(a),lz(b)]),ges:GEO.ges.map(([a,b])=>[lx(a),lz(b)])};
const ovC=document.createElement('canvas');ovC.width=ovC.height=2048;let ovKey='';
let ovA=null;function overlay(y,fence,yr2){ovA=[y,fence];const k=[y>=1831,y>=1937,y>=1902,y>=1871,y>=2010&&fence,y>=1997,cam.mode==='air'&&!fly].join();if(k===ovKey)return;ovKey=k;const c=ovC.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,2048,2048);c.scale(2048/WX,2048/WZ);c.lineJoin=c.lineCap='round';
 const ln=(p,col,w,cl,da)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));if(cl)c.closePath();c.setLineDash(da||[]);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 ln(WEGE.graben,'#3f5c60',9);ln(WEGE.bach,'#46646a',7);if(y>=1831)ln(WEGE.b5,y>1935?'#8f8c88':'#c5b48f',y>1935?24:11);ln(WEGE.b2,y>1935?'#8f8c88':'#c5b48f',y>1935?16:10);if(y>=1937)ln(WEGE.a10,'#96938f',34);if(y>=1902){ln(WEGE.bahn,'#6d655f',15)}
 if(y>=1997){c.save();c.translate(0,0);ln(ZF_.filter((p,i)=>!(i%5)).map(p=>[p.x-p.nx*26,p.z-p.nz*26]),'rgba(222,206,170,.9)',8,1);c.restore()}
 if(y>=2010&&fence){ln(ZF_.filter((p,i)=>!(i%3)).map(p=>[p.x+p.nx*3,p.z+p.nz*3]),'rgba(176,158,122,.55)',11,1);if(cam.mode==='air'&&!fly){ln(WEGE.zaun,'rgba(40,28,24,.9)',22,1);ln(WEGE.zaun,'rgba(255,240,190,1)',9,1)}}upCan(2,tO,ovC,true)}
const SPR=[];
/* Pflanzen-Atlas: 8 Arten-Spalten, je 6 Wuchsformen von der Seite und 2 von oben. Rot = Laub, Grün = Holz, Blau = Blüte oder Frucht */
{const S=256,c=document.createElement('canvas');c.width=c.height=FS;const x=c.getContext('2d');x.scale(FS/S,FS/S);const mk=document.createElement('canvas');mk.width=mk.height=512;const mx_=mk.getContext('2d',{willReadFrequently:true});gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tA);gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(FS*8))+1,gl.RGBA8,FS*8,FS*8);let sd=3;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const wood=(x0,y0,x1,y1,w,l=170,b=14)=>{x.strokeStyle=`rgb(0,${l},0)`;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo((x0+x1)/2+(R()-.5)*b,(y0+y1)/2,x1,y1);x.stroke()};
 const stamm=(x0,y0,x1,y1,w0,w1,l=170)=>{const n=16;let px=x0,py=y0;for(let i=1;i<=n;i++){const t=i/n,qx=mix(x0,x1,t)+Math.sin(t*5+x0)*w0*.22,qy=mix(y0,y1,t);x.strokeStyle=`rgb(0,${l},0)`;x.lineWidth=mix(w0,w1,t)+w0*.8*Math.exp(-t*13);x.lineCap='round';x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy);x.stroke();x.strokeStyle=`rgb(0,${l*(l>220?.92:.72)|0},0)`;x.lineWidth=mix(w0,w1,t)*.3;x.beginPath();x.moveTo(px+w0*.25,py);x.lineTo(qx+w1*.25,qy);x.stroke();px=qx;py=qy}};
 const leaf=(cx,cy,r,l,b)=>{x.fillStyle=b?`rgb(0,0,${b})`:`rgb(${l},0,0)`;x.beginPath();const n=7;for(let i=0;i<=n;i++){const a=i/n*6.283,q=r*(.7+.5*R());x[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.fill()};
 /* Krone aus Laubballen mit Lücken; bl = Anteil Blüten */
 const crown=(cx,cy,rx,ry,n,s,bl=0,bs=.5)=>{n=Math.round(n*(GQ?4.4:2.5));s*=GQ?.50:.64;bl*=GQ?.32:.5;bs*=1.4;const L=[];for(let i=0;i<n;i++){const a=R()*6.283,q=Math.sqrt(R());L.push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q])}L.sort((a,b)=>b[1]-a[1]);for(const [a,b] of L){const li=112+100*clamp(((cx-a)/rx*.45+(cy-b)/ry*.8)*.7+.45)+R()*30;leaf(a,b,s*(.55+.7*R()),Math.min(255,li|0));if(R()<.4)leaf(a-s*.35,b-s*.4,s*.32,Math.min(255,li+34|0));if(R()<bl)leaf(a+(R()-.5)*s,b-(R())*s,s*bs,0,170+R()*85|0)}};
 const ball=(L,n,s,bl,bs)=>{for(const [a,b,r,q] of L)crown(a,b,r,q||r*.75,Math.round(n*r*(q||r*.75)/1000),s,bl,bs)};
 const cellD=(i,j,f)=>{x.fillStyle='#000';x.fillRect(0,0,S,S);x.save();x.beginPath();x.rect(3,3,S-6,S-6);x.clip();f();x.restore();gl.texSubImage2D(gl.TEXTURE_2D,0,i*FS,j*FS,gl.RGBA,gl.UNSIGNED_BYTE,c);mx_.drawImage(c,i*64,j*64,64,64)};
 const branch=(bx,by,n,rx,ry,cy,w=3.6)=>{for(let i=0;i<n;i++){const a=-Math.PI*(.06+.88*(i+.5)/n),l=.75+.3*R(),ex=bx+Math.cos(a)*rx*l,ey=cy+Math.sin(a)*ry*l;wood(bx,by-R()*40,ex,ey,w,165);for(let k=0;k<6;k++){const t=.4+.11*k;wood(mix(bx,ex,t),mix(by,ey,t),mix(bx,ex,t)+(R()-.5)*52,mix(by,ey,t)-R()*34,1.8,150)}}};
 const halme=(n,br,h0,h1,l0,w,bieg=1,kopf)=>{if(GQ&&!kopf){n=Math.round(n*1.7);w*=.66}for(let i=0;i<n;i++){const a=(R()-.5)*2,X=128+a*br*.3,E=128+a*br*bieg,H=256-mix(h0,h1,R())*(1-Math.abs(a)*.35);x.strokeStyle=`rgb(${l0+R()*(250-l0)|0},0,0)`;x.lineWidth=w*(.7+.6*R());x.lineCap='round';x.beginPath();x.moveTo(X,255-20*a*a);x.quadraticCurveTo(mix(X,E,.25),mix(256,H,.7),E,H);x.stroke();kopf&&kopf(E,H,a)}};
 /* 0 Laubbäume: Eiche, alte Eiche, Erle, Robinie, junge Eiche, Zwieseleiche */
 cellD(0,0,()=>{stamm(128,256,126,130,18,8);branch(127,160,11,98,84,98);ball([[128,70,62],[66,104,46],[190,102,48],[98,130,44,28],[166,132,42,26],[128,34,40,26]],17,10)});
 cellD(0,1,()=>{stamm(128,256,118,150,30,16,160);wood(120,160,40,110,10,160);wood(120,150,205,96,11,160);wood(120,150,110,40,8,165);wood(60,120,22,132,5,150);wood(190,104,232,120,5,150);branch(120,140,8,100,80,100);ball([[52,96,44,30],[104,54,52,36],[172,64,54,38],[214,108,32,24],[24,128,20,16],[128,108,40,22]],18,9)});
 cellD(0,2,()=>{stamm(128,256,128,18,12,3,150);for(let i=0;i<16;i++){const y=214-i*12;wood(128,y,128+(i%2?1:-1)*(54-i*2.6),y-16,3,150)}for(let i=0;i<9;i++)crown(128+(R()-.5)*8,206-i*22,58-i*5,17,46,8)});
 cellD(0,3,()=>{stamm(128,256,134,120,15,8,150);branch(132,150,9,96,96,96,4);ball([[86,70,42,26],[160,48,44,28],[196,98,38,24],[60,112,34,20],[126,104,40,20],[128,22,30,16]],17,7,.75,.42)});
 cellD(0,4,()=>{stamm(128,256,130,90,9,4);branch(129,180,10,62,96,130,2.6);ball([[128,90,44,50],[104,146,38,34],[156,142,40,34],[128,40,24,24]],19,9)});
 cellD(0,5,()=>{stamm(126,256,86,110,17,7);stamm(130,232,178,96,14,6);branch(92,140,7,64,74,90,3);branch(172,130,7,62,74,84,3);ball([[78,66,54,42],[178,60,54,40],[128,96,44,26],[40,108,28,20],[222,104,26,20]],17,10)});
 /* 1 Birken und Espen */
 const bir=(X,t,h,rx,ry,n,s)=>{stamm(X,256,X+t,h,8,2.4,235);for(let i=0;i<11;i++){const y=mix(200,h,i/11),d=i%2?1:-1,l=rx*(1-.55*i/11)*(.7+.4*R());wood(X+t*(i/11),y,X+t*(i/11)+d*l,y-18+R()*20,2,175);for(let k=0;k<4;k++)wood(X+d*l*(.4+.2*k),y-10,X+d*l*(.45+.2*k),y+18+R()*22,1.2,150,4)}n=Math.round(n*(GQ?4:2.2));s*=GQ?.52:.68;for(let i=0;i<n;i++){const u=R(),y=mix(214,h-6,u),w=rx*Math.sin(Math.PI*clamp(.16+u*.8))*Math.sqrt(R())*(R()<.5?-1:1);leaf(X+t*u+w,y+R()*10,s*(.6+.7*R()),(125+95*clamp(.5-w/rx*.5+R()*.3))|0)}};
 cellD(1,0,()=>bir(128,4,18,58,90,240,7));cellD(1,1,()=>{bir(96,-22,34,42,90,130,7);bir(140,28,16,48,90,150,7)});
 cellD(1,2,()=>{stamm(128,256,122,40,12,4,235);for(let i=0;i<26;i++){const X=128+(i-12.5)*8.4,Y=44+Math.abs(i-12.5)*7+R()*16;wood(124,120-R()*50,X,Y,2.2,170);const l=60+R()*60;for(let k=0;k<10;k++)leaf(X+(R()-.5)*7,Y+l*k/10,5.5*(.7+.5*R()),130+R()*90|0);wood(X,Y,X+(R()-.5)*8,Y+l,1.2,150,4)}crown(124,84,78,56,230,8);crown(124,130,70,40,90,7)});
 cellD(1,3,()=>{for(const [X,t,h] of[[84,-8,96],[118,4,40],[152,8,74],[178,14,120]])bir(X,t,h,24,60,60,6)});
 cellD(1,4,()=>{stamm(128,256,130,24,11,3,200);branch(129,170,12,72,110,110,2.6);for(let i=0;i<9;i++)crown(128+(R()-.5)*70,46+i*16,34,20,30,8)});
 cellD(1,5,()=>{stamm(128,256,124,14,9,3,200);for(let i=0;i<12;i++)wood(126,210-i*15,126+(i%2?1:-1)*(44-i*1.5),190-i*15,2.4,180);ball([[126,40,34,28],[108,82,34,24],[152,92,36,24],[118,130,40,24],[150,158,30,18]],20,8)});
 /* 2 Kiefern */
 const tuff=L=>{for(const [a,b,r,s] of L)crown(a,b,r,s,Math.round(r*.9),9)};
 cellD(2,0,()=>{stamm(128,256,130,44,10,5,200);for(const [a,b] of[[70,60],[182,86],[84,98],[158,36]])wood(130,b+26,a,b,4,190);tuff([[118,56,52,34],[164,92,44,28],[80,98,42,28],[142,34,38,28],[126,122,40,22]])});
 cellD(2,1,()=>{stamm(128,256,140,60,14,7,205);for(const a of[34,70,190,224])wood(138,96,a,58+R()*16,5,195);tuff([[128,48,62,40],[58,84,40,28],[200,82,42,30],[128,92,66,26]])});
 cellD(2,2,()=>{stamm(120,256,76,70,11,5,200);stamm(126,220,186,46,10,5,205);wood(80,110,40,86,4,190);wood(170,90,224,82,4,190);tuff([[74,64,44,32],[36,92,28,22],[186,46,44,34],[222,88,26,20],[128,104,38,22],[96,104,34,20]])});
 cellD(2,3,()=>{stamm(128,256,128,16,8,2,185);for(let i=0;i<13;i++){const y=232-i*17,w=88-i*6.4;for(const d of[-1,1]){wood(128,y,128+d*w,y-12,2.6,170);for(let k=0;k<7;k++)leaf(128+d*w*(.2+.13*k),y-3-k*1.6+R()*5,8.5-i*.25,(d<0?150:112)+R()*50|0)}}});
 cellD(2,4,()=>{stamm(128,256,120,20,8,4,205);for(const [a,b] of[[82,46],[160,40],[86,84],[156,74]])wood(122,b+16,a,b,3,190);wood(124,150,160,140,3,170);wood(125,176,98,166,3,170);tuff([[118,34,38,28],[82,56,30,20],[160,50,32,22],[156,82,26,16],[88,92,26,16]])});
 cellD(2,5,()=>{stamm(128,256,120,120,13,8,195);for(const [a,b] of[[30,170],[60,110],[226,166],[196,104]])wood(126,206,a,b,6,185);tuff([[126,86,56,34],[56,128,48,28],[200,122,48,28],[30,178,30,20],[226,172,30,20],[128,146,62,26]])});
 /* 3 Sträucher: Holunder, Weißdorn, Traubenkirsche, Grauweide, Hundsrose, Brombeere */
 const aeste=(n,w,h)=>{for(let i=0;i<n;i++)wood(128+(R()-.5)*24,256,128+(i/(n-1)-.5)*w,256-h*(.6+.4*R()),4,155)};
 cellD(3,0,()=>{aeste(7,170,130);ball([[128,140,72,58],[66,178,46,40],[190,176,48,42]],15,11)});
 cellD(3,1,()=>{stamm(128,256,124,170,11,7,150);aeste(8,190,160);ball([[124,112,70,54],[70,158,46,34],[186,152,50,36],[128,66,40,24]],19,7,.75,.75)});
 cellD(3,2,()=>{aeste(6,130,200);for(let i=0;i<9;i++)crown(128+(R()-.5)*100,66+i*18,42,20,34,8);for(let i=0;i<46;i++){const X=46+R()*164,Y=50+R()*150;for(let k=0;k<6;k++)leaf(X+(R()-.5)*3,Y+k*3.6,3.6-k*.35,0,220)}});
 cellD(3,3,()=>{for(let i=0;i<60;i++){const a=(R()-.5)*2,X=128+a*108,Y=70+Math.abs(a)**2*120+R()*50;wood(128+a*24,256,X,Y,2.2,150,30);for(let k=0;k<12;k++){const t=.4+k*.05;leaf(mix(128+a*24,X,t),mix(256,Y,t),5,140+R()*90|0);if(k%4===1)leaf(mix(128+a*24,X,t)+4,mix(256,Y,t),3.2,0,210)}}});
 cellD(3,4,()=>{for(let i=0;i<22;i++){const d=(i/21-.5)*2,X=128+d*112,Y=124+Math.abs(d)*90+R()*20;x.strokeStyle='rgb(0,150,0)';x.lineWidth=2.4;x.beginPath();x.moveTo(128+d*16,256);x.bezierCurveTo(128+d*40,90,X-d*10,86,X,Y);x.stroke();for(let k=0;k<11;k++){const t=.25+k*.07,u=1-t,a=u*u*u*(128+d*16)+3*u*u*t*(128+d*40)+3*u*t*t*(X-d*10)+t*t*t*X,b=u*u*u*256+3*u*u*t*90+3*u*t*t*86+t*t*t*Y;leaf(a+(R()-.5)*14,b+(R()-.5)*12,7,130+R()*90|0);if(R()<.3)leaf(a,b-4,5.5,0,215)}}});
 cellD(3,5,()=>{for(let i=0;i<20;i++){const d=(R()-.5)*2;wood(128+d*50,256,128+d*120,196+R()*40,2.2,140,40)}ball([[70,214,58,34],[180,212,62,36],[128,196,54,32]],21,8,.16,.5)});
 /* 4 Besenginster */
 for(let j=0;j<6;j++)cellD(4,j,()=>{const h=[150,196,120,170,90,210][j],w=[180,130,220,150,230,170][j],n=[120,80,130,70,110,60][j];for(let i=0;i<n;i++){const a=(R()-.5)*w,H=h*(.7+.4*R())*(1-Math.abs(a)/w*.6);x.strokeStyle=`rgb(${120+R()*120|0},0,0)`;x.lineWidth=2.7;x.beginPath();x.moveTo(128+a*.22,256);x.quadraticCurveTo(128+a*.6,256-H*.5,128+a,256-H);x.stroke();if(i%3===j%3)for(let k=0;k<7;k++){const t=.5+k*.075;leaf(128+a*mix(.45,1,(t-.4)/.6),256-H*t,4.6,0,190+R()*65|0)}}});
 /* 5 Heidekraut in sechs Altersstufen */
 for(let j=0;j<6;j++)cellD(5,j,()=>{const n=[150,90,46,170,190,110][j],w=[230,170,200,210,244,150][j],h=[126,150,140,170,84,200][j];if(j===2)for(let i=0;i<14;i++)wood(128+(R()-.5)*30,256,128+(R()-.5)*190,150+R()*60,3.4,140,40);for(let i=0;i<n;i++){const a=(R()-.5)*w,H=(h*(.72+.4*R()))*(1-Math.abs(a)/w*.7),X=128+a*.6,E=128+a;x.strokeStyle=`rgb(${100+R()*110|0},0,0)`;x.lineWidth=3.4;x.beginPath();x.moveTo(X,j===2?200:255-26*(a/w*2)**2);x.lineTo(E,256-H*.72);x.stroke();for(let k=0;k<6;k++)leaf(mix(X,E,.7+k*.07)+(R()-.5)*4,256-H*(.66+k*.07),3.6,0,(j===1?120:160)+R()*80|0)}});
 /* 6 Gräser und Kräuter: Schwingel, Silbergras, Reitgras, Schilf, Sandblüher, Hochstauden */
 cellD(6,0,()=>halme(90,110,90,190,120,2.6));cellD(6,1,()=>{halme(170,118,50,112,150,2.2,1.05);halme(16,60,130,200,170,1.6,1.1,(a,b)=>{for(let k=0;k<5;k++)leaf(a,b+k*5,2.8,0,170)})});
 cellD(6,2,()=>{halme(80,90,90,170,120,2.4);halme(17,96,170,244,150,1.7,1.25,(a,b,d)=>{for(let k=0;k<16;k++)leaf(a-d*k*1.1+(R()-.5)*(2+k*.35),b+k*2.7,1.9,0,150+R()*80|0)})});
 cellD(6,3,()=>{const bl=(a,b,dx,dy,w,h)=>{x.fillStyle=`rgb(${h|0},0,0)`;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+dx*.35-w,b+dy*1.1,a+dx,b+dy);x.quadraticCurveTo(a+dx*.35+w,b+dy*1.1+w*1.6,a,b+w*2.2);x.fill()};for(let i=0;i<26;i++){const d=(R()-.5)*2,B=128+d*62,X=128+d*88+(R()-.5)*14,Y=18+R()*86,h=140+R()*80;x.strokeStyle=`rgb(${h|0},0,0)`;x.lineWidth=1.9;x.beginPath();x.moveTo(B,256);x.quadraticCurveTo(B,140,X,Y);x.stroke();for(let k=0;k<6;k++){const t=.18+k*.12,e=k%2?1:-1;bl(mix(B,X,t*t),mix(256,Y,t),e*(20+R()*18),-(8+R()*20),2.1,h+R()*30)}if(i%2)for(let k=0;k<26;k++){const t=k/26,w=1+7*Math.sin(t*2.7+.3);x.strokeStyle=`rgb(0,0,${150+R()*90|0})`;x.lineWidth=1.3;x.beginPath();const px=X+t*3,py=Y+t*30;x.moveTo(px,py);x.lineTo(px+(R()*1.5-.45)*w,py+4+R()*6);x.stroke()}}});
 cellD(6,4,()=>{halme(60,120,24,80,130,2);for(let i=0;i<20;i++){const X=128+(R()-.5)*200,Y=256-110*(.5+.9*R()),B=mix(128,X,.6);x.strokeStyle='rgb(150,0,0)';x.lineWidth=1.7;x.beginPath();x.moveTo(B,256);x.quadraticCurveTo(X,236,X,Y);x.stroke();for(let k=0;k<6;k++){const t=.2+k*.12;leaf(mix(B,X,t*1.2)+(k%2?5:-5),mix(256,Y,t),3.4,150+R()*60)}const n=3+R()*4|0;for(let q=0;q<n;q++){const cx=X+(R()-.5)*20,cy=Y+(R()-.5)*14;for(let k=0;k<6;k++){x.fillStyle=`rgb(0,0,${185+R()*70|0})`;x.beginPath();x.ellipse(cx+Math.cos(k*1.05)*3,cy+Math.sin(k*1.05)*2.2,2.4,1.5,k*1.05,0,7);x.fill()}}}});
 cellD(6,5,()=>{halme(44,130,30,100,120,2.2);for(let i=0;i<7;i++){const X=34+i*31+(R()-.5)*20,Y=24+R()*100,B=mix(128,X,.75);x.strokeStyle='rgb(150,0,0)';x.lineWidth=2.1;x.beginPath();x.moveTo(B,256);x.quadraticCurveTo(X,200,X,Y);x.stroke();for(let k=0;k<30;k++){const t=k/30,w=2+t*9;x.fillStyle=`rgb(0,0,${165+R()*90|0})`;x.beginPath();x.ellipse(X+(k%2?1:-1)*w*(.5+.6*R()),Y+t*78,3.6,2.1,(k%2?1:-1)*.7,0,7);x.fill()}for(let k=0;k<9;k++){const t=k/9,yy=mix(Y+84,250,t);x.fillStyle=`rgb(${140+R()*80|0},0,0)`;x.beginPath();x.ellipse(mix(X,B,t)+(k%2?9:-9),yy,11,2.8,(k%2?-1:1)*.55,0,7);x.fill()}}});
 /* 7 Totholz, Farn, Königskerze */
 cellD(7,0,()=>{stamm(128,256,126,50,13,5);branch(128,150,7,66,80,110,4)});cellD(7,1,()=>{stamm(128,256,134,92,26,18);wood(134,130,176,96,7);wood(120,170,86,150,6);wood(126,92,132,70,8)});
 cellD(7,2,()=>{stamm(14,238,242,224,26,15);wood(90,230,74,180,6);wood(150,226,176,176,5);wood(196,224,214,196,4);for(let i=0;i<26;i++)leaf(20+R()*180,226+R()*8,5,150+R()*70|0)});cellD(7,3,()=>{x.fillStyle='rgb(0,150,0)';x.beginPath();x.moveTo(74,256);x.lineTo(92,176);x.lineTo(164,170);x.lineTo(184,256);x.fill();x.fillStyle='rgb(0,225,0)';x.beginPath();x.ellipse(128,174,36,9,-.04,0,7);x.fill();for(let i=0;i<20;i++)leaf(76+R()*100,244+R()*12,7,150+R()*70|0)});
 cellD(7,4,()=>{for(let i=0;i<9;i++){const d=((i*5%9)/8-.5)*2+(R()-.5)*.1,X=128+d*(100+R()*20),Y=40+Math.abs(d)**1.7*140+R()*34,cx=128+d*34,cy=Y-26,he=.72+.28*R();x.strokeStyle='rgb(120,0,0)';x.lineWidth=1.8;x.beginPath();x.moveTo(128+d*8,256);x.quadraticCurveTo(cx,cy,X,Y);x.stroke();for(let k=5;k<40;k++){const t=k/40,u=1-t,a=u*u*(128+d*8)+2*u*t*cx+t*t*X,b=u*u*256+2*u*t*cy+t*t*Y,l=22*Math.pow(Math.sin(3.1416*Math.min(1,t*.86+.1)),.8)+2,tx=2*u*(cx-128-d*8)+2*t*(X-cx),ty=2*u*(cy-256)+2*t*(Y-cy),n=Math.hypot(tx,ty);for(const q of[-1,1]){x.strokeStyle=`rgb(${((q<0?225:150)+R()*28)*he|0},0,0)`;x.lineWidth=1.9;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+(-ty*q+tx*.2)/n*l*.6,b+(tx*q+ty*.2)/n*l*.6,a+(-ty*q+tx*.7)/n*l,b+(tx*q+ty*.7)/n*l+2);x.stroke()}}}});
 cellD(7,5,()=>{for(let i=0;i<9;i++){const d=(i/8-.5)*2;x.fillStyle=`rgb(${150+R()*70|0},0,0)`;x.beginPath();x.ellipse(128+d*46,232-Math.abs(d)*4,34,9,d*.9-.2,0,7);x.fill()}for(const [X,h] of[[128,20],[150,96],[106,120]]){x.strokeStyle='rgb(160,0,0)';x.lineWidth=7;x.beginPath();x.moveTo(128,250);x.lineTo(X,h);x.stroke();for(let k=0;k<64;k++){const t=R();x.fillStyle=`rgb(0,0,${165+R()*90|0})`;x.beginPath();x.ellipse(X+(R()-.5)*(5+t*11),h+t*(X===128?120:70),3.4,2.4,R()*3,0,7);x.fill()}}});
 for(let j=0;j<2;j++)[100,72,78,92,80,110,60,30].forEach((r,i)=>cellD(i,6+j,()=>{if(i<5){for(let k=0;k<9;k++){const a=k*.7+j;wood(128,128,128+Math.cos(a)*r*.95,128+Math.sin(a)*r*.95,4,i===2?150:165)}if(j)for(let k=0;k<6;k++)crown(128+Math.cos(k*1.05)*r*.52,128+Math.sin(k*1.05)*r*.52,r*.5,r*.46,40,i===1?9:12);else crown(128,128,r,r,200,i===1?10:13)}else for(let k=0;k<60;k++)leaf(128+(R()-.5)*r*1.5,128+(R()-.5)*r*1.5,9,110+R()*110|0)}));
 {const D=mx_.getImageData(0,0,512,512).data;for(let i=0;i<262144;i++){const r=D[i*4],g=D[i*4+1],b=D[i*4+2],m=Math.max(r,g,b);FMASK[i]=m<42?0:m===r?1:m===g?2:3}}
 gl.generateMipmap(gl.TEXTURE_2D)}
