document.addEventListener('DOMContentLoaded', () => {
  const K = window.Kinematics;
  const $ = id => document.getElementById(id);
  const accentLinks = ArmDrawing.inlays([$('gameLink1'),$('gameLink2')],.045);
  const l1 = 2.7, l2 = 2;
  const tolerance = .24, holdTime = 350;
  const roundTime = 30000, hitFeedbackTime = 320;
  const bestKey = 'math3900.targetChallenge.best30s.v1';
  const angles = [-30, 80];
  const sliders = [$('gameShoulder'), $('gameElbowAngle')];
  const numbers = [$('gameShoulderNumber'), $('gameElbowNumber')];
  const keys = { KeyD: [0, -1], KeyF: [0, 1], KeyJ: [1, -1], KeyK: [1, 1] };
  const held = new Map();
  let target, frameId = 0, previousFrame = null, insideSince = null;
  let phase = 'ready', deadline = 0, nextTargetAt = null, secondsLeft = 30, score = 0;
  let best = readBest(), bestAtStart = best;
  const tr = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  const wrap = angle => ((angle + 180) % 360 + 360) % 360 - 180;
  const pose = () => K.forward(K.toRadians(angles[0]), K.toRadians(angles[1]), l1, l2);
  const format = (value, digits = 2) => Number(value.toFixed(digits)) === 0
    ? (0).toFixed(digits) : value.toFixed(digits).replace('-', '−');
  const pair = p => `(${format(p.x)}, ${format(p.y)})`;
  const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function readBest() {
    try {
      const value = Number(localStorage.getItem(bestKey));
      return Number.isSafeInteger(value) && value > 0 ? value : 0;
    } catch { return 0; }
  }

  function recordHit(now) {
    insideSince = null;
    nextTargetAt = now + hitFeedbackTime;
    $('gameScore').textContent = ++score;
    if (score === 1) CourseProgress.mark('target');
    if (score > best) {
      best = Math.max(score, readBest());
      $('gameBest').textContent = best;
      try { localStorage.setItem(bestKey, String(best)); } catch { /* Keep the session best. */ }
    }
  }

  function showStatus(force = false) {
    let state = phase;
    if (phase === 'playing') state = nextTargetAt !== null ? 'hit' : insideSince !== null ? 'inside' : 'aim';
    const status = $('gameStatus');
    if (status.dataset.phase === state && !force) return;
    status.dataset.phase = state;
    $('gameBoard').classList.toggle('game-hit', state === 'hit');
    $('gameBoard').classList.toggle('game-inside', state === 'inside');
    $('gameTargetLabel').textContent = state === 'hit' ? '+1' : 'T';
    if (state === 'ready') status.textContent = tr('Try the controls, then start when you’re ready.', '可以先試控手臂，準備好就按「開始挑戰」。');
    if (state === 'aim') status.textContent = tr('Bring P within 0.24 units of T.', '把 P 移到距離 T 不超過 0.24 單位的位置。');
    if (state === 'inside') status.textContent = tr('Stay in the ring…', '留在圈內…');
    if (state === 'hit') status.textContent = tr('+1 · Target reached!', '＋1 · 命中！');
    if (state === 'finished') {
      const record = score > bestAtStart && score === best;
      status.textContent = tr(
        `Time’s up! You hit ${score} ${score === 1 ? 'target' : 'targets'}.` + (record ? ' New personal best!' : ''),
        `時間到！你命中了 ${score} 個目標。` + (record ? '刷新最高紀錄！' : '')
      );
    }
  }

  function updateButton() {
    const button = $('gameStart');
    button.disabled = phase === 'playing';
    button.textContent = phase === 'playing' ? tr('In play', '挑戰中')
      : phase === 'finished' ? tr('Play again', '再玩一局') : tr('Start round', '開始挑戰');
  }

  function sampleTarget() {
    // Sample uniformly by area, with room for the entire target ring inside the workspace.
    const inner = l1 - l2 + tolerance, outer = l1 + l2 - tolerance;
    const end = pose().end;
    for (let i = 0; i < 30; i++) {
      const direction = Math.random() * 2 * Math.PI;
      const radius = Math.sqrt(inner ** 2 + Math.random() * (outer ** 2 - inner ** 2));
      const point = { x: radius * Math.cos(direction), y: radius * Math.sin(direction) };
      if (gap(point, end) > .9 && (!target || gap(point, target) > .9)) return point;
    }
    const direction = Math.atan2(end.y, end.x) + Math.PI;
    return { x: outer * Math.cos(direction), y: outer * Math.sin(direction) };
  }

  function place(id, p, xAttribute = 'cx', yAttribute = 'cy') {
    const element = $(id);
    element.setAttribute(xAttribute, p.x);
    element.setAttribute(yAttribute, -p.y);
  }

  function requestFrame() {
    if (!frameId && !document.hidden) frameId = requestAnimationFrame(tick);
  }

  function renderPose() {
    const { elbow, end } = pose();
    if (target) {
      const distance = gap(end, target);
      if (phase === 'playing' && nextTargetAt === null && distance <= tolerance && !document.hidden) {
        insideSince ??= performance.now();
      } else insideSince = null;
      place('gameErrorLine', end, 'x1', 'y1');
      $('gameDistance').textContent = format(distance, 3);
    }
    accentLinks([{x:0,y:0},elbow,end]);
    place('gameLink1', elbow, 'x2', 'y2');
    place('gameLink2', elbow, 'x1', 'y1');
    place('gameLink2', end, 'x2', 'y2');
    place('gameElbow', elbow);
    place('gameElbowCore', elbow);
    $('gameGripper').setAttribute('transform', `translate(${end.x} ${-end.y}) rotate(${-angles[0] - angles[1]})`);
    $('gamePosition').textContent = pair(end);
    angles.forEach((angle, i) => {
      sliders[i].value = angle;
      sliders[i].setAttribute('aria-valuetext', `${format(angle, 1)}°`);
      if (document.activeElement !== numbers[i]) numbers[i].value = angle.toFixed(1);
    });
  }

  function newTarget() {
    target = sampleTarget();
    nextTargetAt = null;
    insideSince = null;
    $('gameTarget').removeAttribute('hidden');
    place('gameErrorLine', target, 'x2', 'y2');
    place('gameTargetRing', target);
    place('gameTargetDot', target);
    place('gameTargetLabel', { x: target.x + .32, y: target.y + .22 }, 'x', 'y');
    $('gameTargetPosition').textContent = pair(target);
    renderPose();
  }

  function startRound() {
    if (phase === 'playing') return;
    phase = 'playing';
    stopKeys();
    score = 0;
    best = Math.max(best, readBest());
    bestAtStart = best;
    $('gameScore').textContent = score;
    $('gameBest').textContent = best;
    secondsLeft = roundTime / 1000;
    $('gameTime').textContent = '0:30';
    $('gameTime').classList.remove('time-low');
    for (const field of document.querySelectorAll('.game-controls fieldset')) field.disabled = false;
    deadline = performance.now() + roundTime;
    newTarget();
    updateButton();
    showStatus();
    requestFrame();
  }

  function updateClock(now) {
    const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
    if (remaining !== secondsLeft) {
      secondsLeft = remaining;
      $('gameTime').textContent = '0:' + String(remaining).padStart(2, '0');
      $('gameTime').classList.toggle('time-low', remaining <= 5);
    }
    if (remaining === 0) {
      if (insideSince !== null && insideSince + holdTime <= deadline && !document.hidden) recordHit(deadline);
      phase = 'finished';
      stopKeys();
      insideSince = nextTargetAt = null;
      for (const field of document.querySelectorAll('.game-controls fieldset')) field.disabled = true;
      updateButton();
      showStatus();
    }
  }

  const turn = (index, increment) => {
    angles[index] = Math.round(wrap(angles[index] + increment) * 10) / 10;
  };
  function tick() {
    frameId = 0;
    const now = performance.now();
    if (phase === 'playing') updateClock(now);
    if (phase === 'finished' || document.hidden) return;
    const elapsed = Math.max(0, Math.min(32, now - (previousFrame ?? now)));
    previousFrame = now;
    const directions = [0, 0];
    for (const [code, start] of held) {
      const [index, sign] = keys[code];
      if (now - start >= 175) directions[index] += sign;
    }
    directions.forEach((direction, index) => {
      if (direction && elapsed) turn(index, direction * 90 * elapsed / 1000);
    });
    if (directions.some(Boolean)) renderPose();
    if (phase === 'playing') {
      if (nextTargetAt !== null && now >= nextTargetAt) newTarget();
      if (insideSince !== null && now - insideSince >= holdTime) recordHit(now);
      showStatus();
    }
    if (held.size || phase === 'playing') requestFrame();
    if (!held.size) previousFrame = null;
  }

  function isTyping(target) {
    return target instanceof HTMLElement && (
      target.isContentEditable || target.matches('textarea, select, input:not([type=range])')
    );
  }
  window.addEventListener('keydown', event => {
    const key = keys[event.code];
    if (!key || phase === 'finished' || document.hidden || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || isTyping(event.target)) return;
    event.preventDefault();
    if (held.has(event.code) || event.repeat) return;
    held.set(event.code, performance.now());
    turn(...key);
    renderPose();
    requestFrame();
  });
  window.addEventListener('keyup', event => { held.delete(event.code); });
  function stopKeys() { held.clear(); previousFrame = null; }
  window.addEventListener('blur', stopKeys);
  document.addEventListener('visibilitychange', () => {
    stopKeys();
    insideSince = null;
    cancelAnimationFrame(frameId);
    frameId = 0;
    if (!document.hidden && phase === 'playing') {
      updateClock(performance.now());
      if (phase === 'playing') { renderPose(); requestFrame(); }
    }
  });
  numbers.forEach((input, i) => {
    sliders[i].addEventListener('input', () => {
      angles[i] = sliders[i].valueAsNumber;
      renderPose();
    });
    input.addEventListener('focus', stopKeys);
    input.addEventListener('input', () => {
      if (!Number.isFinite(input.valueAsNumber)) return;
      angles[i] = Math.round(K.clamp(input.valueAsNumber, -180, 180) * 10) / 10;
      renderPose();
    });
    input.addEventListener('blur', () => { input.value = angles[i].toFixed(1); });
    input.addEventListener('keydown', event => { if (event.key === 'Enter') input.blur(); });
  });
  $('gameStart').addEventListener('click', startRound);
  window.addEventListener('storage', event => {
    if (event.key !== bestKey) return;
    best = Math.max(best, readBest());
    $('gameBest').textContent = best;
    showStatus(true);
  });
  function translate() {
    sliders[0].setAttribute('aria-label', tr('Shoulder angle slider', '肩角滑桿'));
    sliders[1].setAttribute('aria-label', tr('Elbow angle slider', '肘角滑桿'));
    numbers[0].setAttribute('aria-label', tr('Shoulder angle in degrees', '肩角度數'));
    numbers[1].setAttribute('aria-label', tr('Elbow angle in degrees', '肘角度數'));
    $('gameBoardTitle').textContent = tr('Two-link arm, reachable region and target', '雙連桿機械臂、可達區域與目標');
    updateButton();
    showStatus(true);
  }
  window.addEventListener('languagechange', translate);
  $('gameBest').textContent = best;
  translate();
  renderPose();
});
