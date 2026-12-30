/* Grille pédagogique de rapprochement, non validée psychométriquement. */
(function(root){
 'use strict';
 const PROFILES=[
  {id:'relationnel',name:'Manager relationnel',keys:['S','A'],description:'Vous privilégiez la représentation du service et les liens de coopération.'},
  {id:'politique',name:'Manager politique',keys:['P','N'],description:'Vous articulez la représentation des intérêts du service et la négociation.'},
  {id:'entrepreneur',name:'Manager entrepreneur',keys:['E','N'],description:'Vous privilégiez l’initiative et la construction d’accords pour transformer l’activité.'},
  {id:'organisateur',name:'Manager organisateur',keys:['T'],description:'Vous privilégiez l’arbitrage et l’allocation des ressources.'},
  {id:'operationnel',name:'Manager opérationnel',keys:['R'],description:'Vous privilégiez la régulation des perturbations et des tensions.'},
  {id:'equipe',name:'Manager d’équipe',keys:['L'],description:'Vous privilégiez l’animation et le développement des collaborateurs.'},
  {id:'expert',name:'Manager expert',keys:['O','P'],description:'Vous privilégiez l’observation de l’environnement et la parole experte.'},
  {id:'nouveau',name:'Manager en prise de fonction',keys:['A','O'],description:'Vous privilégiez la construction des relations et la découverte de l’environnement.'}
 ];
 const KEYS=['S','L','A','O','D','P','E','R','T','N'];
 const EPS=1e-10;
 function classify(scores){
  if(!scores || KEYS.some(k=>!Number.isFinite(scores[k]) || scores[k]<0))throw Error('Scores incomplets ou invalides');
  const norm=Math.sqrt(KEYS.reduce((a,k)=>a+scores[k]*scores[k],0));
  if(norm<EPS)return {status:'indetermine',primary:[],secondary:[],ranking:[],reason:'Aucune préférence mesurable.'};
  const ranking=PROFILES.map(p=>{
    const dot=p.keys.reduce((s,k)=>s+scores[k],0);
    const similarity=dot/(norm*Math.sqrt(p.keys.length));
    return {...p,similarity};
  }).sort((a,b)=>b.similarity-a.similarity || PROFILES.findIndex(p=>p.id===a.id)-PROFILES.findIndex(p=>p.id===b.id));
  const best=ranking[0].similarity;
  const primary=ranking.filter(p=>Math.abs(p.similarity-best)<EPS);
  const next=ranking.filter(p=>p.similarity<best-EPS);
  // Profil secondaire uniquement si la proximité est suffisamment forte et voisine du premier.
  const secondary=primary.length===1 && next.length && next[0].similarity>=0.48 && next[0].similarity>=best*0.85
   ? next.filter(p=>Math.abs(p.similarity-next[0].similarity)<EPS) : [];
  return {status:primary.length>1?'ex-aequo':'classe',primary,secondary,ranking,reason:primary.length>1?'Plusieurs profils sont à proximité exactement égale.':secondary.length?'Un profil secondaire suffisamment proche est également affiché.':'Un profil principal se détache.'};
 }
 root.MINTZBERG_PROFILES={profiles:PROFILES,classify};
})(typeof window!=='undefined'?window:globalThis);
