// Journal des versions, affiché depuis l'accueil. À chaque mise à jour : ajouter une entrée EN HAUT de la liste.
'use strict';
const VERSIONS=[
{v:'0.12',d:'1er janvier 2027',t:'Drones et gymnaste',l:['Surprise pendant les feux : 320 drones dessinent dans le ciel, 12 dessins à collectionner','Autre surprise : une gymnaste te demande des photos de ses acrobaties','Trois nouvelles figures : salto arrière, équilibre en grand écart, saut groupé','Gymnaste et danseuse en haute définition, avec des articulations bien plus souples']},
{v:'0.11',d:'1er janvier 2027',t:'Retour à l’essentiel',l:['Le mode Mariage est retiré de l’accueil']},
{v:'0.10',d:'1er janvier 2027',t:'Reflex pro et nouveaux feux',l:['Plus de jetable : il n’y a que des reflex pro plein format','Un « Mode professionnel » dès l’accueil : tout est débloqué, sans chrono','Tous les feux d’artifice sont refaits : bombes plus grandes, traînes en braises, cœurs brillants','Trois nouvelles bombes : kamuro doré, mille fleurs et bombe fantôme','Le feu éclaire maintenant la ville, le ciel, la fumée et l’eau sur tes photos','Les trois premiers chapitres sont réécrits, avec neuf accessoires pro à gagner']},
{v:'0.9',d:'1er janvier 2027',t:'Versions et bêtas',l:['Le numéro de version s’affiche à l’accueil, avec l’historique des changements','La danseuse et le mariage sont marqués « Bêta » : ils vont encore évoluer']},
{v:'0.8',d:'1er janvier 2027',t:'Le grand mariage',l:['Un mariage entier en trois étapes de dix minutes : l’hôtel, la cérémonie, le vin d’honneur','Une musique d’ambiance pour le mariage','Un hybride plein format pour la danseuse','La visée suit ton doigt']},
{v:'0.7',d:'1er janvier 2027',t:'L’orage',l:['L’orage a sa propre carte à l’accueil','Six éclairs à collectionner']},
{v:'0.6',d:'1er janvier 2027',t:'La danseuse et le flash',l:['À l’accueil, tu choisis entre le feu d’artifice et la danseuse','Neuf figures à collectionner, au signal « Je suis prêt »','Un flash cobra réglable : manuel, E-TTL, zoom de tête, deuxième rideau']},
{v:'0.5',d:'1er janvier 2027',t:'Paliers et récompenses',l:['Des accessoires à gagner entre chaque boîtier','Une progression plus difficile','Le mode libre se débloque à la fin du dernier chapitre']},
{v:'0.4',d:'1er janvier 2027',t:'Mise en ligne',l:['Le jeu a son propre site','Un début de partie plus simple avec le jetable','Arrivée de la danseuse et du premier contrat de mariage']},
{v:'0.3',d:'1er janvier 2027',t:'Du jetable au boîtier pro',l:['Une carrière qui commence avec un appareil jetable','Développement des photos au labo','Des personnages plus réalistes','La chasse aux éclairs']},
{v:'0.2',d:'1er janvier 2027',t:'Contrats et lieux',l:['Des contrats et une boutique','Cinq lieux et la météo','Du public autour de toi']},
{v:'0.1',d:'1er janvier 2027',t:'Première version',l:['Des feux d’artifice aléatoires à photographier','De vrais sons de feux d’artifice','Tous les réglages d’un appareil photo']}];
(()=>{const $=i=>document.getElementById(i),e=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n;};
$('bVer').textContent='Version '+VERSIONS[0].v;
VERSIONS.forEach((v,i)=>{const d=e('details');d.open=i===0;const s=e('summary'),b=e('b','',v.v),t=e('span','',v.t);if(!i)t.append(e('i','','Actuelle'));t.append(e('small','',v.d));s.append(b,t);const u=e('ul');for(const x of v.l)u.append(e('li','',x));d.append(s,u);$('lVer').append(d);});
const voir=o=>{$('ver').hidden=!o;if(o)$('ver').scrollTop=0;};$('bVer').onclick=()=>voir(true);$('xVer').onclick=()=>voir(false);addEventListener('keydown',k=>{if(k.key==='Escape'&&!$('ver').hidden){k.stopImmediatePropagation();voir(false);}},true);})();
