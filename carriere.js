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
 {id:'ugc',n:'Ultra grand-angle 14 mm',p:240,d:'Ouvre la bague de focale jusqu’à 14 mm.'},
 {id:'zoom',n:'70-200 mm f/2,8',p:260,d:'Pour aller chercher la dentelle au cœur du feu.'},
 {id:'pro',n:'Boîtier pro haute sensibilité',p:1600,rep:20,d:'Encore moins de bruit, 25 600 ISO et des hautes lumières qui tiennent.'}];
// Récompenses des paliers : du vrai matériel, utilisable partout
const ACC={
 declo:{n:'Télécommande filaire',d:'Tu déclenches sans toucher le boîtier. Plus aucune vibration.',mat:'tele'},
 trepied:{n:'Trépied carbone',d:'Il encaisse les rafales de vent et la foule qui saute.',mat:'carbone'},
 comple:{n:'70-200 mm f/2,8',d:'La focale monte à 200 mm, pour entrer dans la dentelle du feu.',mat:'zoom'},
 gris:{n:'Filtres gris',d:'ND8 et ND64, dans le menu. Pour des poses très longues sans rien cramer.',mat:'nd'},
 housse:{n:'Housse de pluie',d:'Trois fois moins de gouttes sur la lentille.',mat:'housse'},
 cobra:{n:'Flash cobra',d:'E-TTL ou manuel de 1/1 à 1/64, zoom de tête, 2e rideau, haute vitesse.',mat:'cobra'},
 batt:{n:'Batterie de rechange',d:'Elle prend le relais toute seule quand la première est vide.',mat:'batt'},
 ugc:{n:'Ultra grand-angle 14 mm',d:'Toute la ville et tout le feu, dans une seule image.',mat:'ugc'},
 top:{n:'Boîtier pro haute sensibilité',d:'Le meilleur capteur : 25 600 ISO, et des hautes lumières qui tiennent.',mat:'pro',cam:1}};
const LOOK={};
const CHAP=[
 {t:'Le réveillon du village',li:'montagne',met:'clair',dur:240,prog:'fete',theme:'nouvelan',min:60,cr:[],paie:0,men:[],fin:'',pal:[
  {n:'Le premier éclat',min:60,cr:[],vert:1,gain:'declo',men:['Bonsoir ! Beau boîtier. Moi c’est Marcel, je photographie les feux depuis quarante ans.','J’ai tout réglé pour toi : 4 secondes, f/11, 100 ISO. Tu n’as qu’à sentir le moment.'],fin:'Il y a un œil, là. Tiens, avec ça tu ne feras plus trembler le boîtier.'},
  {n:'Deux d’un coup',min:75,cr:[['duo']],vert:1,gain:'trepied',men:['Une bombe, c’est bien. Deux ensemble, c’est une photo.'],fin:'Tu vois venir les choses. Voilà un trépied qui te suivra longtemps.'},
  {n:'La série parfaite',min:80,serie:3,cr:[['rep','clocher']],gain:'comple',men:['Plus de bouton vert. Une bonne photo, c’est peut-être un coup de chance. Trois, c’est un photographe.'],fin:'Le clocher, le feu, et personne pour te souffler. Ce zoom est à toi.'}]},
 {t:'14 Juillet à la plage',li:'mer',met:'clair',dur:270,prog:'fete',theme:'juillet',min:72,cr:[],paie:30,men:[],fin:'',pal:[
  {n:'L’instant figé',min:60,cr:[['fige']],gain:'gris',men:['Ce soir, on arrête le temps. Passe à 1/60, ouvre à f/2,8 et monte à 3200 ISO.','Chaque étoile devient un point. Déclenche quand la boule est bien ronde.'],fin:'Net comme un coup de ciseaux. Ces filtres, c’est pour faire l’inverse.'},
  {n:'Le temps qui coule',min:80,cr:[['long'],['trio']],gain:'housse',men:['Maintenant, laisse couler. Six secondes ou plus : les points deviennent des traînées, et la ville s’allume.'],fin:'Tu tiens la lumière des deux mains. Et la pluie ne t’arrêtera plus.'},
  {n:'La dentelle',min:74,cr:[['serre']],li:'quai',gain:'cobra',men:['De loin, tout le monde sait faire. Zoome à 60 mm ou plus, et montre-moi le cœur du feu.'],fin:'On dirait de la broderie. Prends mon flash, je ne fais plus de portraits.'}]},
 {t:'Les nuits du quai',li:'quai',met:'mouille',dur:300,prog:'fete',theme:'classique',min:78,cr:[],paie:60,men:[],fin:'',pal:[
  {n:'Le double feu',min:84,cr:[['rep','roue'],['reflet']],gain:'batt',men:['Le quai est mouillé. Accroupis-toi, et tu auras deux feux pour le prix d’un.'],fin:'Le haut et le bas se répondent. Avec ça, tu tiendras toute la nuit.'},
  {n:'Deux visages',min:80,cr:[['portrait']],gain:'ugc',men:['Un couple va te demander une photo. Dis oui. Le flash pour eux, l’ouverture pour le feu.'],fin:'Ils sont nets, et le ciel aussi. Il te manquait un très grand-angle, le voilà.'},
  {n:'Le tirage d’une vie',min:88,serie:3,cr:[['rep','roue'],['duo']],dur:360,prog:'soiree',d1:60,gain:'top',men:['Grand spectacle ce soir. Il me faut trois photos que je signerais.'],fin:'Celles-là, je les aurais signées. Ce boîtier t’attendait. Et les clients vont appeler.'}]},
 {t:'Chasseur d’éclairs',li:'orage',met:'clair',dur:360,prog:'orage',min:70,cr:[['foudre'],['rep','phare']],paie:120,men:['Ce soir, pas d’artificier. C’est le ciel qui tire, et il ne prévient pas.','N’essaie pas de réagir, tu seras toujours en retard. Ouvre, attends, et laisse l’éclair se dessiner tout seul.','Commence à f/8, 200 ISO, 10 secondes. Et en vrai, on fait ça depuis un abri, jamais au bord d’une falaise.'],fin:'La foudre et le phare dans la même image. Là, tu m’impressionnes.'},
 {t:'Le mariage de Camille et Jules',li:'mer',met:'clair',dur:420,prog:'soiree',d1:100,theme:'classique',mar:1,min:0,cr:[['visages'],['fond'],['robe']],paie:300,men:['Mon ami Stéphane organise un mariage ce soir. Son photographe l’a lâché, j’ai donné ton nom.','Le flash éclaire les visages. L’ouverture et les ISO règlent le feu derrière. Dose les deux.','Quatre poses, quatre photos réussies. Ils n’ont qu’une nuit, alors ne les déçois pas.'],fin:'Ils ont pleuré en ouvrant l’album. Un photographe qui sait doser un flash, c’est rare.'},
 {t:'Le duel des toits',li:'toit',met:'vent',dur:600,prog:'soiree',d1:300,theme:'classique',min:75,rival:80,besoin:3,cr:[['h'],['rep','tour'],['trio']],paie:260,men:['Tu vois le type au gilet ? Bruno. Il vend aux mêmes clients que toi.','Il est rapide, mais il cadre toujours pareil. Trouve un autre angle.'],fin:'Bruno a rangé son trépied sans un mot. Ça, c’est un compliment.'},
 {t:'Le Nouvel An de la ville',li:'pont',met:'brume',dur:600,prog:'soiree',d1:240,theme:'nouvelan',min:80,rival:86,besoin:6,cr:[['v'],['rep','arches'],['portrait']],paie:420,men:['La mairie t’a choisi, toi. Toute la ville verra cette photo demain matin.','La brume avale le feu : ouvre un peu plus que d’habitude.'],fin:'Elle est sur tous les arrêts de bus. Je suis passé devant trois fois.'},
 {t:'Concours international',li:'quai',met:'bruine',dur:600,prog:'soiree',d1:240,theme:'ete',min:90,rival:92,besoin:10,cr:[['rep','pont'],['reflet'],['trio'],['bruit']],paie:1000,men:['Je n’ai plus rien à t’apprendre. Ce soir, je suis seulement venu regarder.'],fin:'Première place. Tu te souviens de ta première photo, au village ?'}];
const SPE={portrait:{n:'Portraitiste',f:m=>m.portrait>1||m.danse},paysage:{n:'Paysagiste',f:m=>m.sujets.length&&m.hor>.1},detail:{n:'Chasseur de détail',f:m=>m.f>=60}};
const PRO={bruit:.55,clip:8,iso:25600,N:2.8,f0:14,f1:200,mou:0,tre:.45,tele:1,nd:1,cob:1,fl:260,gout:.5,bat:0,nom:'Plein format pro'};
// Le boîtier de la danseuse : un hybride haut de gamme, tout débloqué
const HYB={...PRO,hyb:1,bruit:.42,clip:10,iso:51200,tre:.3,gout:.3,bat:1,nom:'Hybride plein format'};
// Le reflex pro du départ : plein format, 24-70 mm f/2,8. Le reste s'ajoute avec le matériel
function kit(m){const h=x=>m.includes(x),T=h('pro');return{bruit:T?.45:.75,clip:T?9:7,iso:T?25600:12800,N:2.8,f0:h('ugc')?14:24,f1:h('zoom')?200:70,mou:0,tre:h('carbone')?.35:1.1,tele:h('tele')?1:0,nd:h('nd'),cob:h('cobra')?1:0,fl:200,gout:h('housse')?.33:1,bat:h('batt')?2:1,nom:T?'Reflex pro haute sensibilité':'Reflex pro plein format'};}
const F={saule:'un saule doré',coeur:'un cœur rouge',palmier:'un palmier',crossette:'une crossette en croix',chrysantheme:'un chrysanthème',anneau:'un anneau',dahlia:'un dahlia'};
const REP={roue:'la grande roue',pont:'le pont suspendu',phare:'le phare',tour:'la grande tour',arches:'le pont aux arches',clocher:'le clocher'};
// Le mariage : un organisateur t'engage, tu rends un album de quatre photos
const POSES={cote:'Côte à côte',front:'Front contre front',renverse:'Le renversé',bouquet:'Le bouquet'};
const MARIAGE=[{cl:'Stéphane, organisateur de mariages',mot:'Camille et Jules se marient samedi. Le feu part derrière eux, et il me faut quelqu’un qui sache doser un flash.',li:'mer',met:'clair',heure:'bleue',d1:100,dur:420,prog:'soiree',mar:1,cr:[['visages'],['fond'],['robe']],paie:480},{cl:'Inès et Malo',mot:'On avait prévu un feu. On aura un orage. On veut la photo quand même, et on la veut avec la foudre.',li:'orage',met:'clair',heure:'bleue',d1:100,dur:420,prog:'orage',mar:1,cr:[['visages'],['fond'],['robe'],['foudre']],paie:720}];
const C={
 duo:{t:()=>'Au moins deux bombes ensemble',f:m=>m.nb>=2},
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
return{ACC,MARIAGE,POSES,LOOK,CHAP,SPE,BOUT,PRO,HYB,kit,offre,txt,ok,verdict,NM,LR};
})();
