/* Adaptateur SCORM 1.2 : suivi de complétion, sans note ni transmission des champs nom/contexte. */
window.Scorm12 = (() => {
  function search(start) {
    let win = start;
    for (let n = 0; win && n < 20; n++) {
      try {
        if (win.API && typeof win.API.LMSInitialize === "function") return win.API;
        if (!win.parent || win.parent === win) break;
        win = win.parent;
      } catch (_) { break; }
    }
    return null;
  }
  let api = search(window);
  if (!api) { try { api = search(window.opener); } catch (_) {} }
  let active = false;
  const started = Date.now();
  function call(method, ...args) {
    if (!api) return "";
    try { return String(api[method](...args)); } catch (_) { return ""; }
  }
  active = call("LMSInitialize", "") === "true";
  const get = key => active ? call("LMSGetValue", key) : "";
  const set = (key, value) => active && call("LMSSetValue", key, String(value)) === "true";
  const commit = () => active && call("LMSCommit", "") === "true";
  let completed = ["completed", "passed"].includes(get("cmi.core.lesson_status"));
  function save(selections, current, finished = false) {
    if (!active) return true;
    const state = JSON.stringify({v:1, a:selections, p:current, f:finished});
    const a = set("cmi.suspend_data", state);
    const b = set("cmi.core.lesson_location", String(current + 1));
    completed = completed || finished;
    const c = set("cmi.core.lesson_status", completed ? "completed" : "incomplete");
    const d = set("cmi.core.exit", finished ? "" : "suspend");
    const e = commit();
    return a && b && c && d && e;
  }
  function restore() {
    try { return JSON.parse(get("cmi.suspend_data") || "null"); }
    catch (_) { return null; }
  }
  function finish() {
    if (!active) return;
    const seconds = Math.max(0, Math.floor((Date.now() - started)/1000));
    const pad = n => String(n).padStart(2,"0");
    set("cmi.core.session_time", pad(Math.min(9999,Math.floor(seconds/3600)))+":"+pad(Math.floor(seconds/60)%60)+":"+pad(seconds%60)+".00");
    commit();
    call("LMSFinish", "");
    active = false;
  }
  window.addEventListener("pagehide", event => { if (!event.persisted) finish(); });
  return { get active(){return active;}, save, restore };
})();
