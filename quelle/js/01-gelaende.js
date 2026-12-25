/* ===== Gelände & Modell (ohne Darstellung) ===== */
const W=GEO.W,H=GEO.H,N=W*H,WX=8810,WZ=8229,HA=(WX/W)*(WZ/H)/1e4;
const L0=12.978,B1=52.534;
const lx=lo=>(lo-L0)*67770,lz=la=>(B1-la)*111200;
const dec=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const gz=dec(GEO.gz),cls=new Uint8Array(N),zone=new Uint8Array(N),wetB=new Float32Array(N),hgt=new Float32Array(N);
{const h=dec(GEO.h),w=dec(GEO.wet);for(let i=0;i<N;i++){cls[i]=gz[i]&15;zone[i]=gz[i]>>4;hgt[i]=h[i]/3.5+25;wetB[i]=cls[i]===6?1:Math.min(.8,w[i]/255)}}
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const h2=(x,y)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return mix(mix(h2(a,b),h2(a+1,b),s),mix(h2(a,b+1),h2(a+1,b+1),s),t)};
const fb=(x,y)=>vn(x,y)*.5+vn(x*2.1+9,y*2.1)*.3+vn(x*4.3,y*4.3+5)*.2;
const pct=a=>{const o=[...a.keys()].sort((p,q)=>a[p]-a[q]),r=new Float32Array(a.length);o.forEach((k,i)=>r[k]=i/a.length);return r};
const inz=[];for(let i=0;i<N;i++)if(zone[i]&&cls[i]!==6&&cls[i]!==7)inz.push(i);
const M=inz.length,X=i=>i%W,Z=i=>i/W|0;
/* Rangfolgen: wo öffnet sich Wald zuerst, wo liegt Sand, wo Heide */
const rank=new Float32Array(N),sandR=new Float32Array(N),heathR=new Float32Array(N),woodR=new Float32Array(N);
{const d=new Float32Array(N).fill(99);for(let i=0;i<N;i++)if(zone[i]&&cls[i]!==0)d[i]=0;
 for(let k=0;k<30;k++)for(let i=W;i<N-W;i++)d[i]=Math.min(d[i],d[i-1]+1,d[i+1]+1,d[i-W]+1,d[i+W]+1);
 const put=(t,f)=>{const v=inz.map(f),r=pct(v);inz.forEach((i,k)=>t[i]=r[k])};
 put(rank,i=>fb(X(i)/17,Z(i)/17)+Math.min(d[i],25)*.012+wetB[i]*.25);
 put(sandR,i=>fb(X(i)/11+40,Z(i)/11)+wetB[i]*1.2-(cls[i]===4?.4:0)-(cls[i]===2&&zone[i]===1?.3:0));
 put(heathR,i=>fb(X(i)/9+80,Z(i)/9+30)+wetB[i]*1.2-(cls[i]===2?.5:0));
 put(woodR,i=>fb(X(i)/13+7,Z(i)/13+60));}
const VIL={doeb:[lx(13.0475),lz(52.5125)],ferb:[lx(13.0201),lz(52.4930)]};
const vd=i=>[Math.hypot(X(i)*WX/W-VIL.doeb[0],Z(i)*WZ/H-VIL.doeb[1]),Math.hypot(X(i)*WX/W-VIL.ferb[0],Z(i)*WZ/H-VIL.ferb[1])];
const mkV=()=>({F:new Float32Array(N),S:new Float32Array(N),E:new Float32Array(N),D:new Float32Array(N),A:new Float32Array(N),R:new Float32Array(N),burn:new Float32Array(N),wet:1});
const LAY=['F','S','E','D','A','R','burn'];
const cpV=v=>{const o={wet:v.wet};for(const k of LAY)o[k]=v[k].slice();return o};
const BASE=mkV();BASE.wet=.8;
for(let i=0;i<N;i++){const c=cls[i],n=fb(X(i)/5,Z(i)/5),z=zone[i];
 const s=(F,S,E,D)=>{BASE.F[i]=F;BASE.S[i]=S;BASE.E[i]=E;BASE.D[i]=D};
 if(c===0){if(z){const f=clamp(.38+n*.85,.3,.95);s(f,(1-f)*.45,(1-f)*(1-wetB[i])*.15,.01)}else s(.88,.06,0,0)}
 else if(c===1)s(.02,.04+n*.08,z?.03:0,0);
 else if(c===2)z===1?s(.02,.05,.42,.08+.5*sst(.4,.62,n)*.6):s(.02,.06,.6,.1*n);
 else if(c===3)s(.12,.36+.2*n,.14*(1-wetB[i]),.05);
 else if(c===4)s(0,.03,.02,.8);
 else if(c===5){BASE.A[i]=1}
 else if(c===7)BASE.R[i]=1;}
/* Rekonstruierte Stützjahre: Anteil des heutigen Waldes, der damals offen war usw. */
const KEY=[
 {y:1713,open:.42,sand:.05,heath:.45,df:1,ff:1,wood:.35,built:.05,wet:1},
 {y:1753,open:.50,sand:.08,heath:.45,df:1,ff:1,wood:.3,built:.06,wet:1},
 {y:1850,open:.50,sand:.05,heath:.38,df:1,ff:1,wood:.28,built:.12,wet:.85},
 {y:1892,open:.34,sand:.04,heath:.3,df:1,ff:1,wood:.34,built:.17,wet:.75},
 {y:1896,open:.84,sand:.2,heath:.42,df:.12,ff:1,wood:.02,built:.18,wet:.75},
 {y:1914,open:.86,sand:.32,heath:.4,df:0,ff:1,wood:0,built:.26,wet:.7},
 {y:1937,open:.86,sand:.38,heath:.36,df:0,ff:.1,wood:0,built:.42,wet:.6},
 {y:1945,open:.84,sand:.42,heath:.3,df:0,ff:0,wood:0,built:.45,wet:.55},
 {y:1965,open:.60,sand:.36,heath:.35,df:0,ff:0,wood:0,built:.55,wet:.45},
 {y:1991,open:.46,sand:.30,heath:.42,df:0,ff:0,wood:0,built:.62,wet:.4},
 {y:1997,open:.36,sand:.2,heath:.45,df:0,ff:0,wood:0,built:.72,wet:.4},
 {y:2004,open:.24,sand:.13,heath:.44,df:0,ff:0,wood:0,built:.8,wet:.42},
 {y:2010,open:.14,sand:.10,heath:.4,df:0,ff:0,wood:0,built:.88,wet:.45},
 {y:2013,open:.10,sand:.09,heath:.4,df:0,ff:0,wood:0,built:.9,wet:.75},
 {y:2026.95,open:0,sand:0,heath:0,df:0,ff:0,wood:0,built:1,wet:.8}];
function refLand(p){if(p.y>2026)return cpV(BASE);const v=cpV(BASE);v.wet=p.wet;
 for(let i=0;i<N;i++){const c=cls[i],z=zone[i];
  if(!z){if(c===7&&h2(i,77)>p.built){v.R[i]=0;v.A[i]=1}continue}
  if(c===6||c===7)continue;
  const sa=sst(p.sand+.09,p.sand-.09,sandR[i]),he=sst(p.heath+.12,p.heath-.12,heathR[i])*(1-sa)*(1-wetB[i]*.8);
  let o=c===0||c===3?sst(-.07,.07,p.open-rank[i]):0;if(c===0||c===3){}else{
   const w=sst(-.06,.06,p.wood-woodR[i])*(1-wetB[i]*.7);v.F[i]=mix(v.F[i],.75,w);const k=(1-w);v.D[i]=Math.max(v.D[i]*k,sa*.7*k);v.E[i]=Math.max(v.E[i]*k*(1-sa),he*.5*k);v.S[i]*=1-.6*sst(1990,1900,p.y)}
  if(o>0){const tr=o*(1-o)*1.6;v.F[i]=mix(v.F[i],.03,o);v.S[i]=mix(v.S[i],.04,o)+tr;v.E[i]=mix(v.E[i],he*.62,o);v.D[i]=mix(v.D[i],sa*.75,o)}
  const [a,b]=vd(i),q=h2(i,5)*260,f=Math.max(p.df*sst(1250,1050,a+q),p.ff*sst(850,700,b+q));
  if(f>0&&wetB[i]<.7){for(const k of['F','S','E','D'])v[k][i]*=1-f;v.A[i]=f;if(Math.min(a,b)<130&&h2(i,9)<.75){v.A[i]=0;v.R[i]=f}}
  const t=v.F[i]+v.S[i]+v.E[i]+v.D[i]+v.A[i]+v.R[i];if(t>1)for(const k of['F','S','E','D','A','R'])v[k][i]/=t}
 return v}
let REF=null;const refs=()=>REF||(REF=KEY.map(refLand));
function landAt(y,out){refs();let k=0;while(k<KEY.length-2&&KEY[k+1].y<=y)k++;const t=clamp((y-KEY[k].y)/(KEY[k+1].y-KEY[k].y)),a=REF[k],b=REF[k+1];
 for(const l of LAY){const o=out[l],p=a[l],q=b[l];for(let i=0;i<N;i++)o[i]=p[i]+(q[i]-p[i])*t}out.wet=mix(a.wet,b.wet,t);return out}
function customLand(f,h,s,wet){const v=cpV(BASE);v.wet=wet;
 const sc=pct(inz.map(i=>rank[i]*-1+(wetB[i]>.45?.35:0))),o2=pct(inz.map(i=>sandR[i])),o3=pct(inz.map(i=>heathR[i]));
 inz.forEach((i,k)=>{const n=fb(X(i)/5,Z(i)/5),fo=sst(-.05,.05,f*1.15-sc[k]);const sa=(1-fo)*sst(-.06,.06,s*1.3/Math.max(.05,1-f)-o2[k]),he=(1-fo)*(1-sa)*sst(-.06,.06,h*1.5/Math.max(.05,1-f-s)-o3[k]);
  v.F[i]=fo*(.7+.25*n);v.S[i]=fo*.1+(1-fo)*.05;v.D[i]=sa*.78;v.E[i]=he*.68;v.A[i]=v.R[i]=0});return v}
/* Flächenbilanz in Hektar */
function stat(v,z){const r={F:0,S:0,G:0,E:0,D:0,A:0,wetG:0,n:0};for(const i of inz){if(z&&zone[i]!==z)continue;const F=v.F[i],S=v.S[i],E=v.E[i],D=v.D[i],A=v.A[i],R=v.R[i],G=Math.max(0,1-F-S-E-D-A-R);
 r.F+=F;r.S+=S;r.E+=E;r.D+=D;r.A+=A;r.G+=G;r.n++;r.wetG+=(G+S*.4)*sst(.25,.6,wetB[i]*(.35+.8*v.wet))}
 for(const k in r)r[k]*=HA;r.open=(r.G+r.E+r.D+r.A)/r.n;return r}
