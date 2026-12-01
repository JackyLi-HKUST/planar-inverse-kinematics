document.addEventListener('DOMContentLoaded', () => {
  const K = window.Kinematics;
  const dock = window.PlotterDock;
  const $ = id => document.getElementById(id);
  const accentLinks = ArmDrawing.inlays([$('gameLink1'),$('gameLink2')],.045);
  const L1 = 2.7, L2 = 2;
  const point = (x, y) => ({ x, y });
  const triangle = [point(1, 1), point(3.5, 1), point(2, 3.5)];
  const square = [point(1, 1), point(3, 1), point(3, 3), point(1, 3)];
  const detour = [point(-2, 0), point(2, 0)];
  const strokes = [point(-2, -.5), point(-2, .5), point(2, .5), point(2, -.5)];
  const obstacleLine = [point(2.6, 0), point(4, 0)];
  const origin = point(0, 0);
  const elbowBranches = [
    ['Elbow down (θ₂ > 0)', '肘朝下（θ₂ > 0）'],
    ['Elbow up (θ₂ < 0)', '肘朝上（θ₂ < 0）']
  ];
  const loopEdges = points => points.map((p, i) => [p, points[(i + 1) % points.length]]);
  const beam = [point(2.9, 1.6), point(4.7, 0), point(2.9, -1.6)];
  const quayPost = { x: 1.8, y: .95, radius: .29 };

  const levels = [
    {
      title: ['Trace the triangular sail', '沿頂點畫出三角帆'],
      task: ['Run the starter program to draw the first side. Add two Draw Line blocks to finish the triangle.',
        '先執行範例，畫出第一條邊。再加兩塊「畫直線」積木，完成三角形。'],
      hint: ['The first side ends at B. Draw to C, then draw back to A.', '第一條邊在 B 結束。先畫到 C，再畫回 A。'],
      points: triangle, edges: loopEdges(triangle), start: 'MOVE 1 1\nDRAW 3.5 1'
    },
    {
      title: ['Frame a window at the Water Sports Center', '為科大水上活動中心畫窗框'],
      task: ['Find the pale blue pane on the seaward wall. Start at A and use DRAW to frame it. Each side is two grid units long.',
        '找出向海那面牆上的淺藍色玻璃。從 A 出發，用「畫直線」圍出窗框，每條邊長兩格。'],
      hint: ['On a horizontal edge only x changes. On a vertical edge only y changes. Follow A → B → C → D, then close the frame at A.', '畫橫邊時只改 x，畫直邊時只改 y。沿 A → B → C → D 畫，最後回到 A 封好窗框。'],
      points: square, edges: loopEdges(square), start: 'MOVE 1 1'
    },
    {
      title: ['Draw around the hole', '繞過中央圓洞'],
      task: ['Both A and B are reachable. Run the direct route and see where it fails. Draw from A to B in one stroke by adding a waypoint.',
        'A 和 B 都可達。先執行直線路徑，看看哪裏走不了。加入一個中途點，從 A 一筆畫到 B。'],
      hint: ['Fold the shorter link back along the longer one. Their tips still differ by 2.7 − 2.0 = 0.70. Can you route above or below that circle?',
        '短桿向後摺到盡，筆尖跟底座仍相距 2.7 − 2.0 = 0.70。試試沿圓洞的上方或下方繞行。'],
      points: detour, start: 'MOVE -2 0\nDRAW 2 0'
    },
    {
      title: ['Draw two separate strokes', '畫出兩條分開的線'],
      task: ['Draw AB and CD. The pen must travel between them without leaving ink or entering the unreachable centre.',
        '畫出 AB 和 CD。筆尖在兩條線之間移動時，不能留下筆跡，也不能進入中央不可達區。'],
      hint: ['A MOVE still uses IK. Add an intermediate MOVE to carry the pen around the hole before the second stroke.',
        '抬筆的 MOVE 也要用逆運動學。畫第二條線之前，試加一行 MOVE，讓筆尖繞過圓洞。'],
      success: ['Two separate strokes. Your pen stayed within reach even while it was lifted.', '兩筆畫好了！抬筆移動的那一段也全程在可達範圍內。'],
      points: strokes, edges: [[strokes[0], strokes[1]], [strokes[2], strokes[3]]],
      start: 'MOVE -2 -0.5\nDRAW -2 0.5\nMOVE 2 0.5\nDRAW 2 -0.5'
    },
    {
      title: ['Lay the campus pier deck', '鋪設科大碼頭棧板'],
      task: ['The post stands above AB. Predict which part of the arm might hit it, then run the starter program. Keep the pen coordinates fixed and try the other ELBOW setting.',
        '木柱在 AB 上方。先猜手臂哪一部分可能碰到它，再執行範例。保留筆尖座標，只改 ELBOW 積木，比較兩次結果。'],
      hint: ['Look from the base towards the pen. UP places the elbow to the left of that ray and DOWN to the right. Here AB lies on the positive x-axis, so UP puts the elbow above the line, on the same side as the post.',
        '從底座望向筆尖，UP 的手肘在這條射線左側，DOWN 在右側。這一關的 AB 沿正 x 軸，所以 UP 的手肘在直線上方，跟木柱同側。'],
      points: obstacleLine, edges: [obstacleLine], posts: [quayPost],
      success: ['Deck drawn! The pen traced AB and your choice of elbow kept both links clear of the post.', '棧板畫好了！筆尖沿 AB 走，你選的肘位讓兩段連桿都避開了木柱。'],
      start: 'ELBOW UP\nMOVE 2.6 0\nDRAW 4 0'
    },
    {
      title: ['Light the harbour', '點亮海港'],
      task: ['Trace A → B → C in one stroke between the two walls. Place an ELBOW block where the two solutions meet to send the beam back on the other branch.',
        '避開兩道防波牆，從 A 經 B 一筆畫到 C。在兩組解重合的地方插入 ELBOW 積木，讓回程沿另一個分支走。'],
      hint: ['At B, r = 4.70 = L₁ + L₂, so θ₂ = 0°. Both choices describe the same straight arm here. Change the branch after drawing to B and before returning to C.',
        '在 B，r = 4.70 = L₁ + L₂，所以 θ₂ = 0°。兩個肘位此刻是同一個伸直姿勢。到達 B 後、畫向 C 前，才切換分支。'],
      points: beam, edges: [beam.slice(0, 2), beam.slice(1)], posts: [dock.wall(point(.95,1.75),point(1.65,1.75),.13), dock.wall(point(2.25,-2.1),point(2.85,-2.1),.13)], continuous: true,
      success: ['Beacon lit! At B the elbows met, so the arm could take the other branch for the return stroke.', '航標亮了！兩個肘位在 B 重合，手臂就能沿另一個分支畫回程的線。'],
      start: 'ELBOW DOWN\nMOVE 2.9 1.6\nDRAW 4.7 0\nDRAW 2.9 -1.6'
    },
    {
      title: ['Final Level Challenge · Land the catch', '最終挑戰 · 收魚入簍'],
      task: ['The rod is mounted on the deck. Lower the jaws from H to the fish at F, GRAB, then lift the catch past the gulls. DROP it in basket B on the boards.',
        '釣臂架在棧板上。從 H 放低夾爪，到水面 F 用 GRAB 夾魚。把魚提起、避開海鷗，再用 DROP 放進板上的 B 魚簍。'],
      hint: ['Lift the catch to the upper rim (0, 4.7) to change elbows. From there, the straight route to B grazes the flying gull’s circle. Try a waypoint to its left before lowering the fish.',
        '把魚提到上方外緣 (0, 4.7) 換肘。從這裏直達 B 會擦過飛鳥的避讓圈；試在圈的左側加一個中途點，再把魚放低。'],
      points: [dock.home, dock.fish, dock.basket], labels: ['H','F','B'], fishing: true,
      get posts() {
        return [...dock.builtDock(prints.collection), ...dock.hazards];
      },
      start: 'ELBOW DOWN\nMOVE -3 0.5\nMOVE -3.6 -1.45'
    },
    {
      title: ['Make your own drawing', '畫你自己的圖案'],
      task: ['Choose any coordinates in the ring. Lift the pen with MOVE to start a separate stroke.',
        '在可達圓環內自選座標。要開始另一筆，就用 MOVE 抬筆移動。'],
      hint: ['The pen can reach points with 0.70 ≤ √(x² + y²) ≤ 4.70. A straight segment must satisfy this inequality along its entire length.',
        '筆尖的可達範圍是 0.70 ≤ √(x² + y²) ≤ 4.70。一整條直線上的每個點都要符合這個不等式。'],
      points: [], start: 'MOVE 1 1\nDRAW 2 3\nDRAW 3 1'
    }
  ];

  const program = $('gameProgram'), runButton = $('gameRun'), nextButton = $('gameNext');
  const comparison = $('gameCompare'), blockList = $('gameBlocks');
  const levelButtons = [...document.querySelectorAll('[data-game-level]')];
  const drafts = levels.map(level => level.start);
  const prints = window.PlotterPrints;
  let activeBranch = 0, printUrl;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let levelIndex = 0, frame = 0, message = ['', ''], activeTarget, draggedBlock;
  const tr = pair => pair[document.documentElement.lang.startsWith('zh') ? 1 : 0];
  const currentLevel = () => levels[levelIndex];
  const fixed = n => (Math.abs(n) < .005 ? 0 : n).toFixed(2);
  const coords = ({ x, y }) => `${x} ${-y}`;
  const pair = ({ x, y }) => `(${x}, ${y})`;
  const linePath = (a, b) => `M ${coords(a)} L ${coords(b)} `;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const samePoint = (a, b) => distance(a, b) < 1e-6;
  const letter = i => currentLevel().labels?.[i] ?? 'ABCD'[i];
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

  function closestPoint(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared === 0) return a;
    const t = K.clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared, 0, 1);
    return point(a.x + t * dx, a.y + t * dy);
  }

  function compile(source) {
    const commands = [];
    const rows = source.replaceAll('−', '-').split(/\r?\n/);
    let cargo = 'waiting', closed = false, fishAt = dock.fish;
    let previous, elbow = 0, explicitElbow = false, selectorLine, blockCount = 0;
    for (const [i, row] of rows.entries()) {
      const text = row.trim();
      if (!text) continue;
      const line = i + 1;
      const fail = (en, zh, blocked) => ({ commands, error: [`Block ${line} · ${en}`, `第 ${line} 塊 · ${zh}`], blocked, line });
      if (++blockCount > 60) return fail('Use at most 60 commands.', '最多可使用 60 行指令。');
      const [name, x, y, extra] = text.split(/\s+/);
      const command = name.toUpperCase();
      if (command === 'ELBOW') {
        if (!currentLevel().posts && levelIndex !== levels.length - 1) return fail('Elbow blocks begin at the pier.', '從碼頭棧板關開始使用肘位積木。');
        const side = x?.toUpperCase();
        if (!['UP', 'DOWN'].includes(side) || y !== undefined) return fail('Use ELBOW UP or ELBOW DOWN.', '請輸入 ELBOW UP 或 ELBOW DOWN。');
        const next = Number(side === 'UP');
        if (previous && next !== elbow && K.reachability(previous.x, previous.y, L1, L2).count !== 1) {
          return fail('These elbows are still apart. Move to a workspace boundary where both poses meet before changing sides.',
            '此處兩個肘位仍然分開。先移到兩個姿勢重合的可達邊界，才可換肘。');
        }
        explicitElbow = true;
        elbow = next;
        selectorLine = line;
        continue;
      }
      if (currentLevel().posts && !explicitElbow) return fail('Place an ELBOW block before the first MOVE.', '請把 ELBOW 積木放在第一個 MOVE 之前。');
      if (currentLevel().fishing) {
        if (cargo === 'delivered') return fail('End the program at DROP.', '魚已入簍，程式應在 DROP 結束。');
        if (command === 'GRAB' || command === 'DROP') {
          if (x !== undefined) return fail('A gripper block takes no coordinates.', '夾爪指令不需要座標。');
          if (!previous) return fail('Place the gripper at H first.', '先從 H 放下夾爪。');
          if (command === 'GRAB') {
            if (!closed && distance(previous,fishAt) <= .12) cargo = 'held';
            closed = true;
          } else {
            if (cargo === 'held') {
              fishAt = previous;
              cargo = distance(previous,dock.basket) <= .15 ? 'delivered' : 'loose';
            }
            closed = false;
          }
          commands.push({ start: previous, end: previous, elbow, selectorLine, line, action: command, cargo, closed, fishAt, draws: false });
          continue;
        }
        if (command !== 'MOVE') return fail('Use MOVE, GRAB and DROP with the gripper.', '使用夾爪時，以 MOVE 移動、GRAB 夾魚、DROP 放魚。');
      }
      if (!['MOVE', 'DRAW'].includes(command) || extra !== undefined ||
          ![x, y].every(n => decimal.test(n) && Number.isFinite(Number(n)))) {
        return fail('Enter MOVE x y or DRAW x y, with two numbers separated by spaces.',
          '請輸入 MOVE x y 或 DRAW x y，兩個數字用空格分開。');
      }
      if (!previous && command !== 'MOVE') {
        return fail('Start with MOVE to place the pen.', '第一行要用 MOVE 設定起點。');
      }
      const end = point(Number(x), Number(y));
      if (currentLevel().fishing && !previous && !samePoint(end,dock.home)) return fail('The gripper starts at H = (−3, 0.5).', '夾爪須從 H = (−3, 0.5) 出發。');
      const reach = K.reachability(end.x, end.y, L1, L2);
      if (!reach.reachable) {
        const blocked = reach.r <= 8 ? (previous ? linePath(previous, end) : linePath(point(end.x - .15, end.y), point(end.x + .15, end.y))) : '';
        return fail(`${pair(end)} is outside the reachable ring (0.70 ≤ r ≤ 4.70).`,
          `${pair(end)} 不在可達圓環內（0.70 ≤ r ≤ 4.70）。`, blocked);
      }
      if (previous) {
        // With both endpoints inside the outer disc, only the inner hole can block the segment.
        const closest = closestPoint(origin, previous, end);
        if (!K.reachability(closest.x, closest.y, L1, L2).reachable) {
          const radius = fixed(Math.hypot(closest.x, closest.y));
          return fail(`Both endpoints are reachable, but the line gets as close as ${radius} to the origin. It needs at least 0.70.`,
            `兩個端點都可達，但線段離原點最近只有 ${radius}，需要至少 0.70。`, linePath(previous, end));
        }
      }
      commands.push({ start: previous, end, draws: command === 'DRAW' || cargo === 'held', cargo, closed, fishAt, elbow, selectorLine, line });
      previous = end;
    }
    return commands.length ? { commands } : { error: ['Write a MOVE command to get started.', '先寫一行 MOVE 設定起點。'] };
  }

  function score(commands) {
    const level = currentLevel();
    const ink = commands.filter(step => step.draws && !samePoint(step.start, step.end));
    if (level.fishing) {
      if (commands.at(-1).cargo === 'delivered') return ['solved', ['Fish in the basket! Your route left room for the arm and the catch.', '魚已入簍！你選的路線，機械臂和夾起的魚都有空間通過。']];
      const last = commands.at(-1);
      if (last.cargo === 'loose') return ['incomplete', [`The fish is at ${pair(last.fishAt)}. Grip it again and carry it to B.`, `魚落在 ${pair(last.fishAt)}。可以再夾起，送到 B。`]];
      if (last.closed && last.cargo !== 'held') return ['incomplete', ['Jaws closed empty. Open with DROP, move over the fish, then GRAB.', '夾爪握緊了，但沒有夾到魚。用 DROP 打開，移到魚上再 GRAB。']];
      return ['incomplete', commands.at(-1).cargo === 'held' ? ['Fish aboard. Program the journey to B and DROP.', '已夾到魚。編寫送到 B 的路線，再放魚。'] :
        ['Close the jaws at F with a GRAB block.', '到 F 後，加入 GRAB 積木合上夾爪。']];
    }
    if (levelIndex === levels.length - 1) {
      return ['done', [`Program finished · ${ink.length} drawn segments.`, `執行完成 · 共畫了 ${ink.length} 條線段。`]];
    }
    if (level.continuous && (!samePoint(commands[0].end, level.points[0]) ||
        !samePoint(commands.at(-1).end, level.points.at(-1)) || commands.slice(1).some(step => !step.draws))) {
      return ['incomplete', ['Draw A → B → C without lifting the pen.', '請從 A 經 B 一筆畫到 C，途中不能抬筆。']];
    }
    if (!level.edges) {
      const [a, b] = level.points;
      const continuous = commands.slice(1).every(step => step.draws);
      if (continuous && samePoint(commands[0].end, a) && samePoint(commands.at(-1).end, b)) return ['solved', ['Ridgeline drawn! Every point of your stroke stayed in the reachable ring.', '山徑畫好了！從起點到終點，你的整條筆跡都在可達圓環內。']];
      return ['incomplete', ['Start at A and finish at B using one continuous stroke.', '請從 A 出發，用一筆連續畫到 B。']];
    }
    const intervals = level.edges.map(() => []);
    let extra = false;
    for (const { start, end } of ink) {
      const edge = level.edges.findIndex(([a, b], index) => {
        const t0 = positionOnEdge(start, a, b), t1 = positionOnEdge(end, a, b);
        if (t0 === null || t1 === null) return false;
        intervals[index].push([Math.min(t0, t1), Math.max(t0, t1)]);
        return true;
      });
      if (edge === -1) extra = true;
    }
    const hits = intervals.filter(coversEdge).length;
    const progress = [`${hits} / ${level.edges.length} guide lines drawn.`, `已畫出 ${hits} / ${level.edges.length} 條指定線段。`];
    if (extra) return ['incomplete', [`${progress[0]} Check for strokes outside the guide.`, `${progress[1]} 請檢查有沒有多畫的線段。`]];
    if (hits === level.edges.length) return ['solved', level.success ?? progress];
    return ['incomplete', progress];
  }

  function positionOnEdge(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = K.clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
    return samePoint(p, point(a.x + t * dx, a.y + t * dy)) ? t : null;
  }

  function coversEdge(intervals) {
    let reached = 0;
    for (const [start, end] of intervals.sort(([a], [b]) => a - b)) {
      if (start > reached + 1e-6) return false;
      reached = Math.max(reached, end);
    }
    return reached >= 1 - 1e-6;
  }

  function place(id, p, x = 'cx', y = 'cy') {
    $(id).setAttribute(x, p.x);
    $(id).setAttribute(y, -p.y);
  }

  function solutionsAt(target) {
    return K.inverse(target.x, target.y, L1, L2).solutions;
  }

  function drawArm(target, elbowIndex = activeBranch) {
    activeBranch = elbowIndex;
    activeTarget = target;
    const solutions = solutionsAt(target);
    $('activeElbow').textContent = solutions.length === 1 ? tr(['Branches meet', '兩分支重合']) : tr(elbowBranches[elbowIndex]);
    const { elbow, end, theta1, theta2 } = solutions[elbowIndex] ?? solutions[0];
    accentLinks([{x:0,y:0},elbow,end]);
    place('gameLink1', elbow, 'x2', 'y2');
    place('gameLink2', elbow, 'x1', 'y1');
    place('gameLink2', end, 'x2', 'y2');
    place('gameElbow', elbow);
    place('gameElbowCore', elbow);
    place('gamePen', end);
    $('gamePosition').textContent = `(${fixed(end.x)}, ${fixed(end.y)})`;
    $('gameTheta1').textContent = `${fixed(K.toDegrees(theta1))}°`;
    $('gameTheta2').textContent = `${fixed(K.toDegrees(theta2))}°`;
    const other = solutions[1 - elbowIndex];
    $('gameGhost').toggleAttribute('hidden', !comparison.checked || !other);
    if (other) $('gameGhost').setAttribute('points', `0,0 ${other.elbow.x},${-other.elbow.y} ${end.x},${-end.y}`);
  }

  const interpolate = (a, b, t) => point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);

  let displayedStep;
  function showCargo(target, step = {}) {
    if (!currentLevel().fishing) return;
    displayedStep = step;
    const position = step.cargo === 'held' ? target : step.fishAt ?? dock.fish;
    $('dockFish').setAttribute('transform', `translate(${coords(position)})`);
    $('dockJaws').setAttribute('transform', `translate(${coords(target)})`);
    $('dockJaws').classList.toggle('closed',!!step.closed);
    const status = step.cargo === 'delivered' ? ['Delivered ✓','已入簍 ✓'] : step.cargo === 'held' ? ['Holding fish','已夾住魚'] :
      step.closed ? ['Closed · empty','握緊 · 空爪'] : ['Jaws open','夾爪張開'];
    $('cargoState').textContent = tr(status);
    $('dockFish').classList.toggle('landed',step.cargo === 'delivered');
  }

  function collisionAt(target, obstacle, step) {
    const solutions = solutionsAt(target);
    const { elbow, end } = solutions[step.elbow] ?? solutions[0];
    const parts = [
      ['gameLink1', origin, elbow, .16, ['Link 1', '第一段連桿']],
      ['gameLink2', elbow, end, .12, ['Link 2', '第二段連桿']],
      ['gameElbow', elbow, elbow, .221, ['The elbow', '肘部']]
    ];
    if (currentLevel().fishing) parts.push(['dockJaws',end,end,.15,['The jaws','夾爪']]);
    if (step.cargo === 'held') parts.push(['dockFish',end,end,dock.payloadRadius,['The fish','魚身']]);
    for (const [id,a,b,radius,names] of parts) {
      const {at,gap} = dock.nearest(a,b,obstacle.a ?? obstacle,obstacle.b ?? obstacle);
      if (gap <= radius + obstacle.radius) return {id,at,names,obstacle};
    }
  }

  function firstCollision(commands, posts) {
    for (const step of commands) {
      const start = step.start ?? step.end;
      const count = Math.max(1, Math.ceil(distance(start, step.end) / .02));
      for (let i = 0; i <= count; i++) {
        const target = interpolate(start, step.end, i / count);
        for (const post of posts) {
          const collision = collisionAt(target, post, step);
          if (collision) return { step, target, collision };
        }
      }
    }
    return null;
  }

  function updateShelf(fresh = false) {
    const count = levels.length - 1;
    const earned = levels.slice(0, count).filter((_, i) => prints.collection[i]).length;
    $('printCount').textContent = earned + ' / ' + count;
    levelButtons.forEach((button, i) => button.classList.toggle('is-complete', Boolean(prints.collection[i])));
    const free = levelIndex === count;
    const svg = free ? prints.freeDrawing(prints.collection[count]) : prints.harbour(prints.collection, levelIndex, fresh);
    $('printPicture').innerHTML = svg;
    $('printTitle').textContent = free ? tr(['Free drawing', '自由作品']) : tr(['Clear Water Bay · HKUST', '清水灣・科大海岸']);
    $('printCaption').textContent = free ? '' : earned === count
      ? tr(['The harbour is lit and the catch is landed.', '海港已亮燈，魚也安全入簍。'])
      : tr([`${earned} of ${count} layers printed. Each route adds its own ink.`, `已印好 ${earned} / ${count} 層。每條完成的路線都會在這裏留下一筆。`]);
    const canDownload = free ? Boolean(prints.collection[count]) : earned === count;
    const link = $('downloadPrint');
    link.hidden = !canDownload;
    if (printUrl) URL.revokeObjectURL(printUrl);
    printUrl = undefined;
    if (canDownload) {
      printUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      link.href = printUrl;
      link.download = free ? 'my-plot.svg' : 'hkust-clear-water-bay.svg';
    }
  }

  function clearContact() {
    $('gameContact').setAttribute('hidden', '');
    blockList.querySelector('.is-current')?.classList.remove('is-current');
    document.querySelector('.plotter-collision')?.classList.remove('plotter-collision');
  }

  function showCollision({ step, target, collision }, ink) {
    const {id:part, at:contact, names:name, obstacle} = collision;
    const barrier = obstacle.bird ? ['gull’s keep-clear zone','海鷗的避讓圈'] : obstacle.net ? ['net','魚網'] : obstacle.a ? ['wall','牆身'] : ['post','圓柱'];
    showCargo(target,step);
    drawArm(target, step.elbow);
    $(part).classList.add('plotter-collision');
    place('gameContact', contact);
    $('gameContact').removeAttribute('hidden');
    $('gameInk').setAttribute('d', ink);
    highlightBlock(step.line);
    stop();
    const coordinate = `(${fixed(target.x)}, ${fixed(target.y)})`;
    setMessage('error', [
      `Block ${step.line} · ${name[0]} hits the ${barrier[0]} at tool position ${coordinate}.`,
      `第 ${step.line} 塊 · 工具在 ${coordinate} 時，${name[1]}碰到${barrier[1]}。`
    ]);
  }

  function drawLabels() {
    $('gameTicks').innerHTML = [-4, -3, -2, -1, 1, 2, 3, 4].map(n =>
      `<text x="${n}" y=".3" text-anchor="middle">${n}</text><text x="-.12" y="${-n + .08}" text-anchor="end">${n}</text>`).join('');
    const { points, edges } = currentLevel();
    $('dockScene').toggleAttribute('hidden', !currentLevel().fishing);
    $('gameGuide').setAttribute('d', edges ? edges.map(([a, b]) => linePath(a, b)).join('') : '');
    $('gameWaypoints').innerHTML = points.map(({ x, y }, i) =>
      `${currentLevel().fishing ? '' : `<circle cx="${x}" cy="${-y}" r=".08"/>`}<text x="${x + (currentLevel().fishing ? .34 : .13)}" y="${-y - .15}">${letter(i)}</text>`).join('');
    $('gamePoints').innerHTML = points.map((p, i) => `<li><b>${letter(i)}</b> ${pair(p)}</li>`).join('');
    $('gamePoints').hidden = !points.length;
  }

  function setMessage(phase, text) {
    message = text;
    $('gameStatus').dataset.phase = phase;
    $('viewHarbour').hidden = phase !== 'solved';
    $('gameStatus').textContent = tr(message);
  }

  function setRunning(running) {
    runButton.disabled = running;
    program.readOnly = running;
    blockList.inert = running;
    $('gameRunBlocks').disabled = running;
    $('sketchTools').inert = running;
    document.querySelectorAll('[data-add-block]').forEach(button => { button.disabled = running; });
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    setRunning(false);
  }

  function translate() {
    const level = currentLevel();
    $('game-level-heading').textContent = tr(level.title);
    $('gameTask').textContent = tr(level.task);
    $('gameHintText').textContent = tr(level.hint);
    if (level.fishing) {
      const built = [3,4].filter(i => prints.collection[i]).length;
      $('dockSource').textContent = tr([`${built}/2 structures use your saved strokes. Missing structures use their plan outlines.`,
        `目前 ${built}/2 組結構沿用你已完成的筆跡，未完成的部分按圖則放置。`]);
    }
    $('gameStatus').textContent = tr(message);
    $('gameBoardTitle').textContent = tr(level.fishing ? ['Deck-mounted fishing arm, gulls above the pier and basket on deck','架在棧板上的釣臂、板上的海鷗和魚簍'] : ['Two-link drawing arm and its reachable workspace', '雙連桿畫圖機械臂及其可達範圍']);
    renderBlocks();
    $('boardTool').options[0].textContent = tr(blockNames.DRAW);
    $('boardTool').options[1].textContent = tr(blockNames.MOVE);
    if (activeTarget) { drawArm(activeTarget); showCargo(activeTarget,displayedStep); }
    updateShelf();
  }

  const rows = () => program.value.split(/\r?\n/);
  const blockNames = { MOVE: ['Lift & move', '抬筆移動'], DRAW: ['Draw line', '畫直線'] };

  function renderBlocks() {
    const lines = rows().map((text, index) => ({ text: text.trim(), index })).filter(row => row.text);
    blockList.replaceChildren();
    lines.forEach(({ text, index }, order) => {
      const [command, x, y, extra] = text.split(/\s+/);
      const name = command.toUpperCase();
      const valid = Object.hasOwn(blockNames, name) && x !== undefined && y !== undefined && extra === undefined;
      const block = document.createElement('li');
      block.className = 'plotter-block';
      block.dataset.line = index + 1;
      block.dataset.kind = valid ? name : 'invalid';
      const handle = document.createElement('span');
      handle.className = 'plotter-handle';
      handle.textContent = '⠿';
      handle.draggable = true;
      handle.setAttribute('aria-hidden', 'true');
      handle.addEventListener('dragstart', event => {
        draggedBlock = { index };
        event.dataTransfer.setData('application/x-plotter-block', 'move');
      });
      const isElbow = name === 'ELBOW' && /^(UP|DOWN)$/i.test(x) && y === undefined;
      const isGrip = (name === 'GRAB' || name === 'DROP') && x === undefined;
      if (isGrip) block.dataset.kind = 'GRIP';
      if (isElbow) block.dataset.kind = 'ELBOW';
      const label = document.createElement('b');
      label.textContent = valid ? tr(blockNames[name]) : text;
      if (isGrip) label.textContent = tr(name === 'GRAB' ? ['GRAB · Close jaws','GRAB · 握緊'] : ['DROP · Release','DROP · 放開']);
      block.append(handle, label);
      if (isElbow) {
        label.textContent = tr(['Elbow', '肘位']);
        const side = document.createElement('select');
        side.setAttribute('aria-label', tr([`Elbow at block ${order + 1}`, `第 ${order + 1} 塊的肘位`]));
        for (const [value, names] of [['UP', ['UP', 'UP 朝上']], ['DOWN', ['DOWN', 'DOWN 朝下']]]) {
          side.add(new Option(tr(names), value));
        }
        side.value = x.toUpperCase();
        side.addEventListener('change', () => updateProgram(rows().with(index, 'ELBOW ' + side.value).join('\n'), false));
        block.append(side);
      }
      if (valid) {
        for (const [axis, coordinate] of [['x', x], ['y', y]]) {
          const field = document.createElement('label');
          field.textContent = axis;
          const input = document.createElement('input');
          input.type = 'text';
          input.inputMode = 'decimal';
          input.value = coordinate;
          input.setAttribute('aria-label', tr([`Block ${order + 1}, ${axis}`, `第 ${order + 1} 塊積木的 ${axis}`]));
          input.addEventListener('input', () => {
            const lines = rows();
            const values = lines[index].trim().split(/\s+/);
            values[axis === 'x' ? 1 : 2] = input.value.trim().replace(/\s+/g, '?') || '?';
            updateProgram(lines.with(index, values.join(' ')).join('\n'), false);
          });
          field.append(input);
          block.append(field);
        }
      }
      const controls = document.createElement('div');
      controls.className = 'plotter-reorder';
      for (const [symbol, action, names, disabled, handler] of [
        ['↑', 'up', ['Move up', '上移'], order === 0, () => reorder(index, lines[order - 1].index, 'up')],
        ['↓', 'down', ['Move down', '下移'], order === lines.length - 1, () => reorder(index, lines[order + 1].index + 1, 'down')],
        ['×', 'delete', ['Delete block', '刪除積木'], false, () => {
          const lines = rows();
          lines.splice(index, 1);
          updateProgram(lines.join('\n'));
          const next = blockList.children[Math.min(order, blockList.children.length - 1)];
          (next?.querySelector('[data-action="delete"]') ?? document.querySelector('[data-add-block]')).focus();
        }]
      ]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = symbol;
        button.dataset.action = action;
        button.setAttribute('aria-label', `${tr(names)} · ${order + 1}`);
        button.disabled = disabled;
        button.addEventListener('click', handler);
        controls.append(button);
      }
      block.append(controls);
      blockList.append(block);
    });
  }

  function updateProgram(value, rebuild = true) {
    program.value = drafts[levelIndex] = value;

    nextButton.hidden = true;
    $('gameInk').setAttribute('d', '');
    $('gameBlocked').setAttribute('d', '');
    clearContact();
    sketchPreview();
    if (rebuild) renderBlocks();
    setMessage('ready', ['Ready to run.', '可以執行程式了。']);
  }

  function reorder(from, before, action) {
    const lines = rows();
    const [text] = lines.splice(from, 1);
    const index = before - Number(from < before);
    lines.splice(index, 0, text);
    updateProgram(lines.join('\n'));
    if (action) {
      const block = blockList.querySelector(`[data-line="${index + 1}"]`);
      (block.querySelector(`[data-action="${action}"]:enabled`) ?? block.querySelector('button:enabled')).focus();
    }
  }

  function insertBlock(type, before = rows().length, focus = false) {
    const lines = rows();
    const index = program.value.trim() ? before : 0;
    if (!program.value.trim()) lines.length = 0;
    const tail = lines.filter(line => /^\s*(MOVE|DRAW)\s/i.test(line)).at(-1)?.trim().split(/\s+/).slice(1, 3);
    const coords = tail?.length === 2 ? tail.join(' ') : '1 1';
    lines.splice(index, 0, type === 'ELBOW' ? 'ELBOW UP' : ['GRAB','DROP'].includes(type) ? type : `${type} ${coords}`);
    updateProgram(lines.join('\n'));
    if (focus) {
      const input = blockList.querySelector(`[data-line="${index + 1}"] :is(input, select, button:enabled)`);
      input.focus();
      if (input.tagName === 'INPUT') input.select();
    }
  }

  function sketchPreview() {
    const draft = compile(program.value);
    const guide = draft.commands?.filter(step => step.draws).map(step => linePath(step.start, step.end)).join('') ?? '';
    $('gameSketch').setAttribute('d', guide);
    if (draft.commands?.length) drawArm(draft.commands[0].end, draft.commands[0].elbow);
    if (currentLevel().fishing) showCargo(draft.commands?.[0]?.end ?? dock.home);
    $('undoStroke').disabled = !program.value.trim();
  }

  function highlightBlock(line) {
    blockList.querySelector('.is-current')?.classList.remove('is-current');
    blockList.querySelector(`[data-line="${line}"]`)?.classList.add('is-current');
  }

  function bayMotif(index) {
    const piles = '<path d="M-2.27-.56h4.54v.12h-4.54Z" fill="#aa9983"/><path d="M-2.22.67h.44m3.56 0h.44" stroke="#91afa2" stroke-width=".06"/>';
    switch (index) {
      case 0: return '<path d="M.62-.89q1.65.22 3.25-.01l-.53.54H1.19Z" fill="#dca992" stroke="#a17e6d" stroke-width=".045"/><path d="M.6-.20q.42-.09.8 0t.8 0 .8 0 .8 0" fill="none" stroke="#a0bcb0" stroke-width=".04"/>';
      case 1: return '<path d="m-4.7 .99 2.65-1.46 4.72-.17 1.64-.47.45.11-1.98.66-4.65.18-2.48 1.4Z" fill="#d6c9af"/>' +
        `<g opacity=".80">${prints.waterSportsCenter(1, -3, .125)}</g>`;
      case 2: return '<path d="M-5.2.48-3.3-.78-2 0m4 0 1.32-.96 1.88 1.26" fill="none" stroke="#86a697" stroke-linejoin="round" stroke-width=".07"/>';
      case 3: return piles;
      case 4: return '<path d="M2.4.14h1.7L5.2-.3v.16l-1.1.44H2.4Z" fill="#bbaf96"/><path d="M2.76.28v.92m1.04-.92v.92" stroke="#b2a791" stroke-width=".1"/>';
      case 5: return prints.beacon(4.7,0,.036,true);
      case 6: return prints.beacon(-4.48,.61,.021) +
        '<path d="m4.87.16.33-.07v1.63l-.35.09-.14-.26Z" fill="#b1bdab"/><path d="m4.87.10.33-.07v.17l-.33.06Z" fill="#cabb9f"/><path d="m3.67.35 1.19-.45m-1.14.43v.24m.48-.43v.25m.49-.43v.24" fill="none" stroke="#91a29c" stroke-width=".035"/>';
      default: return '<path d="M-4.7 2.5h.8m.16 0h.31m6.1.8h.8m.16 0h.31" stroke="#9abeb6" stroke-width=".045" stroke-linecap="round"/>';
    }
  }

  function loadLevel(index) {
    stop();
    levelIndex = index;
    activeBranch = 0;
    const elbowTools = !!currentLevel().posts || index === levels.length - 1;
    $('elbowTool').hidden = $('comparePose').hidden = !elbowTools;
    $('activeElbow').hidden = !elbowTools;
    const fishing = !!currentLevel().fishing;
    $('boardTool').value = fishing ? 'MOVE' : 'DRAW';
    $('boardTool').disabled = fishing;
    $('gameBoard').classList.toggle('fishing',fishing);
    const waterline = [-.57, .45, 1.3, .65, 1.12, 1.32, 1.43, .85][index];
    $('bayHorizon').setAttribute('transform', `translate(0 ${waterline - 1.43})`);
    $('bayMotif').innerHTML = bayMotif(index);
    $('gameBoard').dataset.mission = index;
    $('rodFoot').toggleAttribute('hidden',!fishing);
    $('dockBasket').setAttribute('transform',`translate(${coords(dock.basket)})`);
    for (const id of ['grabTool','dropTool','cargoState','dockNotes']) $(id).hidden = !fishing;
    document.querySelector('[data-add-block="DRAW"]').hidden = fishing;
    $('dockNotes').open = false;
    program.value = drafts[index];
    levelButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    $('gameInk').setAttribute('d', '');
    $('gameBlocked').setAttribute('d', '');
    nextButton.hidden = true;
    $('gameHint').open = false;
    clearContact();
    const posts = currentLevel().posts || [];
    $('gamePosts').innerHTML = posts.map(post => post.bird ?
      `<g transform="translate(${coords(post)})"><circle r="${post.radius}" class="gull-zone"/><use href="#gull-${post.bird}"/></g>` : post.a ?
      `<line class="dock-wall ${post.net ? 'dock-net' : ''}" x1="${post.a.x}" y1="${-post.a.y}" x2="${post.b.x}" y2="${-post.b.y}" stroke-width="${2*post.radius}"/><line class="dock-grain" x1="${post.a.x}" y1="${-post.a.y}" x2="${post.b.x}" y2="${-post.b.y}"/>` : `<circle cx="${post.x}" cy="${-post.y}" r="${post.radius}" class="plotter-obstacle"/><text x="${post.x}" y="${-post.y + .09}" class="plotter-obstacle-label">!</text>`).join('');
    $('gameObstacleKey').hidden = !posts.length;
    comparison.checked = false;
    translate();
    drawLabels();
    sketchPreview();
    drawArm(currentLevel().points[0] || point(1, 1), Number(/^ELBOW UP/i.test(program.value)));
    setMessage('ready', ['Ready to run.', '可以執行程式了。']);
  }

  function finish(commands) {
    stop();
    clearContact();
    const [phase, text] = score(commands);
    const solved = phase === 'solved';
    const makesArt = solved || (phase === 'done' && commands.some(step => step.draws && !samePoint(step.start, step.end)));
    if (makesArt) {
      prints.save(levelIndex, $('gameInk').getAttribute('d'));
      updateShelf(true);
      nextButton.hidden = !solved;
    }
    const complete = solved && levels.slice(0, -1).every((_, i) => prints.collection[i]);
    setMessage(phase, complete ? [text[0] + ' All seven harbour layers are printed.', text[1] + '七層海港圖已全部印好。'] : text);
  }

  function run() {
    stop();
    clearContact();
    nextButton.hidden = true;
    $('gameInk').setAttribute('d', '');

    $('gameSketch').setAttribute('d', '');
    const { commands, error, blocked, line } = compile(program.value);
    if (currentLevel().fishing) { drawArm(dock.home); showCargo(dock.home); }
    const finishRun = () => {
      if (!error) return finish(commands);
      stop();
      if (line) highlightBlock(line);
      setMessage('error',error);
    };
    $('gameBlocked').setAttribute('d', blocked || '');
    if (error && (!currentLevel().fishing || !commands?.length)) {
      if (line) highlightBlock(line);
      setMessage('error', error);
      return;
    }
    const [first, ...steps] = commands;
    const posts = currentLevel().posts;
    const impact = posts && firstCollision(commands, posts);
    drawArm(first.end, first.elbow);
    if (impact?.step === first) {
      showCollision(impact, '');
      return;
    }
    if (!steps.length || reduceMotion.matches) {
      if (impact) {
        const drawn = [];
        for (const step of steps) {
          if (step.draws) drawn.push(linePath(step.start, step === impact.step ? impact.target : step.end));
          if (step === impact.step) break;
        }
        showCollision(impact, drawn.join(''));
        return;
      }
      $('gameInk').setAttribute('d', steps.filter(step => step.draws).map(step => linePath(step.start, step.end)).join(''));
      drawArm(commands.at(-1).end, commands.at(-1).elbow);
      showCargo(commands.at(-1).end,commands.at(-1));
      finishRun();
      return;
    }

    setRunning(true);
    if (window.matchMedia('(max-width: 760px)').matches) {
      $('gameBoard').scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
    let stepIndex = 0, started, holding = false, ink = '';
    const showLine = () => {
      const step = steps[stepIndex];
      if (step.elbow !== activeBranch) {
        holding = true;
        highlightBlock(step.selectorLine);
        setMessage('running', [`Block ${step.selectorLine} · The two poses meet at ${pair(step.start)}. Leave on the new branch.`,
          `第 ${step.selectorLine} 塊 · 兩組姿態在 ${pair(step.start)} 重合。從這裏沿新的分支離開。`]);
        return;
      }
      highlightBlock(step.line);
      if (step.action) {
        showCargo(step.end,step);
        setMessage('running',step.action === 'GRAB' ? ['GRAB · Close jaws','GRAB · 握緊夾爪'] : ['DROP · Open jaws','DROP · 放開夾爪']);
        return;
      }
      if (currentLevel().fishing) {
        setMessage('running', [`Move ${step.cargo === 'held' ? 'with fish' : 'to fish'} · ${pair(step.end)}`,`${step.cargo === 'held' ? '帶魚移動' : '移動夾爪'} · ${pair(step.end)}`]);
        return;
      }
      setMessage('running', [`Block ${step.line} · ${step.draws ? 'Drawing' : 'Pen up'} to ${pair(step.end)}`,
        `第 ${step.line} 塊 · ${step.draws ? '畫線' : '抬筆移動'}到 ${pair(step.end)}`]);
    };
    showLine();
    function animate(now) {
      const { start, end, draws } = steps[stepIndex];
      started ??= now;
      if (holding) {
        if (now - started < 750) {
          frame = requestAnimationFrame(animate);
          return;
        }
        holding = false;
        drawArm(start, steps[stepIndex].elbow);
        showLine();
        started = now;
      }
      const duration = steps[stepIndex].action ? 450 : posts ? 1050 : K.clamp(distance(start, end) * 230, 120, 1050);
      const progress = Math.min(1, (now - started) / duration);
      const target = interpolate(start, end, progress);
      if (steps[stepIndex] === impact?.step && distance(start, target) >= distance(start, impact.target)) {
        showCollision(impact, ink + (draws ? linePath(start, impact.target) : ''));
        return;
      }
      drawArm(target, steps[stepIndex].elbow);
      showCargo(target,steps[stepIndex]);
      if (draws) $('gameInk').setAttribute('d', ink + linePath(start, target));
      if (progress === 1) {
        if (draws) ink += linePath(start, end);
        stepIndex++;
        if (stepIndex === steps.length) {
          finishRun();
          return;
        }
        started = now;
        showLine();
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  levelButtons.forEach((button, i) => button.addEventListener('click', () => loadLevel(i)));
  program.addEventListener('input', () => updateProgram(program.value));
  comparison.addEventListener('change', () => drawArm(activeTarget));
  document.querySelectorAll('[data-add-block]').forEach(button => {
    button.draggable = true;
    button.addEventListener('click', () => insertBlock(button.dataset.addBlock, undefined, true));
    button.addEventListener('dragstart', event => {
      draggedBlock = { type: button.dataset.addBlock };
      event.dataTransfer.setData('application/x-plotter-block', 'add');
    });
  });
  blockList.addEventListener('dragover', event => {
    if (!draggedBlock || runButton.disabled) return;
    event.preventDefault();
    const block = event.target.closest('li');
    if (blockList.querySelector('.is-drop') !== block) {
      blockList.querySelector('.is-drop')?.classList.remove('is-drop');
      block?.classList.add('is-drop');
    }
  });
  blockList.addEventListener('drop', event => {
    if (!draggedBlock || runButton.disabled) return;
    event.preventDefault();
    const block = event.target.closest('li');
    const before = block ? Number(block.dataset.line) - 1 : rows().length;
    if (draggedBlock.type) insertBlock(draggedBlock.type, before);
    else reorder(draggedBlock.index, before);
  });
  document.addEventListener('dragend', () => {
    draggedBlock = undefined;
    blockList.querySelector('.is-drop')?.classList.remove('is-drop');
  });
  const board = $('gameBoard');
  board.addEventListener('click', event => {
    if (runButton.disabled) return;
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(board.getScreenCTM().inverse());
    const touched = point(local.x, -local.y);
    const marked = currentLevel().points.find(p => distance(touched, p) <= .27);
    const rim = currentLevel().fishing && distance(touched,dock.turn) < .22 ? dock.turn : null;
    const picked = marked ?? rim ?? point(Math.round(touched.x * 4) / 4, Math.round(touched.y * 4) / 4);
    const lines = rows().filter(line => line.trim());
    if (lines.length >= 60) {
      setMessage('error', ['The press holds 60 blocks. Remove one before adding another.', '印刷機可容納 60 塊積木。請先移除一塊。']);
      return;
    }
    const command = lines.some(line => /^\s*MOVE\s/i.test(line)) ? $('boardTool').value : 'MOVE';
    lines.push(command + ' ' + picked.x + ' ' + picked.y);
    updateProgram(lines.join('\n'));
    setMessage('ready', [`Added ${command} ${picked.x} ${picked.y}. Run to test your path.`, `已加入 ${command} ${picked.x} ${picked.y}。啟動印刷機即可測試路徑。`]);
  });
  $('undoStroke').addEventListener('click', () => updateProgram(rows().filter(line => line.trim()).slice(0, -1).join('\n')));
  $('gameRunBlocks').addEventListener('click', run);
  runButton.addEventListener('click', run);
  $('gameReset').addEventListener('click', () => {
    drafts[levelIndex] = currentLevel().start;
    loadLevel(levelIndex);
  });
  nextButton.addEventListener('click', () => {
    loadLevel(levelIndex + 1);
    levelButtons[levelIndex].focus();
  });
  window.addEventListener('languagechange', translate);
  const entry = document.getElementById(location.hash.slice(1))?.closest('[data-game-level]');
  loadLevel(entry ? Number(entry.dataset.gameLevel) : 0);
});
