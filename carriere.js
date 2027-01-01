// Contrats, clients et matériel
'use strict';
const Carriere=(()=>{
const pk=a=>a[Math.random()*a.length|0];
const BOUT=[
 {id:'tele',n:'Télécommande filaire',p:40,d:'Déclenche sans toucher le boîtier. Fini les vibrations du doigt.'},
 {id:'batt',n:'Batterie de rechange',p:50,d:'Prend le relais toute seule quand la première est vide.'},
 {id:'nd',n:'Filtres gris ND8 et ND64',p:55,d:'Pour tenir des poses très longues sans cramer la ville.'},
 {id:'housse',n:'Pare-soleil et housse de pluie',p:65,d:'Trois fois moins de gouttes sur la lentille.'},
 {id:'cobra',n:'Flash cobra',p:120,d:'E-TTL, manuel de 1/1 à 1/64, zoom de tête, 2e rideau et haute vitesse.'},
 {id:'carbone',n:'Trépied carbone',p:140,d:'Encaisse les rafales de vent et la foule qui saute.'},
 {id:'stand28',n:'24-70 mm f/2,8',p:220,d:'Plus lumineux et net jusque dans les coins.'},
 {id:'ugc',n:'Ultra grand-angle 14 mm',p:240,d:'Ouvre la bague de focale jusqu’à 14 mm.'},
 {id:'zoom',n:'70-200 mm f/2,8',p:260,d:'Pour aller chercher la dentelle au cœur du feu.'},
 {id:'expert',n:'Boîtier expert',p:600,rep:14,d:'Bruit divisé par deux, 12 800 ISO, RAW plus souple.'},
 {id:'pro',n:'Boîtier plein format pro',p:1600,rep:26,d:'Le meilleur capteur : 25 600 ISO et des hautes lumières qui tiennent.'}];
// Les appareils de la carrière, du jetable au pro
const APP={
 jetable:{nom:'Jetable',fixe:{T:1/100,N:10,iso:800},D:5,f0:32,f1:32,ev:8,film:12,bruit:1.3,clip:2.4,mou:1,fl:34,tre:1,N:10,iso:800,gout:.4,look:'jetable',d:'Aucun réglage. Une molette, un flash, et l’espoir.'},
 compact:{nom:'Compact d’occasion',main:1,scenes:{Auto:{T:1/30,N:3.5,iso:800},Feux:{T:4,N:8,iso:100},Portrait:{T:1/2,N:4,iso:400,flash:1}},f0:35,f1:105,bruit:3,clip:1.5,mou:.6,fl:60,tre:1.2,N:3.5,iso:800,gout:.6,look:'compact',d:'Un zoom et un mode « feux d’artifice » sur trépied.'},
 argentique:{nom:'Reflex argentique',isoF:400,film:36,f0:28,f1:70,bruit:1.5,clip:14,mou:.3,fl:60,tre:1,N:2.8,iso:400,gout:.6,look:'argentique',d:'Vitesse, ouverture, pose B. Pellicule 400, aucun écran.'}};
// Accessoires gagnés palier après palier : chacun change vraiment l'appareil
const ACC={
 repere:{n:'Viseur à repères',d:'Des lignes dans le viseur pour placer le feu au bon endroit.',k:{grille:1}},
 film27:{n:'Pellicule 27 poses',d:'Plus de deux fois plus de photos par séance.',k:{film:27}},
 fine:{n:'Pellicule grain fin',d:'Deux fois moins de grain, des couleurs plus propres.',k:{bruit:.65}},
 mini:{n:'Mini-trépied',d:'L’appareil ne tremble plus : le mode Feux devient enfin net.',k:{main:0}},
 declo:{n:'Télécommande',d:'Tu déclenches sans toucher l’appareil. Plus aucune vibration.',k:{tele:1},mat:'tele'},
 comple:{n:'Complément téléobjectif',d:'Le zoom monte à 190 mm, pour entrer dans la dentelle du feu.',k:{f1:190}},
 cellule:{n:'Cellule à main',d:'L’aiguille d’exposition apparaît : tu sais avant de déclencher si c’est trop clair ou trop sombre.',k:{cellule:1}},
 trepied:{n:'Trépied lourd',d:'Trois fois plus stable, même dans les rafales.',k:{tre:.35}},
 gris:{n:'Filtres gris',d:'ND8 et ND64, dans le menu. Pour des poses très longues sans rien cramer.',k:{nd:1},mat:'nd'},
 cobra:{n:'Flash cobra',d:'Un vrai flash à réglages : E-TTL ou manuel de 1/1 à 1/64, zoom de tête, 2e rideau, haute vitesse.',k:{cob:1},mat:'cobra'}};
const equiper=(a,acq=[])=>{const K={...APP[a]};for(const x of acq)if(EQ[a].includes(x))Object.assign(K,ACC[x].k);return K;};
const EQ={jetable:['repere','film27','fine'],compact:['mini','declo','comple'],argentique:['cellule','trepied','gris','cobra']};
const LOOK={jetable:{uSat:.92,uCon:.5,uFade:.42,uTo:[.02,.034,.03],uTh:[.05,.015,-.05],uK:5200},compact:{uSat:1.3,uCon:.5,uFade:0,uTo:[0,.005,.02],uTh:[.01,.005,0],uK:4300},argentique:{uSat:1.06,uCon:.46,uFade:.16,uTo:[-.012,.018,.03],uTh:[.045,.018,-.03],uK:4500}};
const CHAP=[
 {t:'Le réveillon du village',app:'jetable',li:'montagne',met:'clair',dur:210,prog:'fete',theme:'nouvelan',min:60,cr:[],paie:0,men:[],fin:'',pal:[
  {n:'Le premier éclat',min:60,cr:[],vert:1,gain:'repere',men:['Bonsoir ! Joli jetable. Moi c’est Marcel, je photographie les feux depuis quarante ans.'],fin:'Il y a un œil, là. Tiens, avec ces repères tu cadreras mieux.'},
  {n:'Deux d’un coup',min:70,cr:[['duo']],vert:1,gain:'film27',men:['Une bombe, c’est bien. Deux ensemble, c’est une photo.'],fin:'Tu vois venir les choses. Voilà une vraie pellicule, ne la gâche pas.'},
  {n:'Sans filet',min:72,cr:[['rep','clocher']],gain:'fine',men:['Maintenant, plus de lumière verte. C’est toi qui sens le moment.'],fin:'Le clocher, le feu, et personne pour te souffler. Bravo.'},
  {n:'La série parfaite',min:72,serie:3,cr:[],gain:'compact',men:['Une bonne photo, c’est peut-être un coup de chance. Trois sur la même pellicule, c’est un photographe.'],fin:'Trois sur trois. Ce compact dormait dans mon tiroir, il est à toi.'}]},
 {t:'14 Juillet à la plage',app:'compact',li:'mer',met:'clair',dur:240,prog:'fete',theme:'juillet',min:72,cr:[],paie:30,men:[],fin:'',pal:[
  {n:'À main levée',min:80,cr:[['main']],gain:'mini',men:['Un vrai appareil ! Mais tu n’as pas de trépied : reste en mode Auto, il fige le feu avant que ta main tremble.'],fin:'Net, sans trépied. Tu as gagné le droit d’en avoir un.'},
  {n:'Le temps qui coule',min:85,cr:[['pose4'],['trio']],gain:'declo',men:['Passe en mode Feux : il garde l’œil ouvert quatre secondes, et les points deviennent des traînées.'],fin:'Tu as compris le temps de pose. Prends ça, tu ne le feras plus trembler.'},
  {n:'La dentelle',min:74,cr:[['serre']],li:'quai',gain:'comple',men:['De loin, tout le monde sait faire. Zoome, et montre-moi le cœur du feu.'],fin:'On dirait de la broderie. Avec ça, tu iras encore plus près.'},
  {n:'Trois tirages pour l’expo',min:85,serie:3,cr:[['rep','roue']],gain:'argentique',men:['J’expose samedi. Il me faut trois photos de toi, toutes avec la grande roue.'],fin:'Elles sont au mur, à côté des miennes. Tu es prêt pour mon vieux reflex.'}]},
 {t:'Le reflex de Marcel',app:'argentique',li:'quai',met:'mouille',dur:360,prog:'soiree',d1:60,theme:'classique',min:78,cr:[],paie:60,men:[],fin:'',pal:[
  {n:'À l’aveugle',min:86,cr:[['solo']],dur:270,prog:'fete',gain:'cellule',men:['Il est à moi depuis trente ans, alors doucement. L’ouverture dose le feu, la durée dose la ville.','Commence à f/16 et 4 secondes, mise au point sur l’infini, horizon droit.'],fin:'Sans écran ni cellule. Tiens, tu n’auras plus à deviner.'},
  {n:'Le double feu',min:84,cr:[['rep','roue'],['reflet']],dur:270,prog:'fete',gain:'trepied',men:['Le quai est mouillé. Accroupis-toi, et tu auras deux feux pour le prix d’un.'],fin:'Le haut et le bas se répondent. Ton trépied va durer trente ans, lui aussi.'},
  {n:'La ville qui respire',min:86,cr:[['long'],['duo']],li:'pont',dur:270,prog:'fete',gain:'gris',men:['Pose longtemps. Laisse la ville se dessiner, mais ne laisse pas le feu cramer.'],fin:'Tu tiens la lumière des deux mains. Ces filtres t’emmèneront plus loin.'},
  {n:'Deux visages',min:82,cr:[['portrait']],dur:300,prog:'fete',gain:'cobra',men:['Un couple va te demander une photo. Dis oui. Le flash pour eux, l’ouverture pour le feu.'],fin:'Ils sont nets et le ciel aussi. Prends mon flash, je ne fais plus de portraits.'},
  {n:'Le tirage d’une vie',min:88,serie:3,cr:[['rep','roue'],['duo']],dur:360,prog:'soiree',d1:60,gain:'num',men:['Grand spectacle ce soir, une seule pellicule. Il me faut trois photos que je signerais.'],fin:'Celles-là, je les aurais signées. Achète-toi un numérique, les clients vont appeler.'}]},
 {t:'Chasseur d’éclairs',li:'orage',met:'clair',dur:360,prog:'orage',min:70,cr:[['foudre'],['rep','phare']],paie:120,men:['Ce soir, pas d’artificier. C’est le ciel qui tire, et il ne prévient pas.','N’essaie pas de réagir, tu seras toujours en retard. Ouvre, attends, et laisse l’éclair se dessiner tout seul.','Commence à f/8, 200 ISO, 10 secondes. Et en vrai, on fait ça depuis un abri, jamais au bord d’une falaise.'],fin:'La foudre et le phare dans la même image. Là, tu m’impressionnes.'},
 {t:'Le mariage de Camille et Jules',li:'mer',met:'clair',dur:420,prog:'soiree',d1:100,theme:'classique',mar:1,min:0,cr:[['visages'],['fond'],['robe']],paie:300,men:['Mon ami Stéphane organise un mariage ce soir. Son photographe l’a lâché, j’ai donné ton nom.','Le flash éclaire les visages. L’ouverture et les ISO règlent le feu derrière. Dose les deux.','Quatre poses, quatre photos réussies. Ils n’ont qu’une nuit, alors ne les déçois pas.'],fin:'Ils ont pleuré en ouvrant l’album. Un photographe qui sait doser un flash, c’est rare.'},
 {t:'Le duel des toits',li:'toit',met:'vent',dur:600,prog:'soiree',d1:300,theme:'classique',min:75,rival:80,besoin:3,cr:[['h'],['rep','tour'],['trio']],paie:260,men:['Tu vois le type au gilet ? Bruno. Il vend aux mêmes clients que toi.','Il est rapide, mais il cadre toujours pareil. Trouve un autre angle.'],fin:'Bruno a rangé son trépied sans un mot. Ça, c’est un compliment.'},
 {t:'Le Nouvel An de la ville',li:'pont',met:'brume',dur:600,prog:'soiree',d1:240,theme:'nouvelan',min:80,rival:86,besoin:6,cr:[['v'],['rep','arches'],['portrait']],paie:420,men:['La mairie t’a choisi, toi. Toute la ville verra cette photo demain matin.','La brume avale le feu : ouvre un peu plus que d’habitude.'],fin:'Elle est sur tous les arrêts de bus. Je suis passé devant trois fois.'},
 {t:'Concours international',li:'quai',met:'bruine',dur:600,prog:'soiree',d1:240,theme:'ete',min:90,rival:92,besoin:10,cr:[['rep','pont'],['reflet'],['trio'],['bruit']],paie:1000,men:['Je n’ai plus rien à t’apprendre. Ce soir, je suis seulement venu regarder.'],fin:'Première place. Tu te souviens du jetable ?'}];
const SPE={portrait:{n:'Portraitiste',f:m=>m.portrait>1||m.danse},paysage:{n:'Paysagiste',f:m=>m.sujets.length&&m.hor>.1},detail:{n:'Chasseur de détail',f:m=>m.f>=60},retro:{n:'Âme argentique',f:m=>!!m.film}};
const PRO={bruit:.55,clip:8,iso:25600,N:2.8,f0:14,f1:200,mou:0,tre:.45,tele:1,nd:1,cob:1,fl:260,gout:.5,bat:0,nom:'Plein format pro'};
// Le boîtier de la danseuse : un hybride haut de gamme, tout débloqué
const HYB={...PRO,hyb:1,bruit:.42,clip:10,iso:51200,tre:.3,gout:.3,bat:1,nom:'Hybride plein format'};
function kit(m){const h=x=>m.includes(x);return{bruit:h('pro')?.5:h('expert')?1:2.1,clip:h('pro')?9:h('expert')?6:3.2,iso:h('pro')?25600:h('expert')?12800:3200,N:h('stand28')?2.8:4,f0:h('ugc')?14:24,f1:h('zoom')?200:70,mou:h('stand28')?0:.45,tre:h('carbone')?.35:1.3,tele:h('tele'),nd:h('nd'),cob:h('cobra')?1:0,fl:60,gout:h('housse')?.33:1,bat:h('batt')?2:1,nom:h('pro')?'Plein format pro':h('expert')?'Boîtier expert':'Vieux reflex'};}
const F={saule:'un saule doré',coeur:'un cœur rouge',palmier:'un palmier',crossette:'une crossette en croix',chrysantheme:'un chrysanthème',anneau:'un anneau',dahlia:'un dahlia'};
const REP={roue:'la grande roue',pont:'le pont suspendu',phare:'le phare',tour:'la grande tour',arches:'le pont aux arches',clocher:'le clocher'};
// Le mariage : un organisateur t'engage, tu rends un album de quatre photos
const POSES={cote:'Côte à côte',front:'Front contre front',renverse:'Le renversé',bouquet:'Le bouquet'};
const MARIAGE=[{cl:'Stéphane, organisateur de mariages',mot:'Camille et Jules se marient samedi. Le feu part derrière eux, et il me faut quelqu’un qui sache doser un flash.',li:'mer',met:'clair',heure:'bleue',d1:100,dur:420,prog:'soiree',mar:1,cr:[['visages'],['fond'],['robe']],paie:480},{cl:'Inès et Malo',mot:'On avait prévu un feu. On aura un orage. On veut la photo quand même, et on la veut avec la foudre.',li:'orage',met:'clair',heure:'bleue',d1:100,dur:420,prog:'orage',mar:1,cr:[['visages'],['fond'],['robe'],['foudre']],paie:720}];
const C={
 duo:{t:()=>'Au moins deux bombes ensemble',f:m=>m.nb>=2},main:{t:()=>'Instant figé à main levée, mode Auto',f:m=>m.T<=.1&&m.nb>0},pose4:{t:()=>'Mode Feux, pose de 4 secondes',f:m=>m.T>=3.5},
 visages:{t:()=>'Les visages des mariés nets et bien éclairés au flash',f:m=>m.mar?.visages},fond:{t:()=>'Le ciel lisible derrière eux, ni noir ni cramé',f:m=>m.mar?.fond},robe:{t:()=>'La robe blanche garde ses détails',f:m=>m.mar?.robe},
 foudre:{t:()=>'Un éclair qui touche le sol',f:m=>m.types.some(k=>k==='foudre'||k==='ramifie')},deuxe:{t:()=>'Deux éclairs sur la même image',f:m=>m.types.filter(k=>k!=='interne').length>=2},arai:{t:()=>'Un éclair araignée dans les nuages',f:m=>m.types.includes('araignee')},
 v:{t:()=>'Photo verticale',f:m=>m.vert},h:{t:()=>'Photo horizontale',f:m=>!m.vert},
 feu:{t:a=>F[a][0].toUpperCase()+F[a].slice(1)+' en entier',f:(m,a)=>m.list.some(e=>e.ev.type===a&&e.ent&&e.part>.4)},
 rep:{t:a=>REP[a][0].toUpperCase()+REP[a].slice(1)+' dans le cadre',f:(m,a)=>m.sujets.includes(a)},
 reflet:{t:()=>'Le reflet dans l’eau bien visible',f:m=>m.hor>.17&&m.ref>9},
 trio:{t:()=>'Au moins trois bombes ensemble',f:m=>m.nb>=3},solo:{t:()=>'Une seule bombe, rien autour',f:m=>m.nb===1},
 bruit:{t:()=>'Pas de grain : 400 ISO maximum',f:m=>m.iso<=400},fige:{t:()=>'Instant figé, 1/60 s ou plus rapide',f:m=>m.T<=1/59&&m.vis>.002},
 foule:{t:()=>'Le public au premier plan',f:m=>m.gens>=3},danse:{t:()=>'La danseuse en entier devant le feu',f:m=>m.danse},bille:{t:()=>'Le feu à l’envers dans la boule de cristal',f:m=>m.bille},vide:{t:()=>'Personne dans le cadre',f:m=>m.gens===0},
 bas:{t:()=>'Prise de vue accroupie',f:m=>m.acc},serre:{t:()=>'Détail serré, 60 mm ou plus',f:m=>m.f>=60},
 portrait:{t:()=>'Le couple du quai, net et bien éclairé, devant le feu',f:m=>m.portrait>1},
 long:{t:()=>'Ville bien lumineuse, pose de 6 s ou plus',f:m=>m.T>=6&&m.ville>34}};
const CL=[['Office de tourisme','Il nous faut l’affiche de l’été prochain.'],['Magazine Nuits & Lumières','On a une double page à remplir, surprends-nous.'],['Éditeur de cartes postales','Simple, lisible, et que ça donne envie d’envoyer la carte.'],['La mairie','C’est pour le bulletin municipal, le maire regardera de près.'],['L’hôtel du port','On la tire en grand pour le hall d’entrée.'],['L’artificier','Montre mon travail, pas juste de la fumée.'],['Une agence de voyages','Nos clients doivent réserver rien qu’en la voyant.'],['Un fabricant de puzzles','Mille pièces, donc du détail partout.'],['Un groupe de rock','C’est la pochette de notre prochain disque.']];
const LR={quai:['roue','pont'],mer:['roue','phare'],toit:['roue','tour'],pont:['arches'],montagne:['clocher']},NM={clair:'ciel clair',mouille:'quai mouillé',bruine:'bruine',brume:'brume',vent:'vent fort',neige:'neige'};
function offre(rep,mat,fid={}){if(Math.random()<.2){const c=pk([['Météo Magazine','On boucle le numéro orages demain matin.'],['Assurances du littoral','Oui, c’est bien pour une publicité.'],['Un groupe de metal','Plus c’est violent, mieux c’est.']]),x=[['foudre'],['rep','phare'],['deuxe'],['arai'],['bruit']].sort(()=>Math.random()-.5).slice(0,2+(rep>4));return{cl:c[0],mot:c[1],li:'orage',met:pk(['clair','clair','bruine']),prog:'orage',rival:0,fid:fid[c[0]]||0,cr:[[Math.random()<.5?'v':'h'],...x],paie:Math.round((110+x.length*30+rep*3)/5)*5};}const niv=Math.min(5,1+(rep/3|0)),li=pk(['quai','quai','mer','toit','pont','montagne'].slice(0,2+niv)),met=li==='montagne'?pk(['clair','neige','brume']):pk(niv<2?['clair','clair','mouille']:['clair','mouille','bruine','brume','vent']);
 const pool=['feu','feu','rep','trio','solo','bruit','foule','bas','long','portrait','danse','vide'];if(li!=='toit'&&li!=='montagne')pool.push('reflet','reflet');if(mat.includes('zoom')||niv>1)pool.push('serre');if(niv>1)pool.push('fige');
 const cr=[[Math.random()<.5?'v':'h']],nb=Math.min(4,2+(niv>1)+(niv>3)),in_=(...k)=>cr.some(c=>k.includes(c[0]));while(cr.length<nb+1){const k=pk(pool);if(in_(k))continue;if(['trio','solo'].includes(k)&&in_('trio','solo'))continue;if(['foule','vide','portrait','danse'].includes(k)&&in_('foule','vide','portrait','danse'))continue;if(k==='serre'&&in_('reflet','foule','rep','long','bas','portrait','vide'))continue;if(in_('serre')&&['reflet','foule','rep','long','bas','portrait','vide'].includes(k))continue;if(k==='fige'&&in_('bruit','long','portrait'))continue;if(['bruit','long','portrait'].includes(k)&&in_('fige'))continue;if(k==='solo'&&in_('long'))continue;if(k==='vide'&&in_('reflet'))continue;if(k==='reflet'&&in_('vide'))continue;if(['portrait'].includes(k)&&in_('bas'))continue;
  cr.push(k==='feu'?[k,pk(Object.keys(F))]:k==='rep'?[k,pk(LR[li])]:[k]);}
 const c=pk(CL),fi=fid[c[0]]||0,duel=Math.random()<.4;return{rival:duel?50+Math.min(28,rep*2)+(Math.random()*12|0):0,fid:fi,cl:c[0],mot:c[1],li,met,cr,paie:Math.round((55+nb*28+niv*14+(['bruine','vent','neige'].includes(met)?25:0)+(in_('portrait','fige','serre','danse')?25:0)+(duel?40:0))*(1+Math.min(3,Math.max(0,fi))*.12)/5)*5};}
const txt=c=>C[c[0]].t(c[1]),ok=(c,m)=>!!C[c[0]].f(m,c[1]);
function verdict(o,ph){const n=ph.crit.filter(Boolean).length,t=ph.crit.length,r=n/t,q=ph.note;const sc=q*(.5+.5*r),bat=o.rival&&sc<o.rival*.86;const ok=r>=.5&&q>=42&&!bat;let pay=ok?Math.round(o.paie*(.35+.65*r)*Math.min(1.25,.35+q/110)/5)*5:0;const par=r===1&&q>=75;if(par)pay+=Math.round(o.paie*.2/5)*5;
 return{pay,ok,rep:par?2:ok?1:-1,bat,mot:bat?'Bruno nous a livré mieux ce soir. Ce sera pour une prochaine fois.':par?pk(['Exactement ce qu’on voulait. On te rappelle.','Parfait. Ajoute un pourboire, tu l’as mérité.','On ne change rien, elle part à l’impression.']):ok?(r<1?'On la prend, mais il manquait quelque chose au cahier des charges.':'Le compte y est. La prochaine fois, soigne la technique.'):(q<45?'Désolé, techniquement ce n’est pas publiable.':'Jolie photo, mais ce n’est pas du tout ce qu’on avait demandé.')};}
return{ACC,EQ,equiper,MARIAGE,POSES,APP,LOOK,CHAP,SPE,BOUT,PRO,HYB,kit,offre,txt,ok,verdict,NM,LR};
})();
