/* ===== Simulation ===== */
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const NW=['Dolde','Hasel','Ferbo','Ginka','Ilse','Priort','Birka','Moorin','Sanda','Falko','Erla','Elsgrund','Calluna','Dune','Kiefo','Wanda','Heido','Luch','Espe','Quendel','Rohrda','Binse','Torf','Silva','Arnika','Brako','Orla','Distel','Farno','Grasmunde','Kranika','Nebel','Ulmo','Schlehe','Wacho','Eichhart'];
const CTL0={graze:450,entk:20,muni:10,fire:2,water:80,edu:2,tw:130,th:24,td:100,feed:0,breed:0};
function newGame(o){const G=Object.assign({v:2,kind:'weiter',budget:true,name:'Meine Heide',y:2027,m:0,seed:(Date.now()%1e6)|0,fence:true,climate:1,money:400000,grant:500000,wis:[],hor:[],deer:100,wolf:6,cond:.78,inb:.17,muni:.8,wl:.8,dry:.35,rep:60,log:[],hist:[],foci:[],ctl:{...CTL0},nid:1,done:{},frozen:0,yr:{},ledger:[],snow:0,idx:null,app:0},o);
 G.r=G.seed||1;G.start=G.y;const nw=o.nw??130,nh=o.nh??23;delete G.nw;delete G.nh;
 for(let i=0;i<nw;i++)addW(G,rnd(G)<.6,Math.min(22,Math.floor(rnd(G)*rnd(G)*24)),0);
 for(let i=0;i<nh;i++)addH(G,rnd(G)<.5,5+Math.floor(rnd(G)*15));
 yearPlan(G);G.K=fodder(G);G.K0=G.K;measure(G);snapHist(G);return G}
const rnd=G=>{G.r=(G.r+0x6D2B79F5)|0;let t=Math.imul(G.r^G.r>>>15,1|G.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const nm=G=>{const k=G.nid-1;return NW[(k*7)%NW.length]+(k<NW.length?'':' '+(1+Math.floor(k/NW.length)))};
function addW(G,f,age,mo){const a={i:G.nid,n:nm(G).trim(),f:f?1:0,b:(G.y*12+G.m)-age*12-Math.floor(rnd(G)*11),mo,k:0,c:+(rnd(G)*.2-.1).toFixed(2)};G.nid++;G.wis.push(a);return a}
function addH(G,f,age){G.hor.push({i:G.nid++,f:f?1:0,b:(G.y*12+G.m)-age*12})}
const age=(G,a)=>(G.y*12+G.m-a.b)/12;
const log=(G,t,k,why)=>{G.log.unshift({y:G.y,m:G.m,d:Math.min(28,1+Math.floor((G.w||0)*7.3+h2(G.log.length+G.nid,G.y*12+G.m)*7)),t,k:k||'',why:why||''});if(G.log.length>260)G.log.pop()};
function fodder(G){let s=0;const v=G.veg;for(const i of inz)if(zone[i]===1){const F=v.F[i],S=v.S[i],E=v.E[i],D=v.D[i],g=Math.max(0,1-F-S-E-D-v.A[i]);s+=g*.30+E*.10+S*.17+F*.085}return s*HA*1.05}
const inF=(G,i)=>{const x=X(i)*WX/W,z=Z(i)*WZ/H;for(const f of G.foci)if((x-f.x)**2+(z-f.z)**2<f.r*f.r)return 1;return 0};
let gmask=new Uint8Array(N),seedF=new Float32Array(N);
function yearPlan(G){const v=G.veg,c=G.ctl;gmask.fill(0);
 const cand=inz.filter(i=>zone[i]===2).map(i=>[i,inF(G,i)*3+(1-v.F[i])+v.S[i]*.3+h2(i,G.y)*.15]).sort((a,b)=>b[1]-a[1]);
 const n=Math.round((G.frozen?c.graze*.5:c.graze)/HA);for(let k=0;k<n&&k<cand.length;k++)gmask[cand[k][0]]=1;
 const t=new Float32Array(N);for(let i=2*W+2;i<N-2*W-2;i++)t[i]=(v.F[i]*2+v.F[i-1]+v.F[i+1]+v.F[i-W]+v.F[i+W]+v.F[i-2]+v.F[i+2]+v.F[i-2*W]+v.F[i+2*W])/10;seedF.set(t)}
function clearing(G,ha,forest){const v=G.veg;let n=ha/HA;const cand=inz.filter(i=>zone[i]!==3&&(forest?v.F[i]>.4:v.S[i]>.08&&v.F[i]<.6)).map(i=>[i,inF(G,i)*4+(forest?h2(i,G.y*3+G.m):v.S[i]*1.2+(1-v.F[i])+(zone[i]===2?.5:0))]).sort((a,b)=>b[1]-a[1]);
 for(const [i] of cand){if(n--<=0)break;if(forest){v.E[i]+=v.F[i]*.12*(1-wetB[i]);v.D[i]+=v.F[i]*.12;v.F[i]*=.14}v.S[i]*=.12;if(!forest)v.F[i]*=.7}}
function fire(G,ha,ctrl,at){const v=G.veg;let s=at;if(s==null){const c=inz.filter(i=>v.E[i]+v.D[i]*.3+Math.max(0,1-v.F[i]-v.S[i]-v.D[i])*.5>.35&&wetB[i]<.4);if(!c.length)return 0;const f=c.filter(i=>inF(G,i));const q=ctrl&&f.length?f:c;s=q[Math.floor(rnd(G)*q.length)]}
 const n=Math.max(1,Math.round(ha/HA)),q=[s],seen=new Set(q);let k=0;while(q.length&&k<n){const i=q.splice(Math.floor(rnd(G)*Math.min(q.length,5)),1)[0];k++;v.burn[i]=1;v.F[i]*=ctrl?.75:.45;v.S[i]*=.1;v.E[i]*=.35;v.D[i]=Math.min(.5,v.D[i]+.12);
  for(const j of[i-1,i+1,i-W,i+W])if(!seen.has(j)&&zone[j]&&cls[j]<6&&wetB[j]<.55){seen.add(j);q.push(j)}}return k*HA}
function vegStep(G){const X_=G.fx=G.fx||{os:0,sf:0,so:0,fo:0,dg:0,gd:0,ge:0,eg:0};let a1=0,a2=0,a3=0,a4=0,a5=0,a6=0,a7=0,a8=0;const v=G.veg,c=G.ctl,dt=1/4,P=clamp(G.U/Math.max(60,G.K0||200)),dr=G.dry,wl=v.wet,{F,S,E,D,burn}=v,warm=G.climate*.12;
 for(const i of inz){let f=F[i],s=S[i],e=E[i],d=D[i],a=v.A[i];if(a>.5&&zone[i]===2){v.A[i]=a*.96;a=v.A[i]}
  const g=Math.max(0,1-f-s-e-d-a-v.R[i]),z=zone[i],gm=gmask[i]&&z===2?1:0,m=wetB[i]*(.35+.8*wl),sd=.18+.9*seedF[i];
  const p=z===1?P*(.55+.6*(g+e+d)):z===3?.45:gm*.95;
  let ns=dt*.15*sd*(g+e*.75+d*.18)*(1-.86*p)*(1-m*.45)*(1-dr*.35);
  let nf=dt*.078*s*(1-.55*p)*(1-m*.3);
  const fo=dt*f*(0.0015+.009*(z===1?Math.pow(P,2.2):gm*.5)+dr*dr*.012*(1+warm));
  const sb=dt*s*(.012+.16*p*p);
  const dg=dt*d*.075*(1-.75*p),gd=dt*(g+e*.3)*(1-m)*(.004+.03*p*p*(z===1?1:.4)+(z===3?.012:0));
  const ge=dt*g*.022*(1-m)*(p>.08&&p<.85?1.2:.5)*(1-e),eg=dt*e*(.03-.012*(p>.15&&p<.75)+dr*.03);
  a1+=ns;a2+=nf;a3+=sb;a4+=fo;a5+=dg;a6+=gd;a7+=ge;a8+=eg;
  f+=nf-fo;s+=ns-nf-sb+fo*.3;e+=ge-eg-ns*e/(g+e+d+.01)*.7;d+=gd-dg-ns*d/(g+e+d+.01)*.2;
  F[i]=clamp(f);S[i]=clamp(s);E[i]=clamp(e);D[i]=clamp(d);const t=F[i]+S[i]+E[i]+D[i]+a;if(t>1){const q=1/t;F[i]*=q;S[i]*=q;E[i]*=q;D[i]*=q}
  if(burn[i]>0)burn[i]=Math.max(0,burn[i]-.165)}
 X_.os+=a1*HA;X_.sf+=a2*HA;X_.so+=a3*HA;X_.fo+=a4*HA;X_.dg+=a5*HA;X_.gd+=a6*HA;X_.ge+=a7*HA;X_.eg+=a8*HA}
const COST={fix:345000,zaun:99000,graze:180,entk:900,muni:5500,fire:25000,water:20000,edu:60000,abg:900,feed:260};
const pay=(G,k,v)=>{G.money+=v;G.yr[k]=(G.yr[k]||0)+v};
function planCost(G){const c=G.ctl;return{'Personal & Verwaltung':COST.fix,'Zaununterhalt (22 km)':G.fence?COST.zaun:0,'Beweidung':c.graze*COST.graze,'Entkusselung':c.entk*COST.entk*(1+.6*G.muni),'Munitionsräumung':c.muni*COST.muni,'Brandschutz':c.fire*COST.fire,'Wasserhaltung':c.water/100*COST.water,'Bildung & Besucherlenkung':c.edu*COST.edu,'Winterfütterung':c.feed?G.wis.length*COST.feed:0}}
function planInc(G){return{'Zuschuss der Stiftung':G.grant*clamp(G.rep/62,.45,1.12)*clamp(1-(G.money-900000)/900000),'Forst & Wild':45000+G.deer*120,'Weideförderung':G.ctl.graze*95,'Eintritt & Spenden':G.vis*1.4}}
const warmOf=G=>clamp((G.y-2026)*.012*G.climate,0,.9);
function mStart(G){const c=G.ctl,m=G.m;
 if(m===0)yearPlan(G);
 const yrs=G.y-2026,warm=clamp(yrs*.012*G.climate,0,.9),sea=[0,0,.12,.25,.35,.45,.55,.55,.35,.15,0,0][m];
 G.dry=clamp(G.dry*.78+.22*clamp(sea+(rnd(G)-.42)*.9+warm*.45+(sea>.2?.12:0)));G.snow=(m===11||m<2)?clamp((rnd(G)-.45-warm*.4)*1.8):0;
 const stau=(G.frozen?.5:c.water/100);G.wl=clamp(G.wl*.93+.07*(stau*.95+.25*(1-G.dry)-.1*warm));G.veg.wet=G.wl;
 /* Futter & Kondition */
 G.U=G.wis.length+G.hor.length*.6+G.deer*.4;if(m%3===0)G.K=fodder(G);const rat=G.U/Math.max(20,G.K),win=(m>10||m<3);
 const tgt=clamp(1.13-.42*rat-(G.dry>.6?(G.dry-.6)*.6:0)-(win?.05+.1*G.snow:0)+(win&&c.feed?.13:0),.15,1);G.cond+=(tgt-G.cond)*.17;
 if(m%3===2)vegStep(G);
}
/* eine Woche: Geburten, Todesfälle, Feuer */
function week(G){G.w=G.w||0;if(!G.w)mStart(G);const c=G.ctl,m=G.m,warm=warmOf(G),win=(m>10||m<3),rat=G.U/Math.max(20,G.K);
 /* Wisente */
 const D=G.wis.length/18.6,born=[],dead=[],par=clamp((D-7)*.02+(rat-1)*.08+(c.feed?.02:0),0,.2);
 for(const a of G.wis){const y=age(G,a),k=clamp(G.cond+a.c*.6);let p=y<1?.15+(1-k)*.35:.022+Math.max(0,.56-k)*1.1;const old=y>21?.55:y>16?.14:0;p=(p+old+par)*(1+G.inb*.6);
  if(rnd(G)<p/48){let w='Unfall oder unbekannt';const u=rnd(G);if(y>16&&u<.8)w='Altersschwäche';else if(y<1&&G.wolf&&u<.25)w='Wolf (Kalb)';else if(par>.03&&u<par*6)w='Parasiten bei hoher Dichte';else if(k<.6)w=win?'Winterschwäche nach knappem Futter':G.dry>.6?'Dürre, zu wenig Nahrung':'Nahrungsmangel';dead.push([a,w]);a.x=1;continue}
  if(a.f&&y>=4&&y<19&&m>=4&&m<=7&&a.k<G.y*12){const q=[.18,.42,.28,.1][m-4]*.36*clamp((k-.3)/.42)*(1-1.3*G.inb);if(rnd(G)<q/4){a.k=G.y*12+m;born.push(a)}}}
 G.wis=G.wis.filter(a=>!a.x);let nb=[];for(const a of born)nb.push(addW(G,rnd(G)<.5,0,a.i));
 G.yr.born=(G.yr.born||0)+nb.length;G.yr.dead=(G.yr.dead||0)+dead.length;G.ds=G.ds||{};for(const [a,w] of dead)G.ds[w]=(G.ds[w]||0)+1;
 if(nb.length)log(G,`${nb.length===1?'Ein Wisentkalb':nb.length+' Wisentkälber'} geboren${nb.length<4?': '+nb.map(a=>a.n).join(', '):''}.`,'gut');
 for(const [a,w] of dead)if(dead.length<3||w.startsWith('Wolf'))log(G,`${a.f?'Wisentkuh':'Wisentbulle'} ${a.n} stirbt ${age(G,a)<1?'als Kalb':age(G,a)<2?'mit einem Jahr':`mit ${Math.floor(age(G,a))} Jahren`}.`,'tod',w);
 if(dead.length>2)log(G,`${dead.length} Wisente sterben in einer Woche.`,'warn',[...new Set(dead.map(d=>d[1]))].join('; '));
 /* Pferde */
 let hd=0;for(const a of G.hor){const y=age(G,a);if(rnd(G)<(.018+Math.max(0,.5-G.cond)*.5+(y>24?.5:y>19?.14:0))/48){a.x=1;hd++}}if(hd){G.hor=G.hor.filter(a=>!a.x);log(G,`${hd===1?'Ein Przewalski-Pferd stirbt':hd+' Przewalski-Pferde sterben'}.`,'tod',c.breed?'':'Ohne Zucht altert die Gruppe, es wächst nichts nach.')}
 /* Feuer */
 const pf=[0,0,.02,.05,.05,.06,.09,.09,.04,.01,0,0][m]*Math.pow(G.dry*1.6,2)*(1+.25*(3-c.edu))*(1+warm);
 if(rnd(G)<pf/4){const lvl=G.frozen?1:c.fire;let ha=Math.exp(rnd(G)*2.6)*(.25+G.dry*2.4)*(1+G.muni*1.3)/(1+lvl*1.5)*1.15;if(G.dry>.72&&rnd(G)<.2/(1+lvl))ha*=8;ha=fire(G,ha,0);if(ha){G.rep=clamp(G.rep-(ha>30?4:1),0,100);pay(G,'Schäden & Einsätze',-Math.round(4000+ha*900));G.yr.burn=(G.yr.burn||0)+ha;
  log(G,`Brand auf ${ha<10?ha.toFixed(1).replace('.',','):Math.round(ha)} ha.`,'warn',`Trockenheit ${Math.round(G.dry*100)} % → offene, dürre Vegetation → ${G.muni>.4?'Munition hält die Löschkräfte auf Abstand':'Zufahrt möglich'} → Brandschutz Stufe ${lvl}.`)}}
 G.w++;if(G.w>3){G.w=3;mEnd(G);G.w=0}}
function tick(G){do week(G);while(G.w)}
function mEnd(G){const c=G.ctl,m=G.m,warm=warmOf(G),win=(m>10||m<3),rat=G.U/Math.max(20,G.K);
 if(m===0){const adu=G.wis.filter(a=>age(G,a)>=4),nf=adu.filter(a=>a.f).length,nmm=Math.max(1,(adu.length-nf)*.3);if(adu.length>1)G.inb=clamp(G.inb+(1-G.inb)*.13/(8*Math.max(1,nf*nmm/(nf+nmm)))*1.6,0,.6)}
 if(m===9){const ov=G.wis.length-c.tw;if(ov>0){const y=G.wis.filter(a=>{const q=age(G,a);return q>=1&&q<5}).slice(0,ov);y.forEach(a=>a.x=1);G.wis=G.wis.filter(a=>!a.x);if(y.length){pay(G,'Tierabgabe',-y.length*COST.abg);G.rep=clamp(G.rep+1,0,100);log(G,`${y.length} junge Wisente gehen an andere Schutzprojekte.`,'',`Bestand lag über deinem Ziel von ${c.tw}.`)}}}
 if(c.breed&&m===4){let n=0;for(const a of G.hor)if(a.f&&age(G,a)>=3&&age(G,a)<19&&rnd(G)<.42*clamp((G.cond-.3)/.4))n++;for(let i=0;i<n;i++)addH(G,rnd(G)<.5,0);if(n)log(G,`${n} Przewalski-Fohlen geboren.`,'gut')}
 if(m===10&&G.hor.length>c.th){const n=G.hor.length-c.th;G.hor.splice(-n);pay(G,'Tierabgabe',-n*COST.abg);log(G,`${n} Przewalski-Pferde wechseln ins Erhaltungszuchtprogramm.`)}
 /* Hirsche & Wölfe */
 G.deer=Math.max(0,G.deer+(m===5?G.deer*.34*clamp((G.cond-.25)/.45):0)-G.deer*(.06+Math.max(0,.5-G.cond)*.5)/12-(G.wolf?G.wolf*.22*clamp(G.deer/40):0));
 if((m===10||m===11||m===0)&&G.deer>c.td)G.deer-=(G.deer-c.td)*.45;
 if(m===3){if(G.wolf){if(rnd(G)<.05+(G.deer<30?.4:0)){G.wolf=0;log(G,'Das Wolfsrudel ist abgewandert.','',G.deer<30?'Zu wenig Rotwild im Gebiet.':'Das Gebiet ist für ein eigenes Territorium eigentlich zu klein.')}else G.wolf=3+Math.floor(rnd(G)*6)}else if(rnd(G)<.18&&G.deer>30){G.wolf=4;log(G,'Ein Wolfspaar mit Nachwuchs wird auf Fotofallen entdeckt.','gut')}}
 if((m===1||m===9)&&rnd(G)<.12+warm*.1){let n=0;for(let k=0;k<4;k++){const s=inz[Math.floor(rnd(G)*M)];for(let dz=-3;dz<4;dz++)for(let dx=-3;dx<4;dx++){const i=s+dz*W+dx;if(zone[i]&&dx*dx+dz*dz<10){const l=G.veg.F[i]*.55;G.veg.F[i]-=l;G.veg.S[i]+=l*.2;n+=l*HA}}}log(G,`Sturm wirft Wald auf rund ${Math.round(n)} ha.`,'','Lücken im Kronendach bringen Licht an den Boden.')}
 /* Maßnahmen im Jahreslauf */
 if(m===10&&c.entk&&!G.frozen)clearing(G,c.entk);
 if(!G.frozen)G.muni=Math.max(0,G.muni-c.muni/12/3600);
 G.art=species(G);const am=G.art.reduce((s,a)=>s+a.v,0)/G.art.length;
 G.vis=clamp(90000*(.55+G.rep/140+.12*c.edu)*(G.wis.length?1:.7)*(G.dry>.75?.9:1),8000,260000);
 G.rep=clamp(G.rep+((38+am*.5+c.edu*3)-G.rep)*.012+(G.cond<.5?-.5:0),0,100);
 const pc=planCost(G),pi=planInc(G);for(const k in pc)if(pc[k]){const cut=G.frozen&&['Beweidung','Entkusselung','Munitionsräumung','Bildung & Besucherlenkung'].includes(k)?(k==='Beweidung'?.5:k[0]==='B'?.4:0):1;pay(G,k,-pc[k]*cut/12)}for(const k in pi)pay(G,k,pi[k]/12);
 if(G.app&&--G.app===0){if(rnd(G)<.3+G.rep/220){const s=Math.round((60+rnd(G)*140))*1000;pay(G,'Fördermittel',s);log(G,`Förderantrag bewilligt: ${s.toLocaleString('de-DE')} €.`,'gut')}else log(G,'Förderantrag abgelehnt.','','Ansehen und Vorhabenbilanz reichten diesmal nicht.')}
 if(G.budget){if(!G.frozen&&G.money<-250000){G.frozen=1;log(G,'Der Stiftungsrat friert Maßnahmen ein.','warn','Konto unter −250.000 € → Beweidung halbiert, Entkusselung und Munitionsräumung gestoppt.')}else if(G.frozen&&G.money>-40000){G.frozen=0;log(G,'Haushaltssperre aufgehoben.','gut')}}
 G.m++;if(G.m>11){G.m=0;G.ledger.unshift({y:G.y,...G.yr,end:Math.round(G.money)});if(G.ledger.length>40)G.ledger.pop();G.last=G.yr;G.lastFx=G.fx;G.fx=null;G.lastDs=G.ds;G.yr={};G.ds={};G.y++;measure(G);snapHist(G);if(!G.wis.length&&G.fence&&!G.done.w){G.done.w=1;log(G,'Es lebt kein Wisent mehr in der Kernzone.','warn')}}else if(m%3===2)measure(G)}
function species(G){const s=G.st||(G.st=stat(G.veg)),w=G.wl,q=(x,a)=>1-Math.exp(-x/a),P=clamp((G.U||150)/200),hu=G.ctl.edu;
 const A=(n,v,w)=>({n,v:Math.round(clamp(v)*100),w});return[
 A('Wiedehopf',q(s.D+.18*s.E+.05*s.G,150),'braucht offenen Sand und kurzrasige Flächen mit Großinsekten'),
 A('Besenheide',q(s.E,190),'verschwindet unter Gehölzen und vergreist ohne Fraß, Mahd oder Feuer'),
 A('Urzeitkrebse (Triops, Branchipus)',q(s.D+20*P,110)*(1.1-G.dry*.6),'leben in Pfützen auf gestörtem Boden, früher Panzerspuren, heute Suhlen'),
 A('Kranich',q(s.wetG,170)*sst(.1,.8,w),'braucht nasse, störungsarme Senken'),
 A('Sumpf-Knabenkraut',q(s.wetG,210)*sst(.15,.75,w)*(.45+.55*clamp(G.ctl.graze/500)),'braucht nasse Wiesen, die offen gehalten werden'),
 A('Lungen-Enzian',q(s.wetG,260)*sst(.35,.85,w)*(.35+.65*clamp(G.ctl.graze/500)),'verträgt weder Austrocknung noch Verbuschung'),
 A('Fischotter',sst(.05,.75,w)*(.75+.08*hu),'folgt Gräben und Gewässern'),
 A('Seeadler',q(s.F,800)*(.5+.5*w)*(.7+.1*hu),'brütet in ruhigen Altbäumen und jagt am Wasser'),
 A('Wolf',G.wolf?.55+.07*G.wolf:.05,'seit einigen Jahren mit einem Rudel im Gebiet')]}
function measure(G){G.st=stat(G.veg);G.core=stat(G.veg,1);if(!G.art)G.art=species(G);if(!G.vis)G.vis=95000;G.U=G.wis.length+G.hor.length*.6+G.deer*.4;
 const o=G.st.open,op=o<.35?sst(.05,.35,o):1-sst(.6,.95,o),ar=G.art.reduce((s,a)=>s+a.v,0)/G.art.length/100;
 const p={'Offenland-Mosaik':op,'Futter & Kondition':G.wis.length+G.hor.length+G.deer>5?sst(.3,.75,G.cond):.1,'Erbgut der Wisente':G.wis.length?1-sst(.12,.45,G.inb):0,'Wasserstand':sst(.1,.8,G.wl),'Artenvielfalt':ar};if(G.budget){const n=Object.values(planInc(G)).reduce((a,b)=>a+b)-Object.values(planCost(G)).reduce((a,b)=>a+b);/* Kontostand in fünf Jahren, wenn es so weitergeht */p['Haushalt']=sst(-300000,300000,Math.min(G.money,G.money+5*n))}
 G.parts=p;const v=Object.values(p),mean=v.reduce((a,b)=>a+b)/v.length,mi=Math.min(...v),h=G.hist.slice(-5).map(x=>x.ix),sw=h.length>2?Math.max(...h)-Math.min(...h):0;G.idx=Math.round(clamp(mean*.72+mi*.28-sw/100*.15)*100)}
function snapHist(G){const s=G.st;G.hist.push({y:G.y,F:s.F,S:s.S,G:s.G+s.A,E:s.E,D:s.D,w:G.wis.length,h:G.hor.length,d:Math.round(G.deer),c:G.cond,e:Math.round(G.money),ix:G.idx,b:G.yr.burn||0});if(G.hist.length>400)G.hist.shift()}
/* Warum? – rückwärts gelesene Ursachenketten */
function diagnose(G){const o=[],c=G.ctl,H5=G.hist.slice(-6),d=(k)=>H5.length>2?H5[H5.length-1][k]-H5[0][k]:0,pc=x=>Math.round(x*100)+' %',rat=G.U/Math.max(20,G.K);
 if(rat>1)o.push([rat+.5,'Zu viele Mäuler für die Kernzone',[`${Math.round(G.U)} Wisent-Einheiten bei Futter für ${Math.round(G.K)}`,`Kondition ${pc(G.cond)}`,'weniger Kälber, mehr Winterverluste'],'Zielbestand senken oder Wald in der Kernzone auflichten.']);
 else if(rat<.45&&G.fence)o.push([.8,'Zu wenig Fraßdruck',[`nur ${Math.round(G.U)} Wisent-Einheiten`,'Gehölze werden kaum verbissen','Kernzone wächst zu'],'Bestand wachsen lassen.']);
 const oH=H5.length>2?(H5[H5.length-1].F+H5[H5.length-1].S-H5[0].F-H5[0].S):0;
 if(oH>25)o.push([.6+oH/150,`Gehölze gewinnen ${Math.round(oH)} ha in ${H5.length-1} Jahren`,['Samenflug aus den Waldrändern',`Beweidung ${c.graze} ha, Entkusselung ${c.entk} ha im Jahr`,'Gebüsch wird nach rund 15 Jahren zu Wald'],'Pflegeschwerpunkte an Waldränder setzen, Beweidung ausweiten.']);
 if(oH<-60)o.push([.5+oH/-300,`Wald und Gebüsch verlieren ${Math.round(-oH)} ha`,['starker Fraß, Dürre, Einschlag oder Feuer','weniger Schatten und Winternahrung'],'Tempo drosseln, wenn du das Mosaik halten willst.']);
 if(G.inb>.24&&G.wis.length)o.push([.5+G.inb,'Das Erbgut der Wisente verarmt',['alle heutigen Wisente stammen von zwölf Tieren ab',`rechnerische Inzucht ${pc(G.inb)}`,'weniger Kälber, höhere Sterblichkeit'],'Neue Kühe oder Bullen aufnehmen.']);
 if(!c.breed&&G.hor.length&&G.hor.reduce((s,a)=>s+age(G,a),0)/G.hor.length>15)o.push([.7,'Die Wildpferde vergreisen',[`Durchschnittsalter ${(G.hor.reduce((s,a)=>s+age(G,a),0)/G.hor.length).toFixed(0)} Jahre`,'keine Fohlen, weil nicht gezüchtet wird','die Gruppe stirbt langsam aus'],'Zucht zulassen oder Tiere aus dem Zuchtprogramm holen.']);
 if(G.wl<.42)o.push([1-G.wl,'Das Ferbitzer Bruch trocknet aus',[`Stauhöhe ${c.water} %, Trockenheit ${pc(G.dry)}`,`Wasserstand ${pc(G.wl)}`,'Kranich, Knabenkraut und Enzian verlieren Lebensraum'],'Stau anheben. Das wirkt erst über Monate.']);
 if(G.dry>.62&&c.fire<3)o.push([G.dry,'Hohe Brandgefahr',[`Trockenheit ${pc(G.dry)}`,`${pc(G.muni)} der Fläche unter Munitionsverdacht`,'Feuerwehr muss Abstand halten'],'Brandschutz erhöhen, Munition räumen.']);
 if(G.budget){const n=Object.values(planInc(G)).reduce((a,b)=>a+b)-Object.values(planCost(G)).reduce((a,b)=>a+b);if(n<-20000)o.push([.5+n/-400000+(G.money<0?.5:0),`Haushalt im Minus: ${Math.round(n/1000)} Tsd. € im Jahr`,[`Ausgaben übersteigen Einnahmen`,`Kontostand ${Math.round(G.money/1000)} Tsd. €`,G.money>0?`reicht noch etwa ${Math.max(1,Math.round(G.money/-n))} Jahre`:'ab −250 Tsd. € folgt die Haushaltssperre'],'Maßnahmen priorisieren, Förderantrag stellen, Ansehen stärken.'])}
 return o.sort((a,b)=>b[0]-a[0]).slice(0,4)}
const ACT={
 blut:{n:'Fünf neue Wisente holen',d:'Mutterkuhgruppe mit Bulle: frisches Erbgut',c:25000,ok:G=>G.fence,f:G=>{for(let i=0;i<5;i++)addW(G,i<4,3+i%3,0);const w=5/G.wis.length;G.inb*=1-Math.min(.6,w*3.2);log(G,'Fünf Wisente aus einem anderen Zuchtbestand ziehen ein.','gut')}},
 pferd:{n:'Vier Wildpferde holen',d:'aus dem Erhaltungszuchtprogramm',c:12000,ok:G=>G.fence,f:G=>{for(let i=0;i<4;i++)addH(G,i<3,3+i);if(G.ctl.th<G.hor.length)G.ctl.th=G.hor.length;log(G,'Vier Przewalski-Pferde ziehen ein.','gut')}},
 brand:{n:'Kontrolliert brennen (15 ha)',d:'verjüngt Heide, nur auf Pflegeschwerpunkten sinnvoll',c:18000,ok:G=>G.dry<.6,no:'Zu trocken',f:G=>{const h=fire(G,15,1);log(G,`Kontrolliertes Feuer auf ${Math.round(h)} ha Heide.`,'','Alte Heide verbrennt, junge Triebe folgen.');if(rnd(G)<G.muni*.12){fire(G,25,0);G.rep-=5;log(G,'Das Feuer gerät außer Kontrolle.','warn','Munition im Boden → Mannschaft muss zurückweichen.')}}},
 holz:{n:'Wald auflichten (20 ha)',d:'schafft Lichtungen, bringt etwas Holzerlös',c:-9000,ok:()=>1,f:G=>{clearing(G,20,1);G.rep=clamp(G.rep-1.5,0,100);log(G,'20 ha Wald werden zu lichtem Hutewald und Lichtung.')}},
 antrag:{n:'Förderantrag stellen',d:'Antwort nach acht Monaten, Chance hängt am Ansehen',c:5000,ok:G=>!G.app,no:'Läuft bereits',f:G=>{G.app=8;log(G,'Förderantrag eingereicht.')}},
 zaun:{n:'Kernzone einzäunen',d:'22 km Zaun, Voraussetzung für Wildtiere',c:1100000,ok:G=>!G.fence,no:'Steht bereits',f:G=>{G.fence=true;log(G,'Der 22 km lange Zaun steht. Die Kernzone ist bereit.','gut')}}};
const tryAct=(G,k)=>{const a=ACT[k];if(!a.ok(G))return a.no||'Erst muss der Zaun stehen';if(G.budget&&a.c>0&&G.money<a.c-100000)return'Dafür fehlt das Geld';pay(G,a.c<0?'Holzerlös':'Einzelmaßnahmen',-a.c);a.f(G);G.K=fodder(G);measure(G);return''};
/* Speichern */
const q8=a=>{let s='';const b=new Uint8Array(M);for(let k=0;k<M;k++)b[k]=Math.round(a[inz[k]]*255);for(let i=0;i<M;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)};
const pack=G=>{const o={...G};o.veg={wet:G.veg.wet};for(const k of LAY)o.veg[k]=q8(G.veg[k]);delete o.st;delete o.core;return JSON.stringify(o)};
const unpack=s=>{const G=JSON.parse(s),v=cpV(BASE);v.wet=G.veg.wet;for(const k of LAY){const b=dec(G.veg[k]);for(let j=0;j<M;j++)v[k][inz[j]]=b[j]/255}G.veg=v;yearPlan(G);measure(G);return G};
