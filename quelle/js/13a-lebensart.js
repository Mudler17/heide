/* ===== Lebensart: wer welche Pflanze braucht und wie sich jede Art bewegt ===== */
Object.assign(SRC,{nbo:['Naturschutzbund Österreich: Pflanzen für Schmetterlinge','https://naturschutzbund.at/files/presse/nachrichtendownloads/Schmetterlinge/Pflanzen%20f%C3%BCr%20Schmetterlinge.pdf'],wwi:['waldwissen.net: Schmetterlinge im Wald','https://www.waldwissen.net/de/lebensraum-wald/tiere-im-wald/insekten-wirbellose/schmetterlinge-im-wald'],trm:['Naturschutzzentrum Erzgebirge: Steckbrief Trauermantel','https://www.naturschutzzentrum-erzgebirge.de/assets/downloads/w7e2c06072f1c002b84535a519384ea9/steckbrief-trauermantel.pdf'],gfu:['NaturaDB: Großer Fuchs','https://www.naturadb.de/tiere/Nymphalis-polychloros/']});
/* b: Blüten mit Vorliebe, saft: blutende Stämme, boden: Sand oder nasse Erde, krone: Wipfel, r: Futter der Raupe oder Larve,
   art: falter, gleiter, hummel, kaefer, schwirr, libelle; v: Tempo m/s, sitz: Sekunden von, bis */
const MAG={
pfauenauge:{b:{distel:4,flockenblume:3,teufelsabbiss:3,blutweiderich:2,witwenblume:2,habichtskraut:1,schlehe:3,weide:3},r:'Brennnessel',v:2.4,sitz:[5,16],q:['nbo']},
zitronenfalter:{b:{distel:4,blutweiderich:3,natternkopf:3,heidenelke:2,lichtnelke:2,habichtskraut:1,veilchen:1,weide:2},r:'[[p:faulbaum|Faulbaum]] und Kreuzdorn',v:2.6,sitz:[8,22],zu:1,q:['nbo']},
samtfalter:{b:{calluna:4,thymian:3,natternkopf:1},boden:'sand',r:'feine Gräser wie [[p:silber|Silbergras]] und [[p:schwingel|Schafschwingel]]',v:3,sitz:[8,26],zu:1,treuB:.55},
widder:{b:{calluna:2,thymian:2,witwenblume:2,habichtskraut:1,margerite:1},r:'[[p:calluna|Heidekraut]] und Ampfer',v:1.8,sitz:[10,30],zu:1,q:['nbo']},
blaeuling:{b:{enzian:9},r:'erst [[p:enzian|Lungen-Enzian]], dann Pflege im Ameisennest',v:1.7,sitz:[8,20],zu:1,ei:'enzian'},
schwalbenschwanz:{b:{natternkopf:4,distel:3,flockenblume:2,lichtnelke:2,moehre:1},r:'[[p:moehre|Wilde Möhre]] und andere Doldenblütler',v:3.6,sitz:[3,9],ei:'moehre',q:['nbo']},
feuerfalter:{b:{thymian:4,rainfarn:3,schafgarbe:3,sandgloeckchen:2,habichtskraut:2,margerite:1},r:'Ampfer',v:2.6,sitz:[6,18],revier:1,q:['nbo']},
schachbrett:{b:{flockenblume:5,distel:3,witwenblume:3,thymian:2},r:'Gräser',v:1.7,sitz:[6,18],q:['nbo']},
trauermantel:{b:{weide:2},saft:/birke|eiche/,boden:'weg',r:'[[p:birke|Birke]] und [[p:weide|Weide]]',art:'gleiter',v:3.4,sitz:[14,40],q:['trm']},
grossfuchs:{b:{schlehe:4,weide:3},saft:/eiche|birke/,boden:'weg',r:'Weiden, Ulmen und Kirschen',art:'gleiter',v:3.6,sitz:[10,30],q:['gfu','wwi']},
schiller:{b:{},boden:'nass',krone:/eiche|espe|erle/,r:'Sal-Weide',art:'gleiter',v:4.2,sitz:[8,26],q:['wwi']},
kaisermantel:{b:{brombeere:6,distel:4,flockenblume:1},r:'[[p:veilchen|Veilchen]]',art:'gleiter',v:3.2,sitz:[4,13]},
aurorafalter:{b:{schaumkraut:7,lichtnelke:1,veilchen:1},r:'[[p:schaumkraut|Wiesen-Schaumkraut]] und Knoblauchsrauke',v:2.2,sitz:[4,12],ei:'schaumkraut'},
admiral:{b:{brombeere:3,distel:3,teufelsabbiss:3,flockenblume:1},saft:/eiche/,saftAb:7.5,r:'Brennnessel',v:3.4,sitz:[6,20],q:['nbo']},
distelfalter:{b:{distel:6,natternkopf:4,flockenblume:3,calluna:1},r:'Disteln, auch [[p:natternkopf|Natternkopf]]',v:3.4,sitz:[4,12],q:['nbo']},
weinschwaermer:{b:{natternkopf:4,lichtnelke:3,weidenroeschen:2,brombeere:1},r:'[[p:weidenroeschen|Weidenröschen]] und [[p:labkraut|Labkraut]]',art:'schwirr',v:4.5,sitz:[1.2,3]},
holzbiene:{b:{wiesensalbei:4,natternkopf:4,flockenblume:1,ginster:2},r:'Pollenvorrat im [[p:totholz|Totholz]]',art:'hummel',v:3.6,sitz:[2,5]},
erdhummel:{b:{natternkopf:4,calluna:3,teufelsabbiss:3,flockenblume:3,weide:3,schlehe:2,ginster:2,wiesensalbei:2,brombeere:2,distel:2,blutweiderich:2,johanniskraut:1},r:'Pollen und Nektar im Erdnest',art:'hummel',v:2.6,sitz:[1.6,4]},
rosenkaefer:{b:{rose:5,holunder:5,weissdorn:5,eberesche:3,maedesuess:3,schafgarbe:1,moehre:1},r:'morsches Holz und Mulm',art:'kaefer',v:2.2,sitz:[25,60]},
hornisse:{b:{},saft:/eiche|birke/,halm:1,r:'Fliegen, Wespen und andere Insekten',art:'hummel',v:3.4,sitz:[5,14],jagd:1},
prachtlibelle:{b:{},halm:1,r:'kleine Wassertiere, die Larve lebt im Bach',art:'libelle',v:2.2,sitz:[6,20]},
plattbauch:{b:{},halm:1,r:'kleine Wassertiere, die Larve lebt im Schlamm',art:'libelle',v:5,sitz:[4,12],treu:1},
libelle:{b:{},halm:.15,r:'kleine Wassertiere',art:'libelle',v:4.4,sitz:[10,25],steht:1},
widderbock:{b:{maedesuess:4,schafgarbe:3,weissdorn:3,eberesche:2,moehre:2,margerite:2},r:'totes Laubholz',fest:1},
eichenbock:{b:{weissdorn:5,holunder:4,eberesche:2,maedesuess:1},r:'Holz von Laubbäumen',fest:1},
mantis:{halm:2,b:{},r:'Insekten',fest:1},
heupferd:{halm:2,b:{},r:'Insekten und weiche Pflanzen',fest:1}};
/* Vögel: b = Sekunden am Ort, w = Ziele mit Gewicht je Monat, v = Tempo, s = Flügelschläge, h = Bogenhöhe, stil */
const mz=(m,a,b)=>inM(m,[a,b]),VF={
star:{b:[11,30],w:m=>({schwarm:mz(m,6,9)?6:3,boden:4,baum:3}),v:15,s:22,h:9},
kiebitz:{b:[18,50],w:m=>({boden:3,taumel:mz(m,2,4)?4:0,schwarm:mz(m,7,10)?2:0}),v:10,s:7,h:7},
graugans:{b:[70,160],w:()=>({boden:1}),v:14,s:8,h:9,weit:1},weissstorch:{b:[60,130],w:()=>({boden:1}),v:9,s:5,h:7,weit:1},graureiher:{b:[80,190],w:()=>({boden:1}),v:9,s:4.4,h:7,weit:1},
bekassine:{b:[60,140],w:()=>({boden:1}),v:14,s:18,h:8,stil:'zack'},
wiedehopf:{b:[14,40],w:()=>({boden:3,baum:1}),v:8,s:9,h:3,stil:'welle'},wendehals:{b:[16,45],w:()=>({boden:3,baum:2}),v:9,s:16,h:3,stil:'welle'},
heidelerche:{b:[14,38],w:m=>({sing:mz(m,2,6)?4:0,boden:3,baum:1}),v:8,s:16,h:4,stil:'welle'},
steinschmaetzer:{b:[7,22],w:()=>({boden:4,fang:2}),v:9,s:18,h:.9},brachpieper:{b:[12,34],w:m=>({boden:4,sing:mz(m,4,6)?1:0}),v:9,s:16,h:2.5,stil:'welle'},
neuntoeter:{b:[7,24],w:()=>({fang:5,baum:2}),v:9,s:17,h:1},raubwuerger:{b:[12,40],w:()=>({fang:4,baum:2}),v:9,s:14,h:1.5,stil:'welle'},schwarzkehlchen:{b:[4,14],w:()=>({fang:4,halm:4}),v:8,s:20,h:.6},
goldammer:{b:[12,40],w:m=>mz(m,2,7)?{baum:3,boden:1}:{boden:4,baum:2},v:9,s:16,h:3,stil:'welle'},grauammer:{b:[22,60],w:()=>({halm:2,baum:3,boden:1}),v:9,s:16,h:2},
stieglitz:{b:[8,26],w:()=>({distel:6,baum:2}),v:9,s:18,h:4,stil:'welle'},meise:{b:[3,9],w:()=>({baum:1}),v:7,s:22,h:1.2,stil:'welle',nah:1},
sperbergrasmuecke:{b:[10,30],w:()=>({baum:1}),v:7,s:20,h:1,nah:1},kuckuck:{b:[25,70],w:()=>({baum:1}),v:10,s:9,h:2},
haeher:{b:[12,34],w:m=>mz(m,8,10)?{boden:4,baum:4}:{baum:4,boden:1},v:9,s:9,h:3},rabe:{b:[25,70],w:()=>({baum:2,boden:3}),v:11,s:5.5,h:8},
specht:{b:[14,40],w:()=>({stamm:1}),v:9,s:15,h:2,stil:'welle'},schwarzspecht:{b:[20,55],w:()=>({stamm:1}),v:9,s:8,h:2.5},
kauz:{b:[40,100],w:()=>({baum:3,fang:1}),v:7,s:5,h:1.5},eisvogel:{b:[14,45],w:()=>({baum:2,halm:1}),v:13,s:24,h:.5}};
/* Bäume und Sträucher, die eine Art bevorzugt aufsucht */
const DORN=/schlehe|weissdorn|rose|brombeere|ginster/,LIEB={haeher:/eiche/,specht:/kiefer|birke|eiche/,schwarzspecht:/kiefer/,kauz:/eiche/,meise:/eiche|birke/,stieglitz:/birke|erle/,neuntoeter:DORN,raubwuerger:/weissdorn|rose|birke/,sperbergrasmuecke:DORN,goldammer:/weissdorn|rose|holunder|birke|ginster/,grauammer:/weissdorn|rose|ginster/,schwarzkehlchen:/ginster|rose|brombeere/,eichhoernchen:/kiefer|eiche/,star:/eiche|espe|erle/,kuckuck:/birke|espe/,heidelerche:/kiefer/};
/* Blüte der Gehölze und Hochstauden, die als Baumbild stehen: [ab, bis] */
const GBL={weide:[2.1,3.9],weissdorn:[4,5.2],rose:[4.8,6.2],holunder:[4.9,6.1],brombeere:[5,7.4],ginster:[3.9,5.4],calluna:[6.7,9.1],natternkopf:[5.4,8.6],weidenroeschen:[5.3,8],thymian:[5.2,8.6],strohblume:[6,8.8],skabiose:[6,9],goldrute:[6.3,9.4],prunus:[4.4,5.4]};
/* Verzeichnis: was blüht oder steht gerade in Reichweite */
let WV=null,wvK='';
function wirte(){const m=scene.m,k=tKey+'|'+iW.n+'|'+iT.n+'|'+Math.floor(m*3);if(WV&&wvK===k)return WV;wvK=k;const o=WV={},p=cam.pt,add=(n,x,y,z,w)=>{const L=o[n]||(o[n]=[]);if(L.length<260)L.push({n,x,y,z,w:w||0})};
 for(let i=0;i<iW.n;i++){const q=i*8,x=wb[q],z=wb[q+2],d=Math.hypot(x-p.x,z-p.z);if(d>26&&wb[q+4]<FNK||d>60||d<1.6)continue;const n=FK[wb[q+4]],[st,g]=fStand(wb[q+4],m,wb[q+5]);if(g<.6)continue;const h=wb[q+3]*g*(wb[q+4]<FNK?.73:.62);if(st===1)add(n,x,wb[q+1]+h,z);if(st===2&&n==='distel')add('distelSamen',x,wb[q+1]+h,z);if(h>.42&&wb[q+4]<FNK&&!/graslilie/.test(n))add('halm',x,wb[q+1]+h,z)}
 for(let i=0;i<iT.n;i++){const q=i*8,x=tb[q],z=tb[q+2],d=Math.hypot(x-p.x,z-p.z);if(d>46||d<2)continue;const t=tb[q+4],fo=Math.floor(Math.abs(tb[q+7])-.5),s=tb[q+3],n=pflName(t,fo,tb[q+5]),b=GBL[n];if(b&&m>b[0]&&m<b[1])for(const u of t===5?[.5]:[.36,.5,.64]){const h=oben(t,fo,u);if(h)add(n,x+(u-.5)*s*tb[q+6]*RK.r[0],tb[q+1]+h*s*.94,z+(u-.5)*s*tb[q+6]*RK.r[2])}
  if(t===6&&fo>=2&&fo<=3&&s>.5)add('halm',x,tb[q+1]+s*.8,z,1);if((t<2)&&s>6)add('stamm_'+n,x,tb[q+1],z,{x,y:tb[q+1],z,s,t,fo,r:tb[q+5],as:tb[q+6],f:1})}
 return o}
/* Name einer Pflanze ohne Zusatz */
const pnam=n=>PF[n]?PF[n][0].split(',')[0]:n;
/* nächste Anflugstelle für ein Insekt: um (x,z), höchstens R entfernt */
function anflug(k,x,z,R,alt){const M=MAG[k],W=wirte(),m=scene.m,A=[],nimm=(L,g,art)=>{if(!L)return;let n=0;const s=Math.floor(Math.random()*L.length);for(let j=0;j<L.length&&n<7;j++){const q=L[(s+j)%L.length],d=Math.hypot(q.x-x,q.z-z);if(d>R||alt&&Math.hypot(q.x-alt.x,q.z-alt.z)<.05)continue;n++;A.push([q,g/(1.5+d*.35),art])}};
 for(const n in M.b)nimm(W[n],M.b[n]*(M.ei===n&&Math.random()<.4?1.5:1),n);
 if(M.saft&&(!M.saftAb||m>M.saftAb))for(const n in W)if(n.startsWith('stamm_')&&M.saft.test(n))nimm(W[n],4,'saft');
 if(M.krone)for(const n in W)if(n.startsWith('stamm_')&&M.krone.test(n))nimm(W[n],1.6,'krone');
 if(M.halm&&(M.halm>=1||Math.random()<M.halm))nimm(W.halm,2,'halm');
 if(M.boden&&Math.random()<(M.treuB||.5))for(let i=0;i<8;i++){const w=Math.random()*6.283,r=1+Math.random()*Math.min(R,8),X=x+Math.cos(w)*r,Z=z+Math.sin(w)*r,h=hz(cell(X,Z));if(M.boden==='sand'?h.D+h.E*.4>.2:M.boden==='weg'?h.w<.4&&h.F<.9:h.w>.22||h.F>.35){A.push([{x:X,y:hAt(X,Z)+.03,z:Z},3,'boden']);break}}
 if(!A.length)return null;let s=0;for(const a of A)s+=a[1];let r=Math.random()*s;for(const [q,g,art] of A)if((r-=g)<0||A.length===1){if(art==='saft'){const b=q.w,h=.9+Math.random()*1.7,o=stammOrt(b,h),dx=RK.e[0]-o[0],dz=RK.e[2]-o[1],l=Math.hypot(dx,dz)||1,u=(Math.random()-.5)*1.2,c=Math.cos(u),v=Math.sin(u);return{x:o[0]+(dx*c-dz*v)/l*(o[2]+.03),z:o[1]+(dz*c+dx*v)/l*(o[2]+.03),y:b.y+h,art,n:q.n.slice(6)}}if(art==='krone')return{x:q.x,z:q.z,y:q.y+q.w.s*(.55+.3*Math.random()),art,n:q.n.slice(6)};return{x:q.x,y:q.y,z:q.z,art,n:q.n}}return null}
/* Bei Regen und Schnee fliegen keine Falter, Bienen und Libellen */
const insNass=k=>MAG[k]&&!MAG[k].fest&&!!scene.fall;
/* Startplatz im Blickfeld */
function anflugVorn(k,vorn){const p=cam.pt;for(let i=0;i<9;i++){const a=cam.vy+(rest?rest.o||0:0)+(vorn||Math.random()<.75?(Math.random()-.5)*1.1:Math.random()*6.28),d=3.5+Math.random()*9,q=anflug(k,p.x+Math.sin(a)*d,p.z-Math.cos(a)*d,5.5);if(q&&Math.hypot(q.x-p.x,q.z-p.z)>2.2)return q}return null}
const TUT=(M,z,k)=>z.art==='saft'?`saugt Baumsaft (${pnam(z.n)})`:z.art==='boden'?(M.boden==='sand'?'sonnt sich mit geschlossenen Flügeln auf dem Sand':M.boden==='weg'?'sonnt sich am Boden':'saugt Mineralien am Boden'):z.art==='krone'?'sitzt hoch im Wipfel':z.art==='halm'?'sitzt auf seinem Ansitz':M.ei===z.n&&z.ei?`legt ein Ei ab (${pnam(z.n)})`:k==='rosenkaefer'||M.art==='hummel'?`sammelt Pollen und Nektar (${pnam(z.n)})`:`saugt Nektar (${pnam(z.n)})`;
/* Insekt mit Ziel: anfliegen, landen, saugen, weiter */
function insekt(g,T,dt,f,merk,ix){const M=MAG[g.k],A=M.art||'falter',wn=calm?0:1;dt=Math.min(dt,.06);if(!g.I){g.I=[];for(let i=0;i<g.n;i++){const z=i?anflug(g.k,g.x0,g.z0,6,g.wt):g.wt,w=h2(i,g.sd)*6.28;g.I.push({x:z?z.x:g.x0+Math.cos(w)*1.5,z_0:z?z.z:g.z0+Math.sin(w)*1.5,y:z?z.y:hAt(g.x0,g.z0)+.8,vx:0,vy:0,vz:0,sitz:!!z,T:z?1+Math.random()*M.sitz[1]*.6:0,ph:h2(i,g.sd+4)*9,w:null,F:[Math.sin(w),0,Math.cos(w)],heim:z,z})}}
 g.I.forEach((a,i)=>{if(a.pz==null)a.pz=a.z_0;const bo=hAt(a.x,a.pz);a.T-=dt;
  if(f&&a.sitz){a.sitz=false;a.z=null}
  if(a.sitz){if(a.T<0&&wn){a.sitz=false;const alt=a.z;a.pz=alt.z;a.z=null;a.T=M.treu?1.6+Math.random()*2.6:Math.random()<(M.revier||M.jagd?.55:.28)?2+Math.random()*4:0;a.w=null;a.alt=alt}}
  else if(f){a.w=[a.x+Math.sin(g.sd)*6,bo+5+f,a.pz+Math.cos(g.sd)*6]}
  else if(!a.z&&a.T<=0){a.z=M.treu&&a.heim?a.heim:anflug(g.k,mix(a.x,g.x0,.25),mix(a.pz,g.z0,.25),A==='gleiter'?16:9,a.alt);if(a.z){a.z.ei=M.ei===a.z.n&&Math.random()<.35}else a.T=2+Math.random()*3}
  let phi,kipp=1.5,F=a.F;
  if(a.sitz){a.x=a.z.x;a.z_=a.z.z;a.y=a.z.y;
   if(A==='schwirr'){a.x-=a.F[0]*.13;a.z_-=a.F[2]*.13;a.y+=.03*Math.sin(T*2.1+a.ph);phi=.2+.7*wn*Math.sin(T*61+i)}
   else if(A==='hummel')phi=.1;else if(A==='kaefer'){phi=.02;kipp=1.2}else if(A==='libelle')phi=g.k==='prachtlibelle'?1.25:-.12;
   /* zu: ruht mit zusammengeklappten Flügeln, sonst klappt der Falter langsam auf und zu */
   else phi=M.zu?1.42+.05*Math.sin(T*1.1+a.ph):.72+.62*Math.sin(T*(1.2+.4*h2(i,g.sd))+a.ph)}
  else{let t=a.z;if(!t||a.w){if(!a.w||Math.hypot(a.w[0]-a.x,a.w[2]-a.pz)<.5&&!f){const w=Math.random()*6.28,r=(M.treu?2+Math.random()*3:1.5+Math.random()*(A==='gleiter'||A==='libelle'?6:3.5)),X=(M.treu&&a.heim?a.heim.x:g.x0)+Math.cos(w)*r,Z=(M.treu&&a.heim?a.heim.z:g.z0)+Math.sin(w)*r;a.w=[X,hAt(X,Z)+(A==='libelle'?1+Math.random():A==='gleiter'?1.4+Math.random()*1.6:.5+Math.random()*.9),Z];if(M.steht&&Math.random()<.5)a.steh=.6+Math.random()*1.6}t={x:a.w[0],y:a.w[1],z:a.w[2]};if(a.z&&!f)a.w=null}
   const dx=t.x-a.x,dz=t.z-a.pz,l=Math.hypot(dx,dz),nah=a.z&&!a.w&&l<.5,ho=t.y+(nah?0:a.z?Math.min(A==='gleiter'?1.2:.75,l*.3):0),L=Math.hypot(dx,dz,ho-a.y)||1;let v=M.v*(nah?.4:1);if(a.steh>0){a.steh-=dt;v=.05}
   /* Taumeln: Falter flattern unstet, Gleiter und Libellen ziehen ruhig */
   const u=A==='falter'?.5:A==='gleiter'?.3:A==='hummel'?.3:.12,n=nah?.15:u*M.v,q=dt*(A==='libelle'?6:nah?7:3.6);
   a.vx+=(dx/L*v+n*Math.sin(T*3.1+a.ph)*Math.cos(T*1.3+a.ph*2)-a.vx)*q;a.vz+=(dz/L*v+n*Math.cos(T*2.7+a.ph*1.7)*Math.sin(T*1.1+a.ph)-a.vz)*q;a.vy+=((ho-a.y)/L*v*1.3+n*.8*Math.sin(T*6.7+a.ph)-a.vy)*q*1.3;
   if(wn){a.x+=a.vx*dt;a.pz+=a.vz*dt;a.y+=a.vy*dt}const b=hAt(a.x,a.pz)+.05;if(a.y<b)a.y=b;a.z_=a.pz;if(Math.hypot(a.vx,a.vz)>.15)F=a.F=[a.vx,a.vy*.35,a.vz];
   if(a.z&&!a.w&&Math.hypot(dx,dz,t.y-a.y)<.14){a.sitz=true;a.T=M.sitz[0]+Math.random()*(M.sitz[1]-M.sitz[0]);a.x=t.x;a.pz=t.z;a.y=t.y;if(!M.treu){g.x0=mix(g.x0,t.x,.3);g.z0=mix(g.z0,t.z,.3)}}
   phi=A==='hummel'||A==='schwirr'||A==='kaefer'?.12+.34*wn*Math.sin(T*47+i):A==='libelle'?(g.k==='prachtlibelle'?.75*wn*Math.sin(T*15+i):.1*Math.sin(T*30)):A==='gleiter'?(Math.sin(T*1.6+a.ph)>.1?.22:.7*wn*Math.sin(T*13+i)):.4+.85*wn*Math.sin(T*(g.s>.15?12:16)+i)}
  if(a.sitz&&A!=='schwirr'){const w=a.ph;F=[Math.sin(w),a.z.art==='saft'?2.2:.12,Math.cos(w)]}
  fluegel(ix,a.x,a.y+(a.sitz?g.s*.04:0),a.z_,F,g.s*1.1,phi,A==='libelle'?1.2:kipp,[1,1,1]);
  merk(a.x,a.y-g.s/2,a.z_,g.s,a.sitz?TUT(M,a.z,g.k):f?'flieht':a.z&&!a.w?(a.z.art==='halm'?'kehrt zum Ansitz zurück':'fliegt zur nächsten '+(a.z.art==='saft'||a.z.art==='krone'?'Baumstelle':a.z.art==='boden'?'Bodenstelle':'Blüte')):M.revier?'verteidigt sein Revier':M.jagd||A==='libelle'?'jagt Insekten':A==='gleiter'?'segelt durch sein Revier':'sucht Blüten');
  if(!i){g.x=a.x;g.z=a.z_}})}
/* ---- Vögel wechseln den Ort von selbst ---- */
const FERN={weit:[45,120],nah:[2,14]};
function bodenZiel(g,V){const p=cam.pt,f=FA[g.k];for(let i=0;i<26;i++){const w=Math.random()*6.283,[r0,r1]=V.weit?FERN.weit:g.k==='star'?[14,46]:[5,24],r=r0+Math.random()*(r1-r0),x=g.x+Math.sin(w)*r,z=g.z-Math.cos(w)*r,d=Math.hypot(x-p.x,z-p.z);if(d<8||d>(V.weit?170:75)||x<20||z<20||x>WX-20||z>WZ-20)continue;const c=cell(x,z);if(cls[c]===6||cls[c]===7||!frei(x,z))continue;const h=nass_(hz(c)),e=/^(haeher|goldammer|rabe|grauammer|star)$/.test(g.k)?h.G+h.rand*.5+h.A:f[4](h);if(e<.2)continue;return{x,z}}return null}
function vogelStart(g,T,now){const V=VF[g.k],m=gm(),W=V.w(m),L=Object.entries(W).filter(q=>q[1]>0),p=cam.pt;let s=0;for(const q of L)s+=q[1];let r=Math.random()*s,z='boden';for(const q of L)if((r-=q[1])<0){z=q[0];break}
 const u={art:z,t0:now,von:g.A.map(a=>[a.x,a.yy==null?hAt(a.x,a.z):a.yy,a.z]),nach:null,baum:null,v:g.v,ph:0};
 if(z==='schwarm'||z==='taumel'||z==='sing'){u.ziel=z==='schwarm'&&Math.random()<.45?'baum':'boden'}else u.ziel=z;
 if(u.ziel==='fang'){const w=Math.random()*6.283,d=3+Math.random()*8;u.f=g.A.map((a,i)=>{const x=a.x+Math.sin(w+i)*d,y=a.z-Math.cos(w+i)*d;return[x,hAt(x,y)+(Math.random()<.4?1.2:.12),y]});u.nach=u.von;u.D=1.2+2*d/V.v+.5;return u}
 if(u.ziel==='distel'||u.ziel==='halm'){const Q=wirte(),A=[...(u.ziel==='distel'?[...(Q.distelSamen||[]),...(Q.distel||[]),...(Q.flockenblume||[])]:Q.halm||[])].filter(q=>{const d=Math.hypot(q.x-p.x,q.z-p.z);return d>6&&Math.hypot(q.x-g.x,q.z-g.z)<34});if(A.length>=1){const a=A[Math.floor(Math.random()*A.length)],N=A.filter(q=>q!==a&&Math.hypot(q.x-a.x,q.z-a.z)<4);u.nach=g.A.map((_,i)=>{const q=i?N[(i*7)%Math.max(1,N.length)]||a:a;return[q.x+(i&&!N.length?i*.2:0),q.y-g.s*.12,q.z]});u.v='halm'}else u.ziel=V.w(m).baum?'baum':'boden'}
 if((u.ziel==='baum'||u.ziel==='stamm')&&!u.nach){const b=sitzplatz(g.k,u.ziel==='stamm');if(b&&(!V.nah||Math.hypot(b.x-g.x,b.z-g.z)<26||Math.random()<.3)){u.baum=b;u.v=u.ziel==='stamm'?'stamm':'sitz';u.nach=g.A.map((a,i)=>{const t={u:null};const q=sitzOrt(t,{...g,v:u.v,baum:b,sd:g.sd+i*3+(now|0)%97},i);t.y=q[1];(u.tu||(u.tu=[])).push(t);return q})}else if(u.ziel==='stamm'||V.nah)return null;else u.ziel='boden'}
 if(!u.nach){const q=bodenZiel(g,V);if(!q)return null;const R=(ABST[g.k]||1.5)*Math.sqrt(g.n)*.75;u.nach=g.A.map((a,i)=>{const w=i*2.4,r=Math.sqrt((i+.2)/g.n)*R,x=q.x+Math.cos(w)*r,z=q.z+Math.sin(w)*r;return[x,hAt(x,z),z]});u.v='boden'}
 const a=u.von[0],b=u.nach[0],d=Math.hypot(a[0]-b[0],a[2]-b[2]);u.D=Math.max(.7,d/V.v)+.5;if(z==='schwarm'){u.R=16+Math.random()*20;u.H=11+Math.random()*13;u.run=1+Math.floor(Math.random()*2)+(m>5&&m<10?1:0);u.D+=u.run*6.283*u.R/V.v}if(z==='taumel'){u.R=11;u.H=9;u.D=17+Math.random()*9}if(z==='sing'){u.R=9;u.H=g.k==='heidelerche'?32:16;u.D=20+Math.random()*16}
 u.S=Math.random()<.5?1:-1;u.W=Math.random()*6.28;return u}
function flugOrt(g,u,i,t){const V=VF[g.k],A=u.von[i],B=u.nach[i],k=clamp(t/u.D),e=k*k*(3-2*k)*.45+k*.55;
 if(u.f){const C=u.f[i],q=k<.42?k/.42:k<.56?1:(1-k)/.44,s=q*q*(3-2*q),b=.5*Math.sin(3.1416*q);return[mix(A[0],C[0],s),mix(A[1],C[1],s)-b*.25,mix(A[2],C[2],s)]}
 let x=mix(A[0],B[0],e),y=mix(A[1],B[1],e),z=mix(A[2],B[2],e);const d=Math.hypot(A[0]-B[0],A[2]-B[2]),h=Math.min(V.h,d*.28)*4*k*(1-k);y+=h;
 if(V.stil==='welle'&&!u.R)y+=Math.sin(t*5.4)*Math.min(.5,h*.3);if(V.stil==='zack')x+=Math.sin(t*6)*1.6*4*k*(1-k);
 if(u.R){const v=sst(0,.16,k)*(1-sst(.82,1,k)),w=u.W+u.S*6.283*(u.run||(u.art==='sing'?3:2))*k,n=u.W;let X=Math.cos(w)-Math.cos(n),Z=Math.sin(w)*.75-Math.sin(n)*.75,Y=u.H;
  if(u.art==='schwarm'){/* der Schwarm dehnt sich, dreht und zieht sich zusammen */const q=h2(i,g.sd),o=h2(i+31,g.sd),c=h2(i+67,g.sd),S=Math.sqrt(g.n)*(.75+.35*Math.sin(t*.9+u.W)),j=q*6.28+t*.5*u.S;x+=v*(Math.cos(j)*S*(.3+o)+Math.sin(t*2.1+i)*.5);z+=v*(Math.sin(j)*S*(.3+o)+Math.cos(t*1.8+i*2)*.5);Y+=(c-.5)*S*1.5+3.5*Math.sin(t*.8+u.W)}
  if(u.art==='taumel'){Y=u.H*(.65+.35*Math.sin(t*2.3+i));X+=.35*Math.sin(t*3.1+i);Z+=.3*Math.cos(t*2.6+i)}
  x+=v*X*u.R;z+=v*Z*u.R;y+=v*Y}
 const b=hAt(x,z)+.02;return[x,Math.max(y,b),z]}
const VTX={schwarm:'fliegt im Schwarm',taumel:'taumelt rufend im Balzflug',sing:'singt im Flug',fang:'fängt Insekten vom Ansitz aus',distel:'fliegt zu Disteln',halm:'wechselt den Halm',baum:'fliegt zum nächsten Baum',stamm:'fliegt zum nächsten Stamm',boden:'fliegt zur nächsten Futterstelle'};
/* true: der Vogel ist gerade in der Luft und schon gezeichnet */
function vogelflug(g,T,dt,f,merk,now){const V=VF[g.k];if(!V||calm)return false;
 if(!g.um){if(f)return false;if(g.wT==null)g.wT=Math.random()*V.b[1]*.7;g.wT-=dt;if(g.wT>0)return false;const u=vogelStart(g,T,now);if(!u){g.wT=4+Math.random()*6;return false}g.um=u}
 const u=g.um;let fertig=true;const t0=(now-u.t0)/1000;
 g.A.forEach((a,i)=>{const t=t0-Math.min(1.4,i*.09)*(u.art==='schwarm'?.12:1);if(t<u.D)fertig=false;const q=flugOrt(g,u,i,Math.max(0,t)),p=flugOrt(g,u,i,Math.max(0,t)-.06<0?0:t-.06);let F=[q[0]-p[0],(q[1]-p[1])*.7,q[2]-p[2]];if(Math.hypot(...F)<.004)F=a.fF||[u.nach[i][0]-u.von[i][0]+.01,0,u.nach[i][2]-u.von[i][2]];else a.fF=F;
  a.x=q[0];a.z=q[2];a.yy=q[1];const sinkt=F[1]<-.02&&V.s<12,paus=V.stil==='welle'&&Math.sin(t*5.4+1.2)<-.15||sinkt||u.art==='schwarm'&&Math.sin(t*1.3+i)>.86,phi=t<=0||t>=u.D?-.5:paus?(V.stil==='welle'?-.95:.12):.12+.75*Math.sin(T*V.s+i*1.7);
  fluegel(FI.klein,q[0],q[1]+g.s*.3,q[2],F,g.s*1.35,phi,1.1,FT[g.k]||[.5,.45,.4]);merk(q[0],q[1],q[2],g.s,VTX[u.art]);if(!i){g.x=q[0];g.z=q[2]}});
 if(fertig){g.um=null;g.wT=V.b[0]+Math.random()*(V.b[1]-V.b[0]);if(!u.f){g.baum=u.baum;g.v=u.v==='halm'?'sitz':u.v;g.halm=u.v==='halm';g.ph=0;g.x0=u.nach[0][0];g.z0=u.nach[0][2]}g.A.forEach((a,i)=>{const n=u.nach[i];a.x=n[0];a.z=n[2];a.yy=n[1];a.fF=null;if(!u.f){a.sy=null;a.u=null;a.hy=u.v==='halm'?n[1]:null;if(u.tu){a.u=u.tu[i].u;a.hoch=u.tu[i].hoch;if(u.tu[i].di)a.di=u.tu[i].di}}a.tx=a.x;a.tz=a.z;a.st=0;a.T=Math.random()*2.5})}
 return true}
/* ---- Eichhörnchen: lebt im Baum, klettert, frisst sitzend, springt; am Boden nur zum Sammeln ---- */
function nachbarBaum(b,h){sitzplatz('eichhoernchen',true);const L=[];for(const i of holzL){const o=i*8,t=tb[o+4],s=tb[o+3];if(t>2||s<6.5)continue;const d=Math.hypot(tb[o]-b.x,tb[o+2]-b.z);if(d<1.2||d>8.5||s*.62<h-1)continue;L.push({x:tb[o],z:tb[o+2],y:tb[o+1],s,t,fo:Math.floor(Math.abs(tb[o+7])-.5),r:tb[o+5],as:tb[o+6],f:tb[o+7]<0?-1:1})}return L.length?L[Math.floor(Math.random()*L.length)]:null}
const stammRand=(b,h,s)=>{const m=stammOrt(b,h),r=RK.r,e=RK.e,dx=e[0]-b.x,dz=e[2]-b.z,l=Math.hypot(dx,dz)||1;return[m[0]+r[0]*s*m[2]*.92+dx/l*(m[2]*.4+.03),hAt(b.x,b.z)+h,m[1]+r[2]*s*m[2]*.92+dz/l*(m[2]*.4+.03)]};
function hoernchen(g,a,s,dt,f){let b=g.st;const r=RK.r,herbst=gm()>7&&gm()<11,rs=([.034,.017,.02][b.t]||.03)*b.s*b.as;
 if(!a.da){a.da=1;const mx=clamp(b.s*.58,3.5,9.5);a.kl={h:2+Math.random()*(mx-2.4),d:1,go:0,T:.6+Math.random()*2,s:Math.random()<.5?-1:1,mx}}
 const K=a.kl;
 if(K){a.t+=dt;a.li=0;
  if(K.sp){const S=K.sp;S.t+=dt;const k=clamp(S.t/S.D),x=mix(S.a[0],S.b[0],k),z=mix(S.a[2],S.b[2],k);a.x=x;a.z=z;a.ky=mix(S.a[1],S.b[1],k)+S.h*4*k*(1-k);a.kipp=1e-4+.5*(k-.5)*(a.w>0?1:-1);const c=(S.b[0]-S.a[0])*r[0]+(S.b[2]-S.a[2])*r[2];a.c=1;a.sg=c<0?-1:1;a.w=a.sg;a.gr=0;a.auf=0;a.h=Math.atan2(S.b[0]-S.a[0],-(S.b[2]-S.a[2]));takte(a,s,2,2.6,dt,1);if(k>=1){g.st=S.n;g.x0=S.n.x;g.z0=S.n.z;K.sp=null;K.h=S.hz;K.s=S.s;K.mx=clamp(S.n.s*.58,3.5,9.5);K.go=0;K.T=.4+Math.random()}return}
  K.T-=dt;if(f){K.d=1;K.sitz=0;if(K.T<0){K.go=!K.go;K.T=K.go?.5+Math.random()*.6:.15}}
  else if(K.T<0&&!calm){if(K.go||K.sitz){K.go=0;K.sitz=0;const q=Math.random();if(K.h>2.6&&q<.3){const n=nachbarBaum(b,K.h);if(n){const c=(n.x-b.x)*r[0]+(n.z-b.z)*r[2],hz_=clamp(K.h-.4-Math.random()*1.2,1.6,n.s*.55),A=stammRand(b,K.h,c<0?-1:1),B=stammRand(n,hz_,c<0?1:-1),d=Math.hypot(A[0]-B[0],A[2]-B[2]);K.sp={t:0,D:.35+d/7.5,a:A,b:B,h:.25+d*.05,n,hz:hz_,s:c<0?1:-1};return}}
     if(K.h>2.2&&q<.62){K.sitz=1;K.T=6+Math.random()*12}else K.T=.5+Math.random()*2.4}
    else{K.go=1;K.T=.35+Math.random()*.9;if(K.zuB)K.d=-1;else if(Math.random()<(herbst?.16:.05)&&K.h<6){K.zuB=1;K.d=-1}else K.d=K.h>K.mx?-1:K.h<2.4?1:Math.random()<.5?-1:1;if(K.zuB)K.T=1.4;if(Math.random()<.18)K.s=-K.s}}
  const vt=K.go&&!calm?(f?2.4:1.35):0;takte(a,s,f?2:0,vt,dt,1);K.h=Math.max(.05,Math.min(K.h+a.vs*dt*K.d,K.mx+(f?1.5:.3)));a.gr=0;
  if(K.zuB&&K.h<.14&&!f){a.kl=null;a.kipp=0;a.auf=0;a.x=b.x+r[0]*K.s*(rs+.3);a.z=b.z+r[2]*K.s*(rs+.3);a.vs=0;a.h=Math.atan2(r[0]*K.s,-r[2]*K.s);a.bod=14+Math.random()*(herbst?34:16);ziel(a,g.x0,g.z0,3);return}
  const q=stammRand(b,K.h,K.s);a.x=q[0];a.z=q[2];a.ky=q[1];a.c=1;
  if(K.sitz){a.kipp=1e-4;a.auf=Math.min(1,(a.auf||0)+dt*3);a.x+=r[0]*K.s*.09;a.z+=r[2]*K.s*.09;a.w=K.s;a.sg=K.s}else{a.auf=0;a.w=K.d>0?-K.s:K.s;a.kipp=-K.s*1.5708}return}
 a.bod=(a.bod||0)-dt;if((f||a.bod<0)&&!a.zs){a.zs=1;a.auf=0;a.st=2;a.T=30;if(f)a.run=1}if(a.zs){a.tx=b.x;a.tz=b.z}
 if(a.zs&&Math.hypot(a.x-b.x,a.z-b.z)<rs+.38){a.zs=0;a.run=0;a.st=0;a.kl={h:.15,d:1,go:1,T:1.6,s:(a.x-b.x)*r[0]+(a.z-b.z)*r[2]<0?-1:1,mx:clamp(b.s*.58,3.5,9.5)};return}
 schreite(a,s,dt,1,a=>will(a,'eichhoernchen',g.x0,g.z0,3.4,0,0))}
/* ---- Lexikon: wer lebt woran ---- */
const magB=k=>MAG[k]&&MAG[k].b?Object.entries(MAG[k].b).filter(q=>PF[q[0]]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]):[],SAFT_N=M=>['eiche','birke'].filter(n=>M.saft.test(n));
function lebText(k){const M=MAG[k];if(!M)return'';const B=magB(k),kn=L=>`<div class="seg">${L.map(n=>`<button class="sm" data-inf="p:${n}">${pnam(n)}</button>`).join('')}</div>`;let h='';if(B.length)h+=`<h3>${M.art==='kaefer'||M.fest?'Zu finden auf':'Fliegt gern auf'}</h3>${kn(B)}`;if(M.saft)h+=`<h3>Saugt Baumsaft an</h3>${kn(SAFT_N(M))}${M.saftAb?'<p class="mu">Vor allem ab Spätsommer.</p>':''}`;if(M.boden)h+=`<p>${M.boden==='sand'?'Ruht viel auf offenem Sand.':M.boden==='weg'?'Sonnt sich gern auf offenem Boden.':'Blüten besucht er nicht. Er saugt Mineralien an nassem Boden, Dung und Aas.'}</p>`;if(M.r)h+=`<p><b>${/hummel|biene|libelle|hornisse|mantis|heupferd|plattbauch/.test(k)?'Nahrung':'Larve oder Raupe'}:</b> ${lk(M.r)}.</p>`;return h+(M.q?srcL(M.q,1):'')}
const GAESTE=n=>Object.keys(MAG).filter(k=>(MAG[k].b&&MAG[k].b[n])||(MAG[k].r||'').includes('p:'+n+'|')||MAG[k].saft&&(n==='eiche'||n==='birke')&&MAG[k].saft.test(n)).concat(Object.keys(LIEB).filter(k=>LIEB[k].test(n)&&TI[k]),n==='distel'?['stieglitz']:[]).filter((k,i,A)=>A.indexOf(k)===i);
const gaesteText=n=>{const L=GAESTE(n);return L.length?`<h3>Tiere an dieser Pflanze</h3><div class="seg">${L.map(k=>`<button class="sm" data-inf="t:${k}">${TI[k][0].split(',')[0]}</button>`).join('')}</div>`:''};
