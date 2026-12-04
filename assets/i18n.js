const translations = {
  en: {
    brand: 'The Geometry of Reaching', navExplore: 'EXPLORE', navPlayground: 'Playground', navGuide: 'How it works', navOnPage: 'ON THIS PAGE', navLiveModel: 'Live model', navReading: 'Reading the maths', offline: 'Works fully offline', eyebrow: 'INTERACTIVE MATHEMATICS', homeTitle: 'How does a robot arm reach a point?', homeLede: 'Move the target. Watch geometry turn its position into two possible sets of joint angles.', learnLink: 'See the derivation', ik: 'Inverse', fk: 'Forward', geometry: 'Geometry', workspace: 'Workspace', dragHint: 'Drag the target', target: 'Target', elbowPositions: 'Elbow positions', reachable: 'REACHABLE · 2 SOLUTIONS', unreachable: 'UNREACHABLE · 0 SOLUTIONS', tangent: 'BOUNDARY · 1 SOLUTION', infinite: 'SINGULAR · INFINITELY MANY SOLUTIONS', targetPosition: 'Target position', jointAngles: 'Joint angles', linkLengths: 'Link lengths', chooseSolution: 'Choose a solution', elbowUp: 'θ₂ > 0', elbowDown: 'θ₂ < 0', liveCalculation: 'LIVE CALCULATION', whatSeeing: 'WHAT YOU ARE SEEING', oneTargetTitle: 'One target can have two answers.', circleOneTitle: 'The elbow lies on two circles', circleOneText: 'It must be L₁ from the base and L₂ from the target. Their intersections are the only possible elbow positions.', circleTwoTitle: 'Two intersections, two poses', circleTwoText: 'The two intersections sit on opposite sides of OT. Their elbow angles have opposite signs, but both arms reach the same point.', circleThreeTitle: 'No intersection, no solution', circleThreeText: 'If the target is too far away—or too close when the links differ—the arm cannot reach it.', walkthrough: 'Walk through the mathematics', navDistance: 'Distance', navElbow: 'Elbow angle', navShoulder: 'Shoulder angle', navTwoSolutions: 'Two solutions', notebook: 'INTERACTIVE NOTEBOOK', guideTitle: 'From a target (x, y) to joint angles', guideLede: 'A geometric derivation of inverse kinematics—one small step at a time.', given: 'GIVEN', stepDistance: 'DISTANCE TO THE TARGET', pythagorasTitle: 'First, make a triangle.', pythagorasText: 'The target and the two links form a triangle. Its third side is the straight-line distance r from the base to the target.', whyMatters: 'Why this matters', distanceNote: 'Once we know all three side lengths, the law of cosines can reveal an angle.', tryIt: 'TRY IT', dragTargetSmall: 'Drag the target to change x, y and r.', stepElbow: 'THE ELBOW ANGLE', cosineTitle: 'Use the law of cosines.', cosineText: "For the internal triangle angle, the law of cosines gives the same information as the robot's signed elbow angle θ₂.", plusMinusText: 'The ± sign is our first clue: cosine does not distinguish a bend above the line from its mirror image below.', circleConstruction: 'CIRCLE CONSTRUCTION', circleDemoText: 'L₁ and L₂ are the link lengths—and the radii of these two circles. Their intersections are legal elbow positions.', stepShoulder: 'THE SHOULDER ANGLE', shoulderTitle: 'Aim, then subtract the offset.', shoulderText: 'atan2(y, x) points from the base toward the target. A second atan2 measures how far the first link must rotate away from that line.', atanNote: 'atan2(y, x) measures the direction of a nonzero vector in the correct quadrant. When x = 0 and y is nonzero, it gives +90° or −90°.', angleBreakdown: 'ANGLE BREAKDOWN', stepTwo: 'WHY TWO SOLUTIONS?', twoTitle: 'One point, two configurations.', twoText: 'Changing the sign of θ₂ selects the other circle intersection. Recalculate θ₁ with that signed value and the end effector stays at exactly the same target.', compareSolutions: 'COMPARE SOLUTIONS', switchPose: 'Switch pose', sameTarget: 'Both poses land on the same target.', edgeCases: 'EDGE CASES', whenSolutions: 'When are there 0, 1, or 2 solutions?', zeroSolutions: '0 solutions', zeroText: 'The circles do not meet. The target lies outside the reachable ring.', oneSolution: '1 solution', oneText: 'The circles touch. The links are fully extended or folded.', twoSolutions: '2 solutions', twoCaseText: 'The circles cross. Both signs of θ₂ are possible.', backPlayground: 'Back to the playground', footerText: 'Built as an approachable MATH3900 exploration of inverse problems.'
  },
  zh: {
    brand: '伸手可及的幾何', navExplore: '探索', navPlayground: '互動實驗室', navGuide: '互動教學', navOnPage: '本頁內容', navLiveModel: '即時模型', navReading: '讀懂數學', offline: '完全支援離線使用', eyebrow: '互動數學', homeTitle: '機械臂如何到達一個點？', homeLede: '拖動目標點，觀察幾何如何把位置轉換成兩組可能的關節角度。', learnLink: '查看完整推導', ik: '逆運動學', fk: '正運動學', geometry: '幾何輔助', workspace: '可達範圍', dragHint: '拖動目標點', target: '目標', elbowPositions: '肘部位置', reachable: '可到達 · 2 個解', unreachable: '不可到達 · 0 個解', tangent: '邊界 · 1 個解', infinite: '奇異位置 · 無限多個解', targetPosition: '目標位置', jointAngles: '關節角度', linkLengths: '連桿長度', chooseSolution: '選擇一組解', elbowUp: 'θ₂ > 0', elbowDown: 'θ₂ < 0', liveCalculation: '即時計算', whatSeeing: '你正在看甚麼', oneTargetTitle: '一個目標，可以有兩個答案。', circleOneTitle: '肘部位於兩個圓上', circleOneText: '它與底座距離必須為 L₁，與目標距離必須為 L₂；兩圓交點就是唯一可能的肘部位置。', circleTwoTitle: '兩個交點，兩種姿態', circleTwoText: '兩個交點位於 OT 的兩側，肘角正負相反，但都能到達同一個目標。', circleThreeTitle: '沒有交點，就沒有解', circleThreeText: '若目標太遠，或在兩連桿長度不同時過近，機械臂就無法到達。', walkthrough: '逐步理解數學原理', navDistance: '目標距離', navElbow: '肘部角度', navShoulder: '肩部角度', navTwoSolutions: '兩個解', notebook: '互動筆記', guideTitle: '從目標 (x, y) 求出關節角度', guideLede: '用幾何逐步推導逆運動學。', given: '已知', stepDistance: '目標距離', pythagorasTitle: '第一步：建立三角形。', pythagorasText: '目標與兩段連桿組成一個三角形。第三邊 r 是底座到目標的直線距離。', whyMatters: '為何重要', distanceNote: '知道三條邊長後，就可利用餘弦定理求角度。', tryIt: '動手試試', dragTargetSmall: '拖動目標，觀察 x、y 和 r 如何變化。', stepElbow: '肘部角度', cosineTitle: '使用餘弦定理。', cosineText: '餘弦定理可求三角形內角；同一資訊也決定機械臂的帶符號肘部角 θ₂。', plusMinusText: '± 是第一個線索：餘弦無法分辨直線上方的彎曲與其下方鏡像。', circleConstruction: '雙圓作圖', circleDemoText: 'L₁、L₂ 是兩段連桿的長度；在這個作圖中，它們也分別是兩個圓的半徑。兩圓交點就是合法的肘部位置。', stepShoulder: '肩部角度', shoulderTitle: '先瞄準，再扣除偏角。', shoulderText: 'atan2(y, x) 指向底座至目標的方向；第二個 atan2 則量度第一段連桿需要偏離該方向多少。', atanNote: 'atan2(y, x) 會給出非零向量的正確方向。當 x = 0 而 y 不為零時，結果是 +90° 或 −90°。', angleBreakdown: '角度分解', stepTwo: '為何有兩個解？', twoTitle: '同一個點，兩種構型。', twoText: '改變 θ₂ 的正負號，就會選擇另一個圓交點。再用帶符號的 θ₂ 重算 θ₁，末端仍準確停在同一目標。', compareSolutions: '比較兩組解', switchPose: '切換姿態', sameTarget: '兩種姿態都到達同一目標。', edgeCases: '特殊情況', whenSolutions: '甚麼時候會有 0、1 或 2 個解？', zeroSolutions: '0 個解', zeroText: '兩圓不相交，目標在可達圓環以外。', oneSolution: '1 個解', oneText: '兩圓相切，連桿完全伸直或折疊。', twoSolutions: '2 個解', twoCaseText: '兩圓相交，θ₂ 可以是正值，也可以是負值。', backPlayground: '返回互動實驗室', footerText: '為 MATH3900 製作的親切逆問題探索。'
  }
};

function setLanguage(language) {
  const lang = language === 'zh' ? 'zh' : 'en';
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const value = translations[lang][node.dataset.i18n];
    if (value) node.textContent = value;
  });
  document.querySelectorAll('[data-language-toggle]').forEach(button => {
    const spans = button.querySelectorAll('span');
    spans[0].classList.toggle('selected', lang === 'en');
    spans[1].classList.toggle('selected', lang === 'zh');
    button.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切換至繁體中文');
  });
  try { localStorage.setItem('robot-arm-language', lang); } catch { /* The lesson also works without storage. */ }
  window.dispatchEvent(new CustomEvent('languagechange', { detail: { language: lang } }));
}

document.addEventListener('DOMContentLoaded', () => {
  let initial = 'en';
  try { initial = localStorage.getItem('robot-arm-language') || 'en'; } catch { /* Keep the default. */ }
  const mobileMenu = document.getElementById('mobileMenu');
  const sidebar = document.getElementById('sidebar');
  if (mobileMenu && sidebar) {
    const bar = document.createElement('header');
    const brand = document.createElement('a');
    const language = sidebar.querySelector('[data-language-toggle]').cloneNode(true);
    bar.className = 'mobile-top';
    brand.className = 'mobile-brand';
    brand.href = 'index.html';
    brand.dataset.i18n = 'brand';
    language.classList.add('mobile-language');
    mobileMenu.before(bar);
    bar.append(mobileMenu, brand, language);
    mobileMenu.setAttribute('aria-controls', 'sidebar');
    const mobile = window.matchMedia('(max-width: 760px)');
    function menu(open) {
      sidebar.classList.toggle('open', open);
      sidebar.inert = mobile.matches && !open;
      mobileMenu.setAttribute('aria-expanded', String(open));
      mobileMenu.setAttribute('aria-label', open ? 'Close navigation / 關閉導覽' : 'Open navigation / 開啟導覽');
    }
    mobileMenu.addEventListener('click', () => menu(!sidebar.classList.contains('open')));
    mobile.addEventListener('change', () => menu(false));
    sidebar.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => {
      if (mobile.matches) mobileMenu.focus({ preventScroll: true });
      menu(false);
    }));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && sidebar.classList.contains('open')) {
        menu(false);
        mobileMenu.focus();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (sidebar.classList.contains('open') && !sidebar.contains(event.target) && !bar.contains(event.target)) menu(false);
    });
    menu(false);
  }
  document.querySelectorAll('[data-language-toggle]').forEach(button => button.addEventListener('click', () => setLanguage(document.documentElement.lang.startsWith('zh') ? 'en' : 'zh')));
  setLanguage(initial);
});
