// Each completed activity has its own key so different tabs can finish activities independently.
window.CourseProgress = (() => {
  const prefix = 'math3900.course.v1.';
  const activityIds = ['intro', 'playground', 'target', 'two', 'three', 'exam',
    ...Array.from({length: 7}, (_, i) => 'ink-' + i)];
  const stores = [];
  let persistent = false;
  for (const type of ['localStorage', 'sessionStorage']) {
    try {
      const store = window[type];
      store.setItem(prefix + 'test', '1');
      store.removeItem(prefix + 'test');
      stores.push(store);
      if (type === 'localStorage') persistent = true;
    } catch { /* Try the other storage option. */ }
  }
  // Some browsers give each file its own storage area. Carry only activity dates
  // between pages in the same tab and directory when the site is opened offline.
  const tabPrefix = prefix + new URL('.', location.href).href + '|';
  const useTab = (location.protocol === 'file:' || !stores.length) && (!window.name || window.name.startsWith(tabPrefix));
  let memory = {};
  if (useTab && window.name.startsWith(tabPrefix)) {
    try { memory = JSON.parse(window.name.slice(tabPrefix.length)) || {}; } catch { /* New visit. */ }
  }
  function date(id) {
    const times = [memory[id]];
    for (const store of stores) {
      try { times.push(Number(store.getItem(prefix + id))); } catch { /* Storage was disabled. */ }
    }
    const valid = times.filter(t => Number.isSafeInteger(t) && t > 0 && t <= 8640000000000000);
    return valid.length ? Math.min(...valid) : 0;
  }
  function mark(id) {
    if (!activityIds.includes(id)) return;
    const time = date(id) || Date.now();
    memory[id] = time;
    for (const store of stores) {
      try { store.setItem(prefix + id, String(time)); break; } catch { /* Try session storage. */ }
    }
    if (useTab) window.name = tabPrefix + JSON.stringify(memory);
  }
  try {
    const best = Number(localStorage.getItem('math3900.targetChallenge.best30s.v1'));
    if (Number.isSafeInteger(best) && best > 0) mark('target');
  } catch { /* A new hit can still be recorded in this tab. */ }
  if (useTab) {
    for (const id of activityIds) if (date(id)) mark(id);
  }
  return { date, mark, persistent };
})();

document.addEventListener('DOMContentLoaded', () => {
  const progress = window.CourseProgress;
  const read = document.querySelector('[data-read]');
  if (read) {
    function renderRead() {
      if (!progress.date(read.dataset.read)) return;
      read.disabled = true;
      read.textContent = document.documentElement.lang.startsWith('zh') ? '✓ 已讀' : '✓ Marked as read';
    }
    read.addEventListener('click', () => { progress.mark(read.dataset.read); renderRead(); });
    window.addEventListener('languagechange', renderRead);
    window.addEventListener('pageshow', renderRead);
    window.addEventListener('storage', renderRead);
    renderRead();
  }
  const playground = document.getElementById('playground');
  if (playground) {
    const mark = () => progress.mark('playground');
    for (const id of ['targetX', 'targetY', 'theta1', 'theta2', 'length1', 'length2']) {
      document.getElementById(id).addEventListener('input', mark, {once:true});
    }
    for (const id of ['elbowDown', 'elbowUp']) document.getElementById(id).addEventListener('click', mark, {once:true});
    const canvas = document.getElementById('robotCanvas');
    canvas.addEventListener('pointerdown', () => {
      if (document.getElementById('modeIK').classList.contains('active')) mark();
    });
  }
});
