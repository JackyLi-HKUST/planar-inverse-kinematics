// All layers share the same landscape. Only completed pen strokes enter the plate.
window.PlotterPrints = (() => {
  const centre = { x: 354, y: 96, scale: 1 };
  // Map the player's two-unit square onto the sixteen-unit window in the print.
  const windowScale = 8 * centre.scale;
  const layers = [
    ['translate(40 148) scale(18)', '#99593f'],           // sail above the hull
    [`translate(${centre.x - windowScale} ${centre.y + 3 * windowScale}) scale(${windowScale})`, '#425e63'],
    ['translate(151 75) scale(28 11)', '#587a71'],        // distant ridge
    ['translate(274 143) scale(13 18)', '#4a6061'],       // piles under the pier
    ['translate(70 134) scale(62)', '#4a6061'],           // deck above both piles
    ['translate(14.4 81) scale(38 10)', '#ae783d'],      // two rays from the lantern
    ['translate(274 128.85) scale(9 6.4)', '#356f79']          // route of the carried fish
  ];
  const key = 'math3900.plotter.clearwater.v4';
  const validInk = ink => typeof ink === 'string' && ink.length > 0 && ink.length < 18000 && /^[ML0-9.e+\-\s]+$/.test(ink);
  let collection = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === 'object') {
      collection = Object.fromEntries(Object.entries(saved).filter(([i, ink]) => /^[0-7]$/.test(i) && validInk(ink)));
    } else {
      // Carry over only prints with the same geometric objective.
      const previous = JSON.parse(localStorage.getItem('math3900.plotter.harbour.v3'));
      for (const i of [0,1,2,3,4,5,7]) if (validInk(previous?.[i])) collection[i] = previous[i];
      const harbour = JSON.parse(localStorage.getItem('math3900.plotter.harbour.v2'));
      for (const i of [0,1,2,3,4,7]) if (!collection[i] && validInk(harbour?.[i])) collection[i] = harbour[i];
      const old = JSON.parse(localStorage.getItem('math3900.plotter.ink.v1'));
      for (const [from, to] of [[2,0], [3,1], [4,2], [5,3], [6,7]]) {
        if (!collection[to] && validInk(old?.[from])) collection[to] = old[from];
      }
    }
  } catch { /* Private browsers may restrict local storage. */ }
  for (let i = 0; i < layers.length; i++) {
    if (validInk(collection[i])) CourseProgress.mark('ink-' + i);
  }

  function save(index, ink) {
    if (!validInk(ink)) return;
    collection[index] = ink;
    if (index < layers.length) CourseProgress.mark('ink-' + index);
    try { localStorage.setItem(key, JSON.stringify(collection)); } catch { /* Available for this session. */ }
  }

  const paper = '<rect width="480" height="192" fill="#fff3d9"/>';
  function stroke(ink, transform, colour, highlight = false, trail = false) {
    if (!validInk(ink)) return '';
    return `<path class="player-ink${highlight ? ' fresh-ink' : ''}" transform="${transform}" d="${ink}" fill="none" stroke="${colour}" stroke-width="${trail ? 1.4 : 1.9}" ${trail ? 'stroke-dasharray="3 2"' : ''} vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // The lamp is the local origin so the player's two rays meet at its lens.
  function beacon(x, y, scale, lit = false) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-18 40h30" fill="none" stroke="#b4d4c7" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M-12 37V19a12 12 0 0 1 24 0v18Z" fill="#f7f4df" stroke="#66817d" stroke-width="1"/>
      <path d="M-12 31q12 1.8 24 0v6h-24Z" fill="#516660"/>
      <path d="M-1.5 8V1m3 7V0" fill="none" stroke="#62806d" stroke-width="1.2"/>
      ${lit ? '<circle r="4" fill="#cfe596" opacity=".45"/>' : ''}
      <circle r="1.55" fill="${lit ? '#a3d572' : '#759f81'}" stroke="#496d55" stroke-width=".7"/>
    </g>`;
  }

  // The square opening runs from (0,0) to (16,16) on the front elevation.
  function waterSportsCenter(x, y, scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-linejoin="round">
      <path d="m-26 17 12 3H19l3 2-9 2h-33l-10-3Z" fill="#d6c9af"/>
      <path d="m-25-7 12-3v31l-12-4Z" fill="#afbab1"/>
      <path d="M-13-10h32v31h-32Z" fill="#e1e0cf"/>
      <path d="M10-10v-3h6v3Z" fill="#dcb34c"/>
      <path d="m-24-5.7 11-2.5h27v4.8h-27L-24-.9Z" fill="#617a7b"/>
      <path d="m-25 .1 12-2.9h30v2h-30l-12 2.9Z" fill="#e7b949"/>
      <path d="m-23 5 8-1.7v5.9l-8 1.2Z M-11 2h7v6h-7Z" fill="#8da6a2"/>
      <rect width="16" height="16" fill="#b4cfca"/>
    </g>`;
  }

  function harbour(inks, current, fresh) {
    const ink = layers.map(([transform, colour], i) => stroke(inks[i], transform, colour, fresh && i === current, i === 6)).join('');
    // The ridge mission saves a continuous walk as a series of separate M/L pairs.
    const ridge = validInk(inks[2]) ? inks[2].trim().replaceAll('M', 'L') : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 192" role="img" aria-label="HKUST at Clear Water Bay / 科大清水灣海岸">
      <title>Clear Water Bay · HKUST</title>
      <desc>A sailboat and an offshore beacon face the yellow-trimmed Water Sports Center on the pier. 清水灣上，帆船與航標遙對碼頭旁黃邊灰牆的水上活動中心。</desc>
      <rect width="480" height="192" fill="#faf1dd"/>
      <circle cx="99" cy="37" r="16" fill="#eeb575"/>
      <path d="M0 89q16-5 33-15t32-9l30 10q28 12 56 9t56-9q19-8 33-8t34-9q18-11 29-9t29 9l32 13v34H0Z" fill="#d4ddc9"/>
      ${ridge ? `<path transform="${layers[2][0]}" d="M-4.9 2.4Q-3.4 .9-2 0 ${ridge} Q3 .45 4 1.2V3H-4.9Z" fill="#bac9b1"/>` : ''}
      <path d="M0 98q20-14 38-13t30-6q17-9 36 0t37 5q19-7 37-4t35-8q18-14 37-9t38-4l42-5v54H0Z" fill="#a0b9a6"/>
      <path d="M0 100h480v92H0Z" fill="#8bc5bd"/>
      <path d="M0 144q80-3 160 4t178-5q78-7 142-3v52H0Z" fill="#7ab9b5"/>
      <path d="M243 95q28-9 45-20t41-10q32-3 56-16t53-17q23-3 42 3v83l-32 3-58-6q-29-3-54 1-25 3-48-7Z" fill="#719986"/>
      <path d="M243 95q20 5 43 9t42 8q20 2 40-1t46 2q34 6 66 1v6q-33 4-66-2t-53-2q-24 5-51-3l-29-7q-19-3-38-9Z" fill="#dfd2b2"/>
      <g fill="none" stroke="#d5e6d6" stroke-width="1.3" stroke-linecap="round">
        <path d="M15 112h20m64-5h23m-18 4h9m39 28h26m29-11h11m-206 32h28m71 13h29m205-30h21m65-9h17"/>
      </g>
      <ellipse cx="311" cy="78" rx="30" ry="3" fill="#678c7b"/>
      <g transform="translate(311 70)">
        <path d="m-34-7 3 12q29 5 63-5l2-13Z" fill="#648989"/>
        <g fill="#f0edda"><path d="M-35-8q32-12 67-7l5 4q-39 10-72 6Z"/><path d="M-33-2q29 4 67-6l-.7 3Q-1 5-32 1Z"/><path d="M-31 4q26 4 63-6l-.8 3Q-2 11-30 7Z"/></g>
      </g>
      <g transform="translate(427 105) scale(.76)">
        <ellipse cy="1" rx="28" ry="4.5" fill="#dcd3b7"/>
        <path d="M-15 0q4-13 19-25 11-8 17-16-2 14-14 26L-4 0Z" fill="#cf6650"/>
        <path d="M-3 0q-8-10-8-18 0-10 8-19-3 12 5 20L15 0Z" fill="#ad5144"/>
      </g>
      ${inks[0] ? '<path d="M58 130 103 130 76 85Z" fill="#f5e7c7"/>' : ''}
      <path d="M44 132q32 4 65-1l-10 11H57Z" fill="#ba7858"/>
      <path d="M38 146h50m6-1h7" fill="none" stroke="#c4dbce" stroke-width="1.4" stroke-linecap="round"/>
      ${inks[5] ? '<path d="M124.6 65 193 81 124.6 97Z" fill="#f3d38b" opacity=".45"/>' : ''}
      ${beacon(193,81,1,Boolean(inks[5]))}
      <path d="m315 134 22-15 31-3 23-6 8 1-29 10-31 3-22 14Z" fill="#d7c9ac"/>
      ${waterSportsCenter(centre.x, centre.y, centre.scale)}
      <path d="m317 132 19-13m-18 12v3m9-10v4m9-10v4" fill="none" stroke="#718681" stroke-width="1"/>
      <path d="M228 134h90v3h-90Z" fill="#d7c9ac"/>
      <path d="M245 154h13m36 0h11" fill="none" stroke="#bed7ca" stroke-width="1.3" stroke-linecap="round"/>
      ${ink}
      ${inks[6] ? '<g transform="translate(300 130)"><path d="M-6-3q6-3 12 0l-2 7h-8Z" fill="#e2ad6b" stroke="#79553e"/><path d="m-5-6 3 2q3-4 7 0-4 3-7 0l-3 2Z" fill="#b76139"/></g>' : ''}
      <text x="467" y="184" text-anchor="end" fill="#284f57" font-family="system-ui,sans-serif" font-size="9" font-weight="700" letter-spacing=".8">HKUST · CLEAR WATER BAY</text>
    </svg>`;
  }
  function freeDrawing(ink) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 192" role="img" aria-label="Your drawing / 你的作品">${paper}${stroke(ink, 'translate(240 96) scale(19)', '#315c56')}</svg>`;
  }
  return { collection, save, harbour, freeDrawing, beacon, waterSportsCenter };
})();
