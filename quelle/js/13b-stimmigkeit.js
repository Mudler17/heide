
/* ===== Ökologische Stimmigkeit: Wer lebte wann hier, wer ist bei welchem Wetter unterwegs, wer meidet wen ===== */
/* Zeitgeschichte: [ab, bis] in Jahren. Die Jahre gelten für Brandenburg oder Berlin und sind gerundet. */
const EPOCHE={waschbaer:[[1950,9999]],mantis:[[2010,9999]],holzbiene:[[2012,9999]],biber:[[0,1850],[1994,9999]],rabe:[[0,1925],[1970,9999]],damwild:[[2010,9999]]},
 EPTEXT={waschbaer:['1945 entkamen Tiere aus einer Pelztierfarm in Wolfshagen östlich von Berlin. Davor gab es hier keine Waschbären.','bln_w'],mantis:['Aus Brandenburg gibt es Nachweise erst seit 2007, der erste Nachwuchs wurde 2010 gefunden. Die App zeigt sie ab 2010.','men'],holzbiene:['In Berlin wird sie erst seit etwa 2012 beobachtet. Sie profitiert vom wärmeren Klima.','taz_h'],biber:['Um 1700 wurden Biber an der Havel bei Potsdam ausgesetzt. Im 19. Jahrhundert verschwanden sie fast überall, 1994 kehrten die ersten nach Berlin zurück.','bz_b'],rabe:['Im 19. Jahrhundert brütete er regelmäßig in der Mark, dann fehlte er mindestens 25 Jahre. Ende der 1950er Jahre kam er in den Nordwesten zurück.','pica']};
Object.assign(SRC,{bln_w:['Land Berlin: Der Waschbär','https://www.berlin.de/sen/uvk/natur-und-gruen/jagd-und-wildtiere/wildtiere-im-stadtgebiet/waschbaer/'],men:['Märkische Entomologische Nachrichten 2013: Gottesanbeterin in Brandenburg','https://www.zobodat.at/pdf/Maerkische-Ent-Nachr_2013_2_0227-0248.pdf'],taz_h:['taz: Neue Tierart durch Klimawandel','https://taz.de/Neue-Tierart-durch-Klimawandel/!5784198/'],bz_b:['Berliner Zeitung: Biber in Berlin','https://www.berliner-zeitung.de/article/80155'],pica:['Pica 10 (1985): Kolkrabe in Berlin','https://www.zobodat.at/pdf/Pica_10_1985_0128-0131.pdf']});
const jahr_=()=>rest?2026:mode==='hist'?hy:G?G.y:2026,lebteHier=k=>!EPOCHE[k]||EPOCHE[k].some(e=>jahr_()>=e[0]&&jahr_()<e[1]);
function epText(k){const e=EPTEXT[k];return e?`<h3>Seit wann hier?</h3><p>${e[0]}</p>${srcL([e[1]],1)}`:''}
/* Lufttemperatur: mit Uhrzeit aus dem Wetter, sonst Monatsmittel mit Tagesgang */
const grad=()=>!rest&&G&&mode==='sim'&&ui.unit<2?wetter().t:TM[gm()]+({T:6,D:1,N:-3})[zt_()];
/* Ab welcher Temperatur unterwegs. Wechselwarme Tiere erstarren unter etwa 10 Grad, Hummeln fliegen schon ab etwa 5. */
const WARM={erdhummel:5,sandbiene:10,holzbiene:12,hornisse:8,zitronenfalter:10,pfauenauge:10,grossfuchs:10,trauermantel:10,weinschwaermer:10,libelle:14,prachtlibelle:15,plattbauch:15,mantis:14,heupferd:12,sandschrecke:15,feldgrille:13,warzenbeisser:15,sandlauf:14,stierkaefer:3,sandohrwurm:10,
 eidechse:11,schlingnatter:12,ringelnatter:11,blindschleiche:9,moorfrosch:5,rotbauchunke:10,erdkroete:5,kammmolch:4,triops:10,igel:3,dachs:-3,waschbaer:-5,eichhoernchen:-8,zwergfledermaus:7,wasserfledermaus:7,fransenfledermaus:7,mausohr:7,abendsegler:7};
const warmAb=k=>WARM[k]!=null?WARM[k]:MAG[k]||FA[k]&&FA[k][2]==='klein'?13:-99;
/* Regen: 0 = verkriecht sich, über 1 = kommt erst recht heraus */
const REGEN={moorfrosch:1.7,erdkroete:2.2,kammmolch:2,rotbauchunke:1.4,blindschleiche:1.4,triops:1.5,igel:.8,eidechse:0,schlingnatter:.3,ringelnatter:.4,bussard:.1,seeadler:.3,rotmilan:.15,baumfalke:.2,weissstorch:.7,heidelerche:.4,ziegenmelker:.2,kauz:.4,eichhoernchen:.35};
const regnet=()=>!!scene.fall,wetterF=k=>{if(grad()<warmAb(k))return 0;if(!regnet())return 1;if(REGEN[k]!=null)return REGEN[k];const v=(FA[k]||[])[2];return v==='klein'||v==='falter'||v==='flatter'&&MAG[k]||v==='jagd'?0:1};
/* Ein Faktor für alles: 0 heißt, die Art ist jetzt nicht hier */
const ecoF=k=>lebteHier(k)?wetterF(k):0,wtKey=()=>Math.round(grad())+(scene.fall||'')+Math.floor(jahr_());
/* Beute hält Abstand: Taucht der eine auf, ist der andere nicht zugleich in der Nähe */
const FEIND={wolf:'reh damwild sau hase kaninchen fuchs dachs graugans biber waschbaer hermelin',fuchs:'hase kaninchen graugans kiebitz bekassine igel wiedehopf heidelerche steinschmaetzer brachpieper star wendehals hermelin',hermelin:'kaninchen heidelerche steinschmaetzer wiedehopf',baumfalke:'heidelerche rauchschwalbe star',rohrweihe:'kiebitz bekassine',seeadler:'graugans graureiher',kornweihe:'goldammer stieglitz',kauz:'zwergfledermaus',raubwuerger:'meise goldammer stieglitz',dachs:'igel',weissstorch:'moorfrosch rotbauchunke ringelnatter',graureiher:'moorfrosch rotbauchunke ringelnatter',schlingnatter:'eidechse'},FB={};
for(const f in FEIND)for(const b of FEIND[f].split(' ')){(FB[f]=FB[f]||{})[b]=1;(FB[b]=FB[b]||{})[f]=1}
const vertraegt=k=>{const b=FB[k];if(!b)return true;if(GA.some(g=>b[g.k]&&!g.fl))return false;if(b.wolf&&cam.pt)for(const h of herds)if(h.k===4&&Math.hypot(h.x-cam.pt.x,h.z-cam.pt.z)<350)return false;return true};
/* Herden nach Jahreszeit: Kraniche ziehen, Schafe stehen im Winter im Stall */
const herdeDa=k=>inM(gm(),k===5?[1,10]:k===3?[3,10]:[0,11]);
