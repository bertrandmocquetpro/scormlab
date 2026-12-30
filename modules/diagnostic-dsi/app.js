(() => {
  'use strict';
  const questions = window.QUESTIONS;
  const roles = {
    S:{name:'Cadre symbole',lines:['Cadre symbole'],group:0,meaning:'Incarner le service et ses engagements lors de moments institutionnels.',practice:'Prévoir un temps de représentation ou de reconnaissance collective lors d’un prochain projet.'},
    L:{name:'Leader',lines:['Leader'],group:0,meaning:'Accompagner, motiver et développer l’autonomie des collaborateurs.',practice:'Planifier un entretien d’accompagnement centré sur les objectifs et le développement d’un agent.'},
    A:{name:'Agent de liaison',lines:['Agent de','liaison'],group:0,meaning:'Entretenir les liens de coopération au-delà des frontières de l’équipe.',practice:'Identifier deux interlocuteurs métiers ou de composantes et organiser un échange régulier.'},
    O:{name:'Observateur actif',lines:['Observateur actif'],group:1,meaning:'Recueillir et analyser des informations utiles pour comprendre l’environnement de travail.',practice:'Avant un prochain arbitrage, croiser des indicateurs de service, des retours d’usagers et des observations terrain.'},
    D:{name:'Diffuseur d’informations',lines:['Diffuseur','d’informations'],group:1,meaning:'Transformer les informations disponibles en repères opérationnels pour les collaborateurs.',practice:'Organiser un bref partage structuré des décisions, consignes et informations utiles à l’équipe.'},
    P:{name:'Porte-parole',lines:['Porte-parole'],group:1,meaning:'Communiquer les besoins, les résultats et les contraintes du service à ses interlocuteurs.',practice:'Préparer un point de situation argumenté pour la hiérarchie, associant résultats, difficultés et besoins.'},
    E:{name:'Entrepreneur',lines:['Entrepreneur'],group:2,meaning:'Initier des transformations et expérimenter de nouvelles manières de rendre le service.',practice:'Proposer une expérimentation limitée avec un résultat attendu et un temps de retour d’expérience.'},
    R:{name:'Régulateur',lines:['Régulateur'],group:2,meaning:'Traiter les tensions, perturbations et désaccords qui fragilisent l’activité collective.',practice:'Préparer une situation de régulation en distinguant les faits, les désaccords et les besoins des acteurs.'},
    T:{name:'Répartiteur de ressources',lines:['Répartiteur','de ressources'],group:2,meaning:'Arbitrer et organiser le temps, les compétences, les budgets ou les moyens disponibles.',practice:'Rendre explicite un prochain arbitrage de capacité à l’aide de critères de criticité et de charge.'},
    N:{name:'Négociateur',lines:['Négociateur'],group:2,meaning:'Construire des accords et des engagements réciproques lorsque les intérêts divergent.',practice:'Préparer une négociation avec un commanditaire en distinguant les objectifs, marges de manœuvre et concessions possibles.'}
  };
  const groups = [
    {name:'Rôles interpersonnels',className:'inter',keys:['S','A','L'],description:'Incarner le service, accompagner les personnes et entretenir les liens de coopération.'},
    {name:'Rôles liés à l’information',className:'info',keys:['O','P','D'],description:'Comprendre l’environnement, partager l’information et porter la parole du service.'},
    {name:'Rôles décisionnels',className:'dec',keys:['E','R','T','N'],description:'Faire évoluer l’activité, traiter les perturbations, arbitrer et négocier.'}
  ];
  const app = document.getElementById('app'), saveStatus = document.getElementById('saveStatus');
  const storageKey='mintzberg-dsi-universitaire-v1';
  const startedAt=Date.now();
  let api=null, active=false, mode='standalone', ended=false, saved=true, readError=false, storageAvailable=true;
  const emptyState=()=>({v:1,a:Array(40).fill(null),i:0,b:false,c:false});
  const validState=(x)=>x && x.v===1 && Array.isArray(x.a) && x.a.length===40 && x.a.every(n=>n===null||Number.isInteger(n)&&n>=0&&n<=3) &&
    Number.isInteger(x.i)&&x.i>=0&&x.i<40 && typeof x.b==='boolean' && typeof x.c==='boolean' && (!x.c||x.a.every(n=>n!==null));
  let state=emptyState(), screen='intro', review=false;
  const escapeHTML=(v)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function locateAPI() {
    function scan(w) { let hops=0; while(w && hops++<50) {try {if(w.API && typeof w.API.LMSInitialize==='function')return w.API; if(w.parent===w)break;w=w.parent;}catch(e){break;}}return null; }
    let found=scan(window);
    if(!found){try{if(window.opener)found=scan(window.opener);}catch(e){}}
    return found;
  }
  function scormTrue(x){return x===true || String(x).toLowerCase()==='true';}
  function call(method,...args){try{return api[method](...args);}catch(e){return null;}}
  function get(name){return call('LMSGetValue',name);}
  function set(name,value){return scormTrue(call('LMSSetValue',name,String(value)));}
  function load() {
    api=locateAPI();
    let raw=null;
    if(api){
      active=scormTrue(call('LMSInitialize',''));
      mode=active?'lms':'lms-error';
      if(active){
        raw=get('cmi.suspend_data');
        const result=call('LMSGetLastError');
        if(result!==null && String(result)!=='0')readError=true;
      }
    } else {
      try {raw=localStorage.getItem(storageKey);}catch(e){storageAvailable=false;}
    }
    if(raw){
      try{const parsed=JSON.parse(raw);if(validState(parsed)){state=parsed;}else readError=true;}catch(e){readError=true;}
    }
    if(readError) saved=false;
    screen=state.c?'results':state.b?'quiz':'intro';
    updateStatus();
  }
  function sessionTime(){
    let seconds=Math.floor((Date.now()-startedAt)/1000);
    const h=Math.floor(seconds/3600), m=Math.floor(seconds%3600/60), s=seconds%60;
    return [String(h).padStart(4,'0'),String(m).padStart(2,'0'),String(s).padStart(2,'0')].join(':')+'.00';
  }
  function updateStatus(){
    if(mode==='lms'&&readError){saveStatus.textContent='Progression antérieure illisible : enregistrement bloqué.';return;}
    if(mode==='lms'){saveStatus.textContent=saved?(state.c?'Résultat disponible · parcours achevé':state.b?'Progression enregistrée dans Moodle':'Enregistrement Moodle prêt'):'Enregistrement Moodle non confirmé.';}
    else if(mode==='lms-error'){saveStatus.textContent='Connexion Moodle non initialisée · progression non enregistrée.';}
    else {saveStatus.textContent=storageAvailable&&saved?(state.b?'Progression enregistrée sur ce navigateur.':'Mode aperçu · hors Moodle'):'Mode aperçu · progression non enregistrée.';}
  }
  function persist(){
    if(ended) return false;
    if(mode==='lms'){
      if(readError){saved=false;updateStatus();return false;}
      const results=[
        set('cmi.suspend_data',JSON.stringify(state)),
        set('cmi.core.lesson_location',state.c?'resultats':String(state.i+1)),
        set('cmi.core.lesson_status',state.c?'completed':'incomplete'),
        set('cmi.core.exit','suspend')
      ];
      const commit=scormTrue(call('LMSCommit',''));
      saved=results.every(Boolean)&&commit;
    }else if(mode==='standalone'){
      try{localStorage.setItem(storageKey,JSON.stringify(state));saved=true;storageAvailable=true;}catch(e){saved=false;storageAvailable=false;}
    } else saved=false;
    updateStatus();
    return saved;
  }
  function close(){
    if(ended)return;
    if(active && !readError){
      if(state.b){persist();set('cmi.core.session_time',sessionTime());call('LMSCommit','');}
    }
    if(active)call('LMSFinish','');
    ended=true;active=false;
  }
  window.addEventListener('pagehide',e=>{if(!e.persisted)close();});
  window.addEventListener('beforeunload',()=>{if(!ended&&active&&state.b&&!readError)persist();});
  const count=()=>state.a.filter(n=>n!==null).length;
  const format=n=>Number(n).toLocaleString('fr-FR',{maximumFractionDigits:2});
  const focusHeading=()=>{const h=app.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}window.scrollTo({top:0,behavior:'instant'});};
  function warning() {
    if(readError) return '<div class="notice warning">Une progression antérieure n’a pas pu être relue. Vous pouvez explorer le module, mais le module ne remplace pas ces données et ne confirmera pas l’achèvement dans Moodle. Contactez votre formateur.</div>';
    if(mode==='lms-error')return '<div class="notice warning">La connexion à Moodle n’a pas pu être initialisée. Vous pouvez réaliser le diagnostic, mais l’achèvement ne sera pas enregistré. Relancez l’activité depuis Moodle si nécessaire.</div>';
    if(mode==='standalone')return '<div class="notice">Vous consultez le module hors Moodle. La progression est conservée sur ce navigateur si le stockage local est disponible. Ne saisissez aucune information nominative.</div>';
    if(!saved)return '<div class="notice warning">La sauvegarde Moodle n’a pas été confirmée. <button class="btn secondary" type="button" id="retrySave">Réessayer l’enregistrement</button></div>';
    return '';
  }
  function installRetry(){const b=document.getElementById('retrySave');if(b)b.addEventListener('click',()=>{persist();render(false);});}
  function intro(){
    app.innerHTML=`<article class="panel intro">
      <div class="eyebrow">Se situer dans ses pratiques managériales</div>
      <h1>Quel manager êtes-vous<br class="no-print"> au sein de votre DSI ?</h1>
      <p class="lead">Explorez vos préférences d’action en tant que cadre intermédiaire d’une direction des systèmes d’information (DSI) universitaire. À l’issue du parcours, découvrez votre profil selon les dix rôles du manager décrits par Henry Mintzberg.</p>
      <div class="stats"><div class="stat"><strong>40</strong><span>situations professionnelles</span></div><div class="stat"><strong>15–20 min</strong><span>durée indicative</span></div><div class="stat"><strong>3 radars</strong><span>restitution individuelle</span></div></div>
      <section class="instructions"><h2>Comment répondre ?</h2><ul>
      <li>Pour chaque situation, choisissez <strong>une seule réponse</strong> : la priorité managériale que vous privilégieriez spontanément parmi les quatre proposées.</li>
      <li>Considérez les obligations réglementaires, de sécurité et les mesures urgentes comme prises en charge. Plusieurs comportements peuvent être pertinents ; il s’agit de votre priorité, non d’une bonne réponse.</li>
      <li>Répondez en fonction de votre pratique réelle ou, si vous n’avez pas vécu une situation comparable, projetez-vous dans la situation.</li>
      <li>Vous pouvez revenir en arrière et modifier vos réponses jusqu’à la validation finale.</li>
      </ul></section>
      <p class="small"><strong>À retenir :</strong> le profil ne mesure ni votre niveau de compétence ni votre efficacité. Il s’agit d’un outil réflexif non validé psychométriquement, conçu pour préparer la formation. Dans Moodle, les réponses nécessaires à la reprise sont stockées dans les données techniques de suivi ; elles peuvent être accessibles aux personnes habilitées à administrer l’activité. Aucune note chiffrée n’est transmise.</p>
      <div style="margin-top:16px">${warning()}</div>
      <div class="actionbar"><span class="small">Vous pourrez imprimer votre profil final.</span><button class="btn" id="start" type="button">Commencer le diagnostic&nbsp; →</button></div>
    </article>`;
    document.getElementById('start').addEventListener('click',()=>{state.b=true;screen='quiz';persist();render(true);});
    installRetry();
  }
  function quiz(){
    const q=questions[state.i];
    const complete=count();
    app.innerHTML=`
      <div class="progress-wrap"><span class="progress-text" id="progressText">${complete} / 40 réponses</span><div class="progress" role="progressbar" aria-label="Progression du questionnaire" aria-valuemin="0" aria-valuemax="40" aria-valuenow="${complete}"><span id="progressFill" style="width:${complete/40*100}%"></span></div></div>
      <div class="quiz-layout">
      <article class="panel question">
        <div class="eyebrow">Situation ${q.id} sur 40${review?' · consultation':''}</div>
        <h1 class="question-title" tabindex="-1">${escapeHTML(q.title)}</h1>
        <p class="context">${escapeHTML(q.context)}</p>
        <fieldset ${review?'disabled':''}>
          <legend>Quelle serait votre première priorité managériale ?</legend>
          ${q.choices.map((o,i)=>`<label class="choice ${state.a[state.i]===i?'selected':''}"><input type="radio" name="answer" value="${i}" ${state.a[state.i]===i?'checked':''}><span><span class="letter">${'ABCD'[i]}.</span> ${escapeHTML(o.text)}</span></label>`).join('')}
        </fieldset>
        <p class="small">${review?'Réponse validée. Les réponses ne peuvent plus être modifiées.':'Choisissez l’action la plus proche de votre pratique, même si d’autres actions vous semblent également pertinentes.'}</p>
        <div class="actionbar">
          <button type="button" class="btn secondary" id="prev" ${state.i===0?'disabled':''}>←&nbsp; Précédent</button>
          ${review?'<button type="button" class="btn" id="returnResults">Revenir au profil</button>':state.i===39?'<button type="button" class="btn" id="next">Vérifier et afficher mon profil</button>':'<button type="button" class="btn" id="next">Situation suivante&nbsp; →</button>'}
          ${review&&state.i<39?'<button type="button" class="btn secondary" id="nextReview">Suivant&nbsp; →</button>':''}
        </div>
      </article>
      <aside class="panel navigator" aria-label="Navigation dans les situations">
        <h2>Votre progression</h2><p class="small" id="navCount">${complete} sur 40 traitées</p>
        <div class="q-grid">${questions.map((t,i)=>`<button type="button" class="q-nav ${state.a[i]!==null?'answered':''} ${state.i===i?'current':''}" data-index="${i}" aria-label="Situation ${i+1}${state.a[i]!==null?', réponse enregistrée':', sans réponse'}" ${state.i===i?'aria-current="step"':''}>${i+1}</button>`).join('')}</div>
        <div class="status-legend"><span class="dot current"></span> Situation en cours</div><div class="status-legend"><span class="dot"></span> Réponse sélectionnée</div>
        <div class="sidebar-note small">${review?'Vous consultez vos réponses validées.':'Vos choix sont enregistrés au fur et à mesure. Revenez sur une situation à l’aide de cette grille.'}</div>
        ${!review?'<button type="button" class="btn subtle" id="finish" style="width:100%;margin-top:8px">Afficher le profil</button>':''}
      </aside></div>
      <div id="quizNotice" style="margin-top:14px">${warning()}</div>`;
    if(!review) {
      app.querySelectorAll('input[name="answer"]').forEach(input=>input.addEventListener('change',()=>{
        state.a[state.i]=Number(input.value);
        persist();
        app.querySelectorAll('.choice').forEach(label=>label.classList.toggle('selected',label.querySelector('input').checked));
        updateProgress();
      }));
      document.getElementById('next').addEventListener('click',()=>{
        if(state.a[state.i]===null){
          const notice=document.getElementById('quizNotice');
          notice.innerHTML='<div class="notice warning" role="alert">Choisissez une réponse avant de continuer.</div>'+warning();
          app.querySelector('input[name="answer"]').focus();
          installRetry();return;
        }
        if(state.i===39)requestFinish();else go(state.i+1);
      });
      document.getElementById('finish').addEventListener('click',requestFinish);
    }else{
      document.getElementById('returnResults').addEventListener('click',()=>{screen='results';review=false;render(true);});
      const nr=document.getElementById('nextReview');if(nr)nr.addEventListener('click',()=>go(state.i+1));
    }
    document.getElementById('prev').addEventListener('click',()=>go(state.i-1));
    app.querySelectorAll('.q-nav').forEach(btn=>btn.addEventListener('click',()=>go(Number(btn.dataset.index))));
    installRetry();
  }
  function updateProgress(){
    const n=count();
    document.getElementById('progressText').textContent=n+' / 40 réponses';
    document.getElementById('navCount').textContent=n+' sur 40 traitées';
    document.getElementById('progressFill').style.width=(n/40*100)+'%';
    app.querySelector('.progress').setAttribute('aria-valuenow',String(n));
    const b=app.querySelector('.q-nav[data-index="'+state.i+'"]');b.classList.add('answered');b.setAttribute('aria-label','Situation '+(state.i+1)+', réponse sélectionnée');
    document.getElementById('quizNotice').innerHTML=warning();
    installRetry();
  }
  function go(i){state.i=Math.max(0,Math.min(39,i));if(!review)persist();render(true);}
  function requestFinish() {
    if(count()!==40){
      const first=state.a.findIndex(x=>x===null);
      go(first);
      document.getElementById('quizNotice').innerHTML=`<div class="notice warning" role="alert">Il reste ${40-count()} situation(s) à traiter. Le profil nécessite les 40 réponses.</div>`+warning();
      installRetry();return;
    }
    screen='confirm';render(true);
  }
  function confirmScreen(){
    app.innerHTML=`<article class="panel intro"><div class="eyebrow">Questionnaire terminé</div><h1>Vos 40 réponses sont prêtes</h1><p class="lead">La validation calcule votre profil et marque l’activité comme achevée. Vous pourrez consulter vos réponses et imprimer votre résultat, mais plus les modifier dans cette tentative.</p><div class="actionbar"><button class="btn secondary" type="button" id="backQuiz">← Revoir mes réponses</button><button class="btn" type="button" id="confirm">Valider et découvrir mon profil</button></div><div style="margin-top:16px">${warning()}</div></article>`;
    document.getElementById('backQuiz').addEventListener('click',()=>{screen='quiz';render(true);});
    document.getElementById('confirm').addEventListener('click',()=>{state.c=true;state.b=true;screen='results';persist();render(true);});
    installRetry();
  }
  function calculate(){
    const raw=Object.fromEntries(Object.keys(roles).map(k=>[k,0]));
    questions.forEach((q,i)=>{const a=state.a[i];if(a!==null)raw[q.choices[a].role]++;});
    return {raw,scores:Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,v/4]))};
  }
  function radar(g,scores){
    const n=g.keys.length,cx=180,cy=137,r=80;
    const pos=(i,v)=>[cx+r*v/4*Math.sin(i*Math.PI*2/n),cy-r*v/4*Math.cos(i*Math.PI*2/n)];
    const fmtPoint=p=>p.map(x=>x.toFixed(2)).join(',');
    const polygon=v=>g.keys.map((k,i)=>fmtPoint(pos(i,typeof v==='number'?v:v[k]))).join(' ');
    const labels=n===3?[[180,20],[274,210],[86,210]]:[[180,18],[309,132],[180,242],[51,132]];
    const description=g.keys.map(k=>roles[k].name+' : '+format(scores[k])+' sur 4').join(', ');
    return `<svg class="radar" viewBox="0 0 360 281" role="img" aria-label="${escapeHTML(g.name+'. '+description)}" xmlns="http://www.w3.org/2000/svg">
      <title>${escapeHTML(g.name)}</title><desc>${escapeHTML(description)}</desc>
      ${[1,2,3,4].map(v=>`<polygon class="gridline" points="${polygon(v)}"/>`).join('')}
      ${g.keys.map((k,i)=>{const [x,y]=pos(i,4);return `<line class="axis" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`;}).join('')}
      ${[1,2,3,4].map(v=>`<text class="tick" x="${cx+6}" y="${cy-r*v/4+3}">${v}</text>`).join('')}<text class="tick" x="${cx+6}" y="${cy+11}">0</text>
      <polygon class="profile" points="${polygon(scores)}"/>
      ${g.keys.map((k,i)=>{const [x,y]=pos(i,scores[k]);return `<circle class="point" cx="${x}" cy="${y}" r="4.3"/>`;}).join('')}
      ${g.keys.map((k,i)=>{const [x,y]=labels[i];return `<text class="label" x="${x}" y="${y}">${roles[k].lines.map((l,j)=>`<tspan x="${x}" dy="${j===0?0:13}">${escapeHTML(l)}</tspan>`).join('')}<tspan class="value" x="${x}" dy="15">${format(scores[k])}</tspan></text>`;}).join('')}
    </svg>`;
  }
  function categoryText(g,scores){
    const vals=g.keys.map(k=>scores[k]), high=Math.max(...vals), low=Math.min(...vals);
    if(high===low)return 'Dans cette famille, vos choix se répartissent à parts égales entre les rôles. '+g.description;
    const names=g.keys.filter(k=>scores[k]===high).map(k=>roles[k].name.toLowerCase());
    return 'Dans cette famille, vos réponses privilégient '+(names.length===1?'le rôle de '+names[0]:'les rôles suivants : '+names.join(', '))+'. '+g.description;
  }
  function profileSection(scores){
    const result=window.MINTZBERG_PROFILES.classify(scores);
    const item=p=>`<div class="profile-result"><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description)}</p><p class="small">Rôles caractéristiques : ${p.keys.map(k=>escapeHTML(roles[k].name)).join(' · ')} · Similarité : ${format(p.similarity*100)} %</p></div>`;
    return `<section class="panel profile-panel" aria-label="Rapprochement avec les huit configurations managériales">
      <div class="eyebrow">Lecture complémentaire · huit configurations</div>
      <div class="profile-heading"><h2>${result.primary.length>1?'Profils principaux ex æquo':'Votre profil principal de rapprochement'}</h2>
      <details class="profile-guide"><summary>Découvrir les 8 profils <span aria-hidden="true">▾</span></summary>
      <div class="profile-guide-content"><p>Ces configurations décrivent des rôles privilégiés dans l’activité, et non des personnalités ou des niveaux de compétence.</p>
      <div class="profile-guide-grid">${window.MINTZBERG_PROFILES.profiles.map(p=>`<article class="profile-guide-card"><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description)}</p><p class="small"><strong>Rôles caractéristiques :</strong> ${p.keys.map(k=>escapeHTML(roles[k].name)).join(' · ')}</p></article>`).join('')}</div></div></details></div>
      <div class="profile-cards">${result.primary.map(item).join('')}</div>
      ${result.secondary.length?`<h3 class="profile-secondary-title">${result.secondary.length>1?'Profils secondaires ex æquo':'Profil secondaire'}</h3><div class="profile-cards">${result.secondary.map(item).join('')}</div>`:''}
      <p class="small profile-explain">${escapeHTML(result.reason)} La similarité cosinus compare vos dix scores à huit configurations de rôles caractéristiques (de 0 à 100 %). Elle ne représente ni une probabilité ni un niveau de compétence. Les ex æquo exacts sont conservés sans départage arbitraire. Un profil secondaire apparaît uniquement si sa similarité atteint 48 % et au moins 85 % de celle du premier ; en cas d’égalité au premier rang, tous les profils concernés sont affichés comme principaux. Ces seuils sont des choix pédagogiques, non des normes scientifiques.</p>
    </section>`;
  }
  function results(){
    const {raw,scores}=calculate(), keys=Object.keys(roles);
    const high=Math.max(...Object.values(scores)), low=Math.min(...Object.values(scores));
    const top=keys.filter(k=>scores[k]===high), bottom=keys.filter(k=>scores[k]===low);
    const allEqual=high===low;
    const scoreSum=Object.values(scores).reduce((a,b)=>a+b,0);
    const roleItems=(ids,kind)=>ids.map(k=>`<div class="feedback-item"><div class="role-name">${escapeHTML(roles[k].name)} · ${format(scores[k])}/4</div><p>${escapeHTML(kind==='top'?roles[k].meaning:roles[k].practice)}</p></div>`).join('');
    app.innerHTML=`
      <section class="result-head"><div><div class="eyebrow">Restitution individuelle · 40 situations traitées</div><h1>Votre profil Mintzberg</h1><p class="lead">Répartition de vos préférences entre les dix rôles managériaux.</p></div>
      <div class="actionbar no-print"><button class="btn secondary" id="review" type="button">Revoir mes réponses</button><button class="btn" id="print" type="button">Imprimer / PDF</button>${mode==='standalone'?'<button class="btn secondary" id="resetPreview" type="button">Recommencer l’aperçu</button>':''}</div></section>
      ${(!saved||mode==='lms-error'||readError)?'<div class="no-print" style="margin-bottom:12px">'+warning()+'</div>':''}
      <div class="total-band"><strong>40 / 40 réponses</strong><p>Scores par rôle sur 4 · Somme constante : ${format(scoreSum)}/40. Cette somme n’est <strong style="font-size:inherit">pas une note de performance</strong> ; elle résulte de la répartition des 40 choix.</p></div>
      ${profileSection(scores)}
      <section class="result-grid" aria-label="Diagrammes radar et scores détaillés">
        ${groups.map(g=>{const total=g.keys.reduce((s,k)=>s+scores[k],0);return `<article class="result-card ${g.className}"><header class="group-head"><h2>${g.name}</h2></header><div class="group-body"><div class="group-score">Total : ${format(total)} / ${g.keys.length*4}<small>Moyenne par rôle : ${format(total/g.keys.length)} / 4</small></div>${radar(g,scores)}<div class="role-list">${g.keys.map(k=>`<div class="role-line"><span>${roles[k].name}<small>${raw[k]} sélection(s) sur 16 propositions</small></span><strong>${format(scores[k])} / 4</strong></div>`).join('')}</div><div class="category-feedback">${escapeHTML(categoryText(g,scores))}</div></div></article>`;}).join('')}
      </section>
      <section class="panel analysis-panel"><h2>En synthèse</h2>
      <p class="intro-note">${allEqual?'Vos préférences sont réparties uniformément entre les dix rôles.':'Les rôles les plus et les moins sélectionnés sont présentés relativement à vos autres choix. Un score faible n’indique pas une insuffisance de compétence. Les ex æquo sont conservés.'}</p>
      ${allEqual?'<p style="margin-top:12px">Il n’est pas possible d’identifier un rôle plus ou moins privilégié à partir de vos réponses. Interrogez plutôt les contextes qui vous ont amené à changer de priorité.</p>':`<div class="feedback-grid"><div><h3>Rôles relativement privilégiés</h3>${roleItems(top,'top')}</div><div><h3>Rôles à explorer davantage</h3>${roleItems(bottom,'bottom')}</div></div>`}
      <div class="reflection"><h3>Pour préparer la formation</h3><p>Choisissez une situation vécue récemment dans votre DSI. Quel rôle avez-vous mobilisé ? Quel autre rôle aurait pu compléter votre action ? À quelles conditions ?</p><div class="print-spaces"></div><div class="print-spaces"></div></div>
      <div class="method"><h3>Comprendre et interpréter les scores</h3><div class="method-body">
      <p>Chaque rôle apparaît 16 fois. Pour chaque réponse, un point brut est attribué au rôle choisi, puis le nombre de sélections est divisé par 4 (score de 0 à 4, par pas de 0,25). Les scores sont ipsatifs : augmenter un rôle réduit nécessairement la place disponible pour les autres. Le total est donc toujours 10 sur 40. Comparez les rôles entre eux, sans interpréter les seuils comme des niveaux de maîtrise. Les familles ayant des tailles différentes, leur moyenne par rôle facilite la lecture.</p>
      <p>Les dix rôles sont complémentaires. La capacité à mobiliser celui qui convient au contexte est un enjeu de développement managérial. Ce dispositif est une adaptation pédagogique non validée psychométriquement ; il ne constitue pas un outil de sélection ou d’évaluation professionnelle.</p>
      <p><strong>Références</strong></p><ul>
      <li>Mintzberg, H. (1973). <em>The nature of managerial work.</em> Harper &amp; Row.</li>
      <li>Mintzberg, H. (1975). The manager’s job: Folklore and fact. <em>Harvard Business Review, 53</em>(4), 49–61.</li>
      <li>Mintzberg, H. (2009). <em>Managing.</em> Berrett-Koehler Publishers.</li></ul></div></div>
      </section>`;
    document.getElementById('review').addEventListener('click',()=>{review=true;screen='quiz';state.i=0;render(true);});
    document.getElementById('print').addEventListener('click',()=>window.print());
    const reset=document.getElementById('resetPreview');if(reset)reset.addEventListener('click',()=>{if(window.confirm('Effacer les réponses enregistrées sur ce navigateur et recommencer ?')){state=emptyState();review=false;screen='intro';persist();render(true);}});
    installRetry();
  }
  function render(focus){
    if(screen==='intro')intro();else if(screen==='quiz')quiz();else if(screen==='confirm')confirmScreen();else results();
    if(focus)focusHeading();
  }
  load();render(false);
})();
