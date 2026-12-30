"use strict";
// Une émulation minimale et volatile : elle facilite le lancement de ces cinq
// SCO, mais ne constitue pas un LMS ni une implémentation SCORM certifiée.
(() => {
  const catalogue=Object.freeze({
    "cartes-vpnum":{title:"Dans la peau d’un VP-Num", zip:"cartes-vpnum-scorm-08.zip"},
    "diagnostic-dsi":{title:"Quel manager êtes-vous au sein de votre DSI ?",zip:"diagnostic-mintzberg-dsi-v5.zip"},
    "horizon-2027":{title:"Horizon 2027 — Cellule métier comptable",zip:"horizon-2027-scorm-v6.zip"},
    "tuteur-dscg":{title:"Tuteur DSCG UE 5",zip:"tuteur-dscg-ue5-150-questions.zip"},
    "positionnement-dsi":{title:"Auto-positionnement DSI-DSIN ESR",zip:"positionnement-dsi-dsin-esr-v1.zip"}
  });
  const errors={"0":"Aucune erreur","101":"Erreur générale","201":"Argument invalide","301":"Non initialisé"};
  const store=new Map([
    ["cmi.core.student_id","demo"],["cmi.core.student_name","Participant, Demo"],
    ["cmi.core.lesson_status","not attempted"],["cmi.core.lesson_location",""],
    ["cmi.core.entry","ab-initio"],["cmi.core.lesson_mode","browse"],
    ["cmi.core.total_time","00:00:00"],["cmi.core.score.raw",""],["cmi.suspend_data",""]
  ]);
  let initialized=false,lastError="0";
  const fail=(e,r="false")=>{lastError=e;return r};
  const ok=()=>{lastError="0";return "true"};
  function validBlank(value){return value===""||value===undefined}
  window.API=Object.freeze({
    LMSInitialize(value){if(!validBlank(value))return fail("201");if(initialized)return fail("101");initialized=true;return ok()},
    LMSFinish(value){if(!initialized)return fail("301");if(!validBlank(value))return fail("201");initialized=false;return ok()},
    LMSGetValue(key){if(!initialized)return fail("301","");if(typeof key!=="string")return fail("201","");lastError="0";return store.get(key)||""},
    LMSSetValue(key,value){if(!initialized)return fail("301");if(typeof key!=="string"||!key.startsWith("cmi."))return fail("201");store.set(key,String(value));return ok()},
    LMSCommit(value){if(!initialized)return fail("301");if(!validBlank(value))return fail("201");return ok()},
    LMSGetLastError(){return lastError},
    LMSGetErrorString(e){return errors[String(e)]||"Erreur inconnue"},
    LMSGetDiagnostic(e){return errors[String(e||lastError)]||"Erreur inconnue"}
  });
  const id=new URLSearchParams(location.search).get("module");
  const frame=document.getElementById("frame");
  if(!id||!Object.hasOwn(catalogue,id)){
    document.getElementById("error").hidden=false;
    return;
  }
  const module=catalogue[id];
  document.title=module.title+" — SCORMLab";
  document.getElementById("module-title").textContent=module.title;
  const download=document.getElementById("download");
  download.href="packages/"+module.zip;
  download.hidden=false;
  const restart=document.getElementById("restart");restart.disabled=false;
  restart.addEventListener("click",()=>{if(confirm("Recommencer cette démonstration ? La progression de la session sera réinitialisée."))location.reload()});
  frame.title=module.title;
  frame.src="modules/"+id+"/index.html";
  frame.hidden=false;
})();
