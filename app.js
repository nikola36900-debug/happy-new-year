(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // DOM References
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('asciiCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const stageWrap = document.getElementById('stageWrap');
  const hudPanel = document.getElementById('hudPanel');
  const clickHint = document.getElementById('clickHint');

  const statTime = document.getElementById('statTime');
  const statRising = document.getElementById('statRising');
  const statBursts = document.getElementById('statBursts');
  const statSparks = document.getElementById('statSparks');
  const statCells = document.getElementById('statCells');
  const codeFnName = document.getElementById('codeFnName');
  const codeLinesEl = document.getElementById('codeLines');

  const replayBtn = document.getElementById('replayBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const pauseIcon = document.getElementById('pauseIcon');
  const playIcon = document.getElementById('playIcon');
  const soundBtn = document.getElementById('soundBtn');
  const soundOffIcon = document.getElementById('soundOffIcon');
  const soundOnIcon = document.getElementById('soundOnIcon');
  const loopBtn = document.getElementById('loopBtn');
  const codeToggleBtn = document.getElementById('codeToggleBtn');
  const fsBtn = document.getElementById('fsBtn');
  const phasePills = Array.from(document.querySelectorAll('.pill'));

  // ---------------------------------------------------------------------------
  // Palette & ASCII Glyph Sets
  // ---------------------------------------------------------------------------
  // 0 = black, 1..5 = gold ramp, 6..9 = crimson-red ramp, 10 = hot white-gold, 11 = water dim gold, 12 = water dim red
  const PALETTE = [
    '#030302',
    '#4f3a1c', // 1 deep bronze
    '#7d5d2c', // 2 muted gold
    '#b58742', // 3 warm gold
    '#e4bc73', // 4 bright champagne
    '#fff0c2', // 5 pale white-gold
    '#661812', // 6 dark red
    '#aa281e', // 7 crimson
    '#e94835', // 8 coral red
    '#ff886f', // 9 hot red spark
    '#fffaf0', // 10 white-hot tip
    '#5e4a2a', // 11 subtle star/water gold
    '#8c2b21', // 12 subtle water red
  ];

  // Sleek, calm woven ASCII texture matching the video's luminous golden tapestry
  const FILL_STREAM =
    '==--::==**##==++::--%%==@@**::--==0127**==++::--';
  const BLOCK_HEADS = ['█', '▓', '▒', '░', '#', '@', 'O', '*'];
  const WATER_CHARS = ['~', '=', '-', ':', '.', '·'];
  const STAR_CHARS = ['.', '·', '+', '*'];

  // ---------------------------------------------------------------------------
  // Live Code Choreography Viewer (mirrors video's bottom code panel)
  // ---------------------------------------------------------------------------
  const CODE_SCRIPT = [
    { n: 128, t: 'function countdown(beat) {', fn: 'countdown()' },
    { n: 129, t: '  const glyph = ["3", "2", "1"][beat];', fn: 'countdown()' },
    { n: 130, t: '  stampAscii(glyph, { rim: "#fff0c2", fill: codeStream });', fn: 'countdown()' },
    { n: 131, t: '  if (beat === 0) fountain(0.50, 0.84, 34, "gold");', fn: 'countdown()' },
    { n: 132, t: '  if (beat === 1) launch(0.50, 0.84, 0.44, "gold");', fn: 'countdown()' },
    { n: 133, t: '  if (beat === 2) volley([0.45, 0.50, 0.55], "gold");', fn: 'countdown()' },
    { n: 134, t: '}', fn: 'countdown()' },
    { n: 135, t: '', fn: 'show()' },
    { n: 136, t: 'function show(look) {', fn: 'show()' },
    { n: 137, t: '  // t, x, y, radius, kind, palette, delay', fn: 'show()' },
    { n: 138, t: '  return [', fn: 'show()' },
    { n: 139, t: '    [3.02, 0.50, 0.45, 0.40, "B", "gold", 0.00],', fn: 'show()' },
    { n: 140, t: '    [3.92, 0.28, 0.43, 0.26, "R", "red",  0.10],', fn: 'show()' },
    { n: 141, t: '    [4.05, 0.67, 0.45, 0.31, "B", "gold", 0.12],', fn: 'show()' },
    { n: 142, t: '    [4.28, 0.57, 0.60, 0.24, "P", "gold", 0.18],', fn: 'show()' },
    { n: 143, t: '    [5.18, 0.50, 0.44, 0.44, "B", "gold", 0.00],', fn: 'show()' },
    { n: 144, t: '  ];', fn: 'show()' },
    { n: 145, t: '}', fn: 'show()' },
    { n: 146, t: '', fn: 'finale()' },
    { n: 147, t: 'function finale(sky) {', fn: 'finale()' },
    { n: 148, t: '  const wish = ["HAPPY", "NEW YEAR", "2027", "by ps"];', fn: 'finale()' },
    { n: 149, t: '  const sparks = converge(sky.embers, mask(wish));', fn: 'finale()' },
    { n: 150, t: '  glow(sparks, { shimmer: 0.45, edge: "#fff4d1" });', fn: 'finale()' },
    { n: 151, t: '  crown(around(wish), { rays: 18, tone: "gold" });', fn: 'finale()' },
    { n: 152, t: '  return breakRing(stars, 0.42, "red", { wide: 1.38 });', fn: 'finale()' },
    { n: 153, t: '}', fn: 'finale()' },
    { n: 154, t: '', fn: 'crown()' },
    { n: 155, t: 'function crown(banner, cycle) {', fn: 'crown()' },
    { n: 156, t: '  const wing = ringBurst(0.11, 0.42, "red", 1.25);', fn: 'crown()' },
    { n: 157, t: '  const mate = ringBurst(0.89, 0.42, "red", 1.25);', fn: 'crown()' },
    { n: 158, t: '  const msg  = "happy new year 2027 by ps";', fn: 'crown()' },
    { n: 159, t: '  return present(banner, [wing, mate], { sign: msg });', fn: 'crown()' },
    { n: 160, t: '}', fn: 'crown()' },
  ];

  // Minimal syntax highlighter for our own static script lines
  function highlightLine(raw) {
    const escaped = raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    if (escaped.trimStart().startsWith('//')) {
      return `<span class="cmt">${escaped}</span>`;
    }
    return escaped
      .replace(/(".*?")/g, '<span class="str">$1</span>')
      .replace(/\b(function|const|return|if)\b/g, '<span class="kw">$1</span>')
      .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="num">$1</span>');
  }

  // Render code viewer window around activeLineIdx
  let lastCodeLineIdx = -1;
  const VISIBLE_CODE_ROWS = 7;
  function renderCodeWindow(activeIdx) {
    if (activeIdx === lastCodeLineIdx) return;
    lastCodeLineIdx = activeIdx;
    const clamped = Math.max(0, Math.min(CODE_SCRIPT.length - 1, activeIdx));
    const half = Math.floor(VISIBLE_CODE_ROWS / 2);
    let start = clamped - half;
    let end = start + VISIBLE_CODE_ROWS;
    if (start < 0) {
      start = 0;
      end = Math.min(CODE_SCRIPT.length, VISIBLE_CODE_ROWS);
    } else if (end > CODE_SCRIPT.length) {
      end = CODE_SCRIPT.length;
      start = Math.max(0, end - VISIBLE_CODE_ROWS);
    }

    codeFnName.textContent = CODE_SCRIPT[clamped].fn;
    let html = '';
    for (let i = start; i < end; i++) {
      const line = CODE_SCRIPT[i];
      const cls = i === clamped ? 'code-line active' : 'code-line';
      html += `<div class="${cls}"><span class="ln">${line.n}</span><span>${highlightLine(line.t) || ' '}</span></div>`;
    }
    codeLinesEl.innerHTML = html;
  }

  function getActiveCodeIndex(t) {
    if (t < 1.0) return 3;
    if (t < 2.0) return 4;
    if (t < 3.0) return 5;
    if (t < 3.85) return 11;
    if (t < 4.25) return 12;
    if (t < 4.85) return 13;
    if (t < 5.20) return 14;
    if (t < 6.05) return 15;
    if (t < 6.80) return 21;
    if (t < 7.50) return 22;
    if (t < 8.60) return 23;
    if (t < 9.40) return 24;
    if (t < 10.60) return 29;
    if (t < 11.60) return 30;
    return 31;
  }

  // ---------------------------------------------------------------------------
  // Optional Web Audio Synthesizer (zero external files)
  // ---------------------------------------------------------------------------
  let audioCtx = null;
  let soundEnabled = false;
  let noiseBuffer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      const sr = audioCtx.sampleRate;
      noiseBuffer = audioCtx.createBuffer(1, sr * 1.6, sr);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playLaunchSfx() {
    if (!soundEnabled) return;
    const ac = ensureAudio();
    if (!ac || !noiseBuffer) return;
    const now = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1950, now + 0.48);
    filter.Q.value = 3.2;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(now);
    src.stop(now + 0.6);
  }

  function playBurstSfx(intensity = 1, isRed = false) {
    if (!soundEnabled) return;
    const ac = ensureAudio();
    if (!ac || !noiseBuffer) return;
    const now = ac.currentTime;

    // Low thump
    const osc = ac.createOscillator();
    osc.type = 'sine';
    const baseFreq = isRed ? 125 : 95;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.34);
    const og = ac.createGain();
    og.gain.setValueAtTime(0.14 * intensity, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(og).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.4);

    // Noise bloom + crackle
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isRed ? 3400 : 2800, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.85 * intensity);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11 * intensity, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9 * intensity);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(now);
    src.stop(now + 0.95 * intensity);
  }

  function playChimeSfx() {
    if (!soundEnabled) return;
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.075);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, now + idx * 0.075);
      gain.gain.linearRampToValueAtTime(0.035, now + idx * 0.075 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.85);
      osc.connect(gain).connect(ac.destination);
      osc.start(now + idx * 0.075);
      osc.stop(now + idx * 0.075 + 0.9);
    });
  }

  // ---------------------------------------------------------------------------
  // Grid & Offscreen Mask State
  // ---------------------------------------------------------------------------
  let cols = 120;
  let rows = 56;
  let horizonRow = 46;
  let cellW = 8;
  let cellH = 12;
  let fontSize = 11;
  let gridOffsetX = 0;
  let gridOffsetY = 0;
  let dpr = 1;

  // Flat typed arrays for silky 60fps ASCII buffer
  let charBuf = [];
  let colorBuf = new Uint8Array(0);
  let glowBuf = new Uint8Array(0);

  // Offscreen canvas for crisp glyph bitmap rasterization
  const maskCanvas = document.createElement('canvas');
  const maskCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

  // Cached masks for countdown and finale
  const masks = {
    '3': null,
    '2': null,
    '1': null,
    finale: null,
  };

  let stars = [];

  function allocGrid() {
    const n = cols * rows;
    charBuf = new Array(n);
    colorBuf = new Uint8Array(n);
    glowBuf = new Uint8Array(n);
    buildStars();
    buildMasks();
  }

  function clearGrid() {
    charBuf.fill('');
    colorBuf.fill(0);
    glowBuf.fill(0);
  }

  function setCell(c, r, ch, colorIdx, glow = 0) {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return;
    const idx = r * cols + c;
    // Let higher brightness or glow take priority so tips never get overwritten by dim trails
    if (colorBuf[idx] !== 0 && glowBuf[idx] > glow && colorIdx < colorBuf[idx] && colorIdx < 6) {
      return;
    }
    charBuf[idx] = ch;
    colorBuf[idx] = colorIdx;
    glowBuf[idx] = glow;
  }

  function buildStars() {
    stars = [];
    const count = Math.floor((cols * horizonRow) / 85);
    for (let i = 0; i < count; i++) {
      stars.push({
        c: Math.floor(Math.random() * cols),
        r: Math.floor(Math.random() * (horizonRow - 2)),
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.8,
        ch: STAR_CHARS[i % STAR_CHARS.length],
      });
    }
  }

  function computeMaskFromDraw(drawFn) {
    maskCanvas.width = cols;
    maskCanvas.height = rows;
    maskCtx.setTransform(1, 0, 0, 1, 0, 0);
    maskCtx.clearRect(0, 0, cols, rows);
    maskCtx.fillStyle = '#ffffff';
    maskCtx.textAlign = 'center';
    maskCtx.textBaseline = 'middle';
    drawFn(maskCtx, cols, rows, horizonRow);

    const img = maskCtx.getImageData(0, 0, cols, rows).data;
    const cells = [];
    const occupied = new Uint8Array(cols * rows);
    const groupId = new Uint8Array(cols * rows); // 1=line1, 2=line2, 3=line3, 4=by ps

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const alpha = img[idx * 4 + 3];
        if (alpha > 110) {
          occupied[idx] = 1;
          groupId[idx] = Math.min(4, Math.max(1, Math.round(img[idx * 4] / 50)));
        }
      }
    }

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (!occupied[idx]) continue;
        // Edge detection for luminous rim highlight
        const isEdge =
          c === 0 || c === cols - 1 || r === 0 || r === rows - 1 ||
          !occupied[idx - 1] || !occupied[idx + 1] ||
          !occupied[idx - cols] || !occupied[idx + cols];
        cells.push({ c, r, isEdge, band: groupId[idx] });
      }
    }
    return { cells, occupied };
  }

  function drawStretchedText(mctx, text, cx, cy, fontPx, scaleX, scaleY, fillColor) {
    mctx.save();
    mctx.fillStyle = fillColor;
    mctx.translate(cx, cy);
    mctx.scale(scaleX, scaleY);
    mctx.font = `900 ${fontPx}px "Arial Black", "Impact", "Segoe UI Black", "Helvetica Neue", Arial, sans-serif`;
    mctx.fillText(text, 0, 0);
    mctx.restore();
  }

  function buildMasks() {
    const aspect = cellH / cellW; // ~1.48 - 1.58; compensate X/Y so letters look square & bold!
    const skyH = horizonRow - 1;
    const centerC = cols * 0.5;
    const isPortrait = cols < 96;

    // Giant countdown digits "3", "2", "1"
    ['3', '2', '1'].forEach((digit) => {
      masks[digit] = computeMaskFromDraw((mctx) => {
        const targetH = skyH * (isPortrait ? 0.48 : 0.54);
        const fontPx = targetH * 1.18;
        const scaleX = aspect * (isPortrait ? 1.18 : 1.32);
        const cy = skyH * 0.37;
        drawStretchedText(mctx, digit, centerC, cy, fontPx, scaleX, 0.92, '#ffffff');
      });
    });

    // Finale: HAPPY / NEW YEAR / 2027 / BY PS
    // Encode band in red channel (R=50: HAPPY, R=100: NEW YEAR, R=150: 2027, R=200: BY PS)
    masks.finale = computeMaskFromDraw((mctx) => {
      const maxSpanW = cols * (isPortrait ? 0.86 : 0.62);
      const scaleX = aspect * (isPortrait ? 0.86 : 0.96);

      // Measure width ratio so everything stays comfortably framed with room for flanking fireworks
      const testLine = (txt, sizePx, sx) => {
        mctx.font = `900 ${sizePx}px "Arial Black", "Impact", "Segoe UI Black", Arial, sans-serif`;
        return mctx.measureText(txt).width * sx;
      };

      let happyPx = skyH * 0.25;
      while (testLine('HAPPY', happyPx, scaleX) > maxSpanW * 0.78 && happyPx > 4) happyPx -= 0.5;

      let nyPx = skyH * 0.22;
      while (testLine('NEW YEAR', nyPx, scaleX) > maxSpanW && nyPx > 4) nyPx -= 0.5;

      let yrPx = skyH * 0.29;
      while (testLine('2027', yrPx, scaleX * 1.08) > maxSpanW * 0.84 && yrPx > 4) yrPx -= 0.5;

      let psPx = skyH * 0.17;
      while (testLine('BY PS', psPx, scaleX * 1.12) > maxSpanW * 0.56 && psPx > 3.5) psPx -= 0.4;

      const y1 = skyH * 0.205;
      const y2 = skyH * 0.395;
      const y3 = skyH * 0.605;
      const y4 = skyH * 0.805;

      drawStretchedText(mctx, 'HAPPY', centerC, y1, happyPx, scaleX, 0.90, 'rgb(50,255,255)');
      drawStretchedText(mctx, 'NEW YEAR', centerC, y2, nyPx, scaleX, 0.90, 'rgb(100,255,255)');
      drawStretchedText(mctx, '2027', centerC, y3, yrPx, scaleX * 1.08, 0.92, 'rgb(150,255,255)');
      // Only bitmap-fill BY PS when rows are tall enough; we also draw crisp literal "happy new year 2027 by ps"
      if (psPx >= 4.2) {
        drawStretchedText(mctx, 'BY PS', centerC, y4, psPx, scaleX * 1.12, 0.92, 'rgb(200,255,255)');
      }
    });
  }

  function resize() {
    const rect = stageWrap.getBoundingClientRect();
    const w = Math.max(320, rect.width);
    const h = Math.max(240, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    // Choose crisp monospace cell size adapting smoothly to desktop vs mobile
    const isPortrait = w / h < 0.88;
    fontSize = isPortrait
      ? Math.max(8, Math.min(11, Math.floor(w / 52)))
      : Math.max(10, Math.min(14, Math.floor(Math.min(w / 84, h / 38))));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `600 ${fontSize}px "JetBrains Mono", "Cascadia Mono", Consolas, monospace`;
    const measuredW = ctx.measureText('M').width;

    cellW = Math.max(5.5, measuredW * 1.03);
    cellH = Math.max(8.5, fontSize * 1.08);

    cols = Math.max(66, Math.min(168, Math.floor(w / cellW)));
    rows = Math.max(38, Math.min(72, Math.floor(h / cellH)));
    horizonRow = Math.floor(rows * 0.855);

    gridOffsetX = (w - cols * cellW) * 0.5;
    gridOffsetY = (h - rows * cellH) * 0.5;

    allocGrid();
  }

  // ---------------------------------------------------------------------------
  // Simulation Entities: Rockets, Bursts, Particles, Converge Embers
  // ---------------------------------------------------------------------------
  let simTime = 0;
  let paused = false;
  let autoLoop = false;
  let totalBursts = 0;
  let rockets = [];
  let sparks = []; // active firework particles
  let rays = [];   // crisp radial ASCII line streaks
  let convergeParticles = [];
  let finaleStarted = false;
  let finaleCycleTimer = 0;
  let finaleCycleCount = 0;
  let triggeredEvents = new Set();

  // Normalized (0..1) sky coords -> grid (col, row)
  const gx = (nx) => nx * cols;
  const gy = (ny) => ny * horizonRow;

  function dirChar(vx, vy) {
    const angle = Math.atan2(vy, vx);
    const a = ((angle % Math.PI) + Math.PI) % Math.PI;
    if (a < Math.PI / 8 || a > (7 * Math.PI) / 8) return '=';
    if (a < (3 * Math.PI) / 8) return '\\';
    if (a < (5 * Math.PI) / 8) return '|';
    return '/';
  }

  function spawnRocket(nx, startNy, targetNy, opts = {}) {
    rockets.push({
      x: gx(nx),
      y: gy(startNy),
      targetY: gy(targetNy),
      vx: (opts.drift || 0) * cols * 0.08,
      vy: -(Math.abs(gy(startNy) - gy(targetNy)) / (opts.duration || 0.52)),
      kind: opts.kind || 'burst',
      palette: opts.palette || 'gold',
      radius: opts.radius || 0.30,
      wide: opts.wide || 1.25,
      trail: [],
      alive: true,
    });
    if (!opts.silent) playLaunchSfx();
  }

  function spawnBurst(nx, ny, opts = {}) {
    totalBursts += 1;
    const cx = gx(nx);
    const cy = gy(ny);
    const kind = opts.kind || 'burst'; // 'burst' | 'ring' | 'peony' | 'fountain' | 'crown'
    const palette = opts.palette || 'gold';
    const isRed = palette === 'red';
    const baseRadius = (opts.radius || 0.28) * Math.min(cols * 0.55, horizonRow * 0.95);
    const wide = opts.wide || 1.28;
    const tall = opts.tall || 0.68;
    const lifeBase = opts.life || 1.28;
    const gravity = opts.gravity !== undefined ? opts.gravity : (kind === 'ring' ? 3.5 : 8.2);

    if (!opts.silent) {
      playBurstSfx(Math.min(1.2, 0.55 + (opts.radius || 0.25) * 1.4), isRed);
    }

    if (kind === 'fountain') {
      const count = opts.count || 32;
      for (let i = 0; i < count; i++) {
        const frac = i / Math.max(1, count - 1);
        const angle = -Math.PI * 0.88 + frac * Math.PI * 0.76 + (Math.random() - 0.5) * 0.08;
        const speed = (0.45 + Math.random() * 0.65) * baseRadius * 2.1;
        sparks.push({
          x: cx + (Math.random() - 0.5) * 1.5,
          y: cy,
          ox: cx,
          oy: cy,
          vx: Math.cos(angle) * speed * 1.55,
          vy: Math.sin(angle) * speed * 0.82,
          life: 0.55 + Math.random() * 0.55,
          maxLife: 1.0,
          gravity: 16,
          drag: 1.6,
          palette: isRed ? 'red' : 'gold',
          head: i % 2 === 0 ? '█' : '*',
          isStreak: true,
        });
      }
      return;
    }

    if (kind === 'ring') {
      const count = opts.count || 58;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.04;
        const speed = baseRadius * (1.85 + Math.random() * 0.22);
        sparks.push({
          x: cx,
          y: cy,
          ox: cx,
          oy: cy,
          vx: Math.cos(angle) * speed * wide,
          vy: Math.sin(angle) * speed * tall,
          life: lifeBase * (0.85 + Math.random() * 0.28),
          maxLife: lifeBase,
          gravity,
          drag: 1.55,
          palette,
          head: i % 3 === 0 ? '▓' : i % 3 === 1 ? '█' : 'o',
          isStreak: false,
          ringMode: true,
        });
      }
      return;
    }

    if (kind === 'peony') {
      const count = opts.count || 64;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const ringFactor = 0.35 + Math.sqrt(Math.random()) * 0.78;
        const speed = baseRadius * 2.0 * ringFactor;
        sparks.push({
          x: cx,
          y: cy,
          ox: cx,
          oy: cy,
          vx: Math.cos(angle) * speed * wide,
          vy: Math.sin(angle) * speed * tall,
          life: lifeBase * (0.72 + Math.random() * 0.45),
          maxLife: lifeBase,
          gravity: gravity + 2.5,
          drag: 1.85,
          palette,
          head: BLOCK_HEADS[i % BLOCK_HEADS.length],
          isStreak: i % 3 === 0,
        });
      }
      return;
    }

    // Classic directional ASCII Chrysanthemum Burst (like video's signature radial rays!)
    const spokeCount = opts.spokes || 36;
    const rings = opts.rings || 2;
    for (let ring = 0; ring < rings; ring++) {
      const n = ring === 0 ? spokeCount : Math.floor(spokeCount * 0.6);
      const scale = ring === 0 ? 1.0 : 0.62;
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2 + ring * 0.14 + (Math.random() - 0.5) * 0.05;
        const speed = baseRadius * scale * (1.72 + Math.random() * 0.34);
        const vx = Math.cos(angle) * speed * wide;
        const vy = Math.sin(angle) * speed * tall;
        sparks.push({
          x: cx,
          y: cy,
          ox: cx,
          oy: cy,
          vx,
          vy,
          life: lifeBase * (0.85 + Math.random() * 0.30),
          maxLife: lifeBase,
          gravity: gravity * (ring === 0 ? 0.65 : 0.9),
          drag: 1.25,
          palette,
          head: i % 2 === 0 ? '█' : '▓',
          isStreak: true,
        });
      }
    }

    // Inner bright ASCII ray burst flash
    rays.push({
      cx,
      cy,
      radius: baseRadius * wide * 0.92,
      tallRatio: tall / wide,
      spokes: Math.min(28, Math.floor(spokeCount * 0.72)),
      life: 0.32,
      maxLife: 0.32,
      palette,
    });
  }

  function spawnConvergeToFinale() {
    convergeParticles = [];
    const mask = masks.finale;
    if (!mask) return;
    const cx = cols * 0.5;
    const cy = horizonRow * 0.44;
    const cells = mask.cells;
    // Sample up to ~1100 cells for dazzling swarm convergence without lag
    const step = Math.max(1, Math.floor(cells.length / 1100));
    for (let i = 0; i < cells.length; i += step) {
      const target = cells[i];
      const ang = Math.random() * Math.PI * 2;
      const dist = 6 + Math.random() * (cols * 0.38);
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist * 0.52;
      convergeParticles.push({
        sx,
        sy,
        tx: target.c,
        ty: target.r,
        delay: (target.band - 1) * 0.14 + Math.random() * 0.25,
        duration: 0.52 + Math.random() * 0.32,
        head: BLOCK_HEADS[i % 5],
      });
    }
    playChimeSfx();
  }

  // ---------------------------------------------------------------------------
  // Choreography Script (matches the video beat-for-beat!)
  // ---------------------------------------------------------------------------
  function fireOnce(key, fn) {
    if (triggeredEvents.has(key)) return;
    triggeredEvents.add(key);
    fn();
  }

  function updateChoreography(t, dt) {
    // 0.0 - 1.0 : "3" + ground fountain burst
    if (t >= 0.08) {
      fireOnce('beat3_fountain', () => {
        spawnBurst(0.50, 0.85, { kind: 'fountain', radius: 0.32, count: 38, palette: 'gold', silent: true });
      });
    }
    if (t >= 0.55) {
      fireOnce('beat3_side', () => {
        spawnBurst(0.50, 0.85, { kind: 'fountain', radius: 0.25, count: 24, palette: 'gold', silent: true });
      });
    }

    // 1.0 - 2.0 : "2" + rising central rocket
    if (t >= 1.10) {
      fireOnce('beat2_rocket', () => {
        spawnRocket(0.50, 0.90, 0.58, { duration: 0.82, kind: 'fountain', radius: 0.22, palette: 'gold' });
      });
    }

    // 2.0 - 3.0 : "1" + triple launch trails
    if (t >= 2.05) {
      fireOnce('beat1_launch', () => {
        spawnRocket(0.50, 0.92, 0.45, { duration: 0.88, kind: 'burst', radius: 0.42, spokes: 42, palette: 'gold', wide: 1.32, tall: 0.72 });
        spawnRocket(0.45, 0.92, 0.55, { duration: 0.78, kind: 'peony', radius: 0.16, palette: 'gold', silent: true });
        spawnRocket(0.55, 0.92, 0.55, { duration: 0.80, kind: 'peony', radius: 0.16, palette: 'gold', silent: true });
      });
    }

    // 3.0 - 4.0 : Grand central gold chrysanthemum (hero shot!)
    if (t >= 3.00) {
      fireOnce('show_hero', () => {
        spawnBurst(0.50, 0.45, { kind: 'burst', radius: 0.44, spokes: 44, rings: 2, palette: 'gold', wide: 1.35, tall: 0.75, life: 1.45, gravity: 5.2 });
        spawnRocket(0.28, 0.94, 0.41, { duration: 0.82, kind: 'ring', radius: 0.25, palette: 'red', wide: 1.22, tall: 0.78 });
        spawnRocket(0.71, 0.94, 0.46, { duration: 0.88, kind: 'burst', radius: 0.30, palette: 'gold', wide: 1.28, tall: 0.72 });
      });
    }

    // 4.0 - 5.2 : Red hollow ring (left) + gold chrysanthemum (right) + mid peony + ground fountain
    if (t >= 3.92) {
      fireOnce('show_red_left', () => {
        spawnBurst(0.28, 0.41, { kind: 'ring', radius: 0.27, count: 64, palette: 'red', wide: 1.24, tall: 0.78, life: 1.4, gravity: 2.2 });
      });
    }
    if (t >= 4.05) {
      fireOnce('show_gold_right', () => {
        spawnBurst(0.71, 0.46, { kind: 'burst', radius: 0.31, spokes: 34, rings: 2, palette: 'gold', wide: 1.32, tall: 0.74, life: 1.3 });
      });
    }
    if (t >= 4.25) {
      fireOnce('show_peony_mid', () => {
        spawnBurst(0.58, 0.62, { kind: 'peony', radius: 0.23, count: 58, palette: 'gold', life: 1.15 });
        spawnBurst(0.49, 0.85, { kind: 'fountain', radius: 0.30, count: 34, palette: 'gold', silent: true });
        spawnRocket(0.50, 0.92, 0.44, { duration: 0.84, kind: 'burst', radius: 0.46, spokes: 44, palette: 'gold', silent: true });
      });
    }

    // 5.15 - 6.1 : Big central gold burst dissolving into text
    if (t >= 5.12) {
      fireOnce('show_pre_finale', () => {
        spawnBurst(0.50, 0.44, { kind: 'burst', radius: 0.45, spokes: 44, rings: 2, palette: 'gold', wide: 1.36, tall: 0.76, life: 1.35, gravity: 4.5 });
      });
    }

    // 5.95 : Converge embers into HAPPY NEW YEAR 2027 by ps!
    if (t >= 5.95) {
      fireOnce('finale_converge', () => {
        finaleStarted = true;
        spawnConvergeToFinale();
      });
    }

    // 7.35 : First twin corner sparks + radiant crown
    if (t >= 7.35) {
      fireOnce('finale_crown_1', () => {
        spawnBurst(0.14, 0.20, { kind: 'burst', radius: 0.17, spokes: 20, rings: 1, palette: 'gold', wide: 1.25, tall: 0.75, life: 1.2, gravity: 4.2 });
        spawnBurst(0.86, 0.20, { kind: 'burst', radius: 0.17, spokes: 20, rings: 1, palette: 'gold', wide: 1.25, tall: 0.75, life: 1.2, gravity: 4.2 });
      });
    }

    // 8.65 : Secondary mini corner sparks
    if (t >= 8.65) {
      fireOnce('finale_crown_2', () => {
        spawnBurst(0.13, 0.26, { kind: 'peony', radius: 0.14, count: 30, palette: 'gold', life: 1.1 });
        spawnBurst(0.87, 0.26, { kind: 'peony', radius: 0.14, count: 30, palette: 'gold', life: 1.1 });
      });
    }

    // 9.45 : Wide dramatic crimson-red wings & ring finale framing the text!
    if (t >= 9.45) {
      fireOnce('finale_red_wings', () => {
        spawnBurst(0.12, 0.44, { kind: 'ring', radius: 0.23, count: 48, palette: 'red', wide: 1.22, tall: 0.82, life: 1.55, gravity: 2.2 });
        spawnBurst(0.88, 0.44, { kind: 'ring', radius: 0.23, count: 48, palette: 'red', wide: 1.22, tall: 0.82, life: 1.55, gravity: 2.2 });
        spawnBurst(0.18, 0.17, { kind: 'ring', radius: 0.11, count: 22, palette: 'red', wide: 1.15, tall: 0.85, life: 1.2, gravity: 1.8, silent: true });
        spawnBurst(0.82, 0.17, { kind: 'ring', radius: 0.11, count: 22, palette: 'red', wide: 1.15, tall: 0.85, life: 1.2, gravity: 1.8, silent: true });
      });
    }

    // 11.20 : Gentle celebratory gold dust shimmer
    if (t >= 11.20) {
      fireOnce('finale_gold_rain', () => {
        spawnBurst(0.50, 0.14, { kind: 'peony', radius: 0.22, count: 38, palette: 'gold', life: 1.4, gravity: 5.5, silent: true });
      });
    }

    // Keep celebration alive indefinitely past 12.6s (unless auto-loop is enabled!)
    if (t >= 13.0) {
      if (autoLoop) {
        resetShow(0);
        return;
      }
      finaleCycleTimer += dt;
      if (finaleCycleTimer >= 2.6) {
        finaleCycleTimer = 0;
        finaleCycleCount += 1;
        const mode = finaleCycleCount % 3;
        if (mode === 0) {
          // Red side rings cleanly flanking the banner
          spawnBurst(0.11 + Math.random() * 0.04, 0.36 + Math.random() * 0.18, { kind: 'ring', radius: 0.21, count: 44, palette: 'red', wide: 1.18, tall: 0.80, life: 1.45, gravity: 2.2 });
          spawnBurst(0.85 + Math.random() * 0.04, 0.36 + Math.random() * 0.18, { kind: 'ring', radius: 0.21, count: 44, palette: 'red', wide: 1.18, tall: 0.80, life: 1.45, gravity: 2.2 });
        } else if (mode === 1) {
          // Gold corner chrysanthemums
          spawnBurst(0.14, 0.20 + Math.random() * 0.08, { kind: 'burst', radius: 0.18, spokes: 24, rings: 1, palette: 'gold', wide: 1.25, tall: 0.74, life: 1.35, gravity: 4.5 });
          spawnBurst(0.86, 0.20 + Math.random() * 0.08, { kind: 'burst', radius: 0.18, spokes: 24, rings: 1, palette: 'gold', wide: 1.25, tall: 0.74, life: 1.35, gravity: 4.5 });
        } else {
          // Random asymmetric gold + red peony
          const leftRed = Math.random() > 0.5;
          spawnBurst(0.11 + Math.random() * 0.06, 0.26 + Math.random() * 0.28, { kind: 'peony', radius: 0.19, count: 40, palette: leftRed ? 'red' : 'gold', life: 1.35 });
          spawnBurst(0.83 + Math.random() * 0.06, 0.26 + Math.random() * 0.28, { kind: 'peony', radius: 0.19, count: 40, palette: leftRed ? 'gold' : 'red', life: 1.35 });
        }
      }
    }
  }

  function resetShow(startTime = 0) {
    simTime = startTime;
    triggeredEvents.clear();
    rockets = [];
    sparks = [];
    rays = [];
    convergeParticles = [];
    finaleStarted = startTime >= 6.8;
    finaleCycleTimer = 0;
    finaleCycleCount = 0;
    if (startTime === 0) {
      totalBursts = 0;
    } else if (startTime >= 7.0) {
      // Jumping directly to finale fires a celebratory flanking burst immediately
      spawnBurst(0.14, 0.20, { kind: 'burst', radius: 0.17, spokes: 22, rings: 1, palette: 'gold', wide: 1.24, tall: 0.74, life: 1.3 });
      spawnBurst(0.86, 0.20, { kind: 'burst', radius: 0.17, spokes: 22, rings: 1, palette: 'gold', wide: 1.24, tall: 0.74, life: 1.3 });
      spawnBurst(0.11, 0.46, { kind: 'ring', radius: 0.21, count: 44, palette: 'red', wide: 1.18, tall: 0.80, life: 1.45, gravity: 2.2, silent: true });
      spawnBurst(0.89, 0.46, { kind: 'ring', radius: 0.21, count: 44, palette: 'red', wide: 1.18, tall: 0.80, life: 1.45, gravity: 2.2, silent: true });
      playChimeSfx();
      // Mark earlier events as fired
      ['beat3_fountain', 'beat3_side', 'beat2_rocket', 'beat1_launch', 'show_hero', 'show_red_left', 'show_gold_right', 'show_peony_mid', 'show_pre_finale', 'finale_converge', 'finale_crown_1'].forEach((k) => triggeredEvents.add(k));
    } else if (startTime >= 3.0) {
      ['beat3_fountain', 'beat3_side', 'beat2_rocket', 'beat1_launch'].forEach((k) => triggeredEvents.add(k));
    } else if (startTime >= 2.0) {
      ['beat3_fountain', 'beat3_side', 'beat2_rocket'].forEach((k) => triggeredEvents.add(k));
    } else if (startTime >= 1.0) {
      ['beat3_fountain', 'beat3_side'].forEach((k) => triggeredEvents.add(k));
    }
    updatePhasePills();
  }

  function updatePhasePills() {
    let activeJump = '0';
    if (simTime >= 6.8) activeJump = '7.2';
    else if (simTime >= 3.0) activeJump = '3.0';
    else if (simTime >= 2.0) activeJump = '2.0';
    else if (simTime >= 1.0) activeJump = '1.0';
    phasePills.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.jump === activeJump);
    });
  }

  // ---------------------------------------------------------------------------
  // Physics Step
  // ---------------------------------------------------------------------------
  function stepPhysics(dt) {
    // Update rising rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      rk.trail.push({ x: rk.x, y: rk.y, age: 0 });
      if (rk.trail.length > 10) rk.trail.shift();
      rk.x += rk.vx * dt;
      rk.y += rk.vy * dt;
      if (rk.y <= rk.targetY) {
        spawnBurst(rk.x / cols, rk.y / horizonRow, {
          kind: rk.kind,
          palette: rk.palette,
          radius: rk.radius,
          wide: rk.wide,
        });
        rockets.splice(i, 1);
      }
    }

    // Update sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      const damp = Math.exp(-sp.drag * dt);
      sp.vx *= damp;
      sp.vy *= damp;
      sp.vy += sp.gravity * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) {
        sparks.splice(i, 1);
      }
    }

    // Update flash rays
    for (let i = rays.length - 1; i >= 0; i--) {
      rays[i].life -= dt;
      if (rays[i].life <= 0) rays.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // Frame Composition onto ASCII Grid
  // ---------------------------------------------------------------------------
  function drawStars(t) {
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      if (twinkle < 0.25) continue;
      setCell(s.c, s.r, s.ch, twinkle > 0.85 ? 3 : 1, 0);
    }
  }

  function drawFinaleCrownRays(t) {
    if (t < 7.0) return;
    const pulse = 0.5 + 0.5 * Math.sin((t - 7.0) * 1.6);
    const cx = cols * 0.5;
    const cy = horizonRow * 0.44;
    const rayCount = 24;
    const innerR = Math.min(cols * 0.28, horizonRow * 0.48);
    const outerR = Math.min(cols * 0.48, horizonRow * 0.72) * (0.94 + pulse * 0.10);

    for (let i = 0; i < rayCount; i++) {
      const angle = (i / rayCount) * Math.PI * 2 + t * 0.04;
      const dx = Math.cos(angle) * 1.25;
      const dy = Math.sin(angle) * 0.74;
      const ch = dirChar(dx, dy);
      const len = innerR + (i % 2 === 0 ? (outerR - innerR) : (outerR - innerR) * 0.62);
      for (let d = innerR * 0.72; d < len; d += 1.45) {
        const c = Math.round(cx + dx * d);
        const r = Math.round(cy + dy * d);
        if (r < 0 || r >= horizonRow) continue;
        const frac = (d - innerR * 0.72) / (len - innerR * 0.72 + 0.01);
        const isTip = d + 1.5 >= len;
        setCell(c, r, isTip ? '·' : ch, isTip ? 3 : frac > 0.65 ? 2 : 1, 0);
      }
    }
  }

  function drawRayFlashes() {
    for (let i = 0; i < rays.length; i++) {
      const ry = rays[i];
      const frac = ry.life / ry.maxLife;
      const isRed = ry.palette === 'red';
      const maxLen = ry.radius * (0.55 + (1 - frac) * 0.5);
      for (let s = 0; s < ry.spokes; s++) {
        const ang = (s / ry.spokes) * Math.PI * 2;
        const dx = Math.cos(ang);
        const dy = Math.sin(ang) * ry.tallRatio;
        const ch = dirChar(dx, dy);
        for (let d = 3.2; d < maxLen; d += 1.2) {
          const c = Math.round(ry.cx + dx * d);
          const r = Math.round(ry.cy + dy * d);
          if (r >= horizonRow) continue;
          const color = frac > 0.5 ? (isRed ? 8 : 5) : (isRed ? 7 : 3);
          setCell(c, r, d + 1.25 >= maxLen ? '*' : ch, color, frac > 0.5 ? 2 : 0);
        }
      }
    }
  }

  function drawRockets() {
    for (let i = 0; i < rockets.length; i++) {
      const rk = rockets[i];
      for (let j = 0; j < rk.trail.length; j++) {
        const pt = rk.trail[j];
        const frac = (j + 1) / rk.trail.length;
        const ch = frac > 0.7 ? '|' : frac > 0.35 ? ':' : '.';
        setCell(Math.round(pt.x), Math.round(pt.y), ch, frac > 0.75 ? 4 : 2, frac > 0.8 ? 1 : 0);
      }
      setCell(Math.round(rk.x), Math.round(rk.y), '█', 10, 3);
      // Small side flare below rocket head
      setCell(Math.round(rk.x) - 1, Math.round(rk.y) + 1, '/', 3, 1);
      setCell(Math.round(rk.x) + 1, Math.round(rk.y) + 1, '\\', 3, 1);
    }
  }

  function drawSparks() {
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const lifeRatio = Math.max(0, sp.life / sp.maxLife);
      const isRed = sp.palette === 'red';

      // Draw directional trail connecting origin to particle head (creates the iconic ASCII rays!)
      if (sp.isStreak && lifeRatio > 0.14) {
        const dx = sp.x - sp.ox;
        const dy = sp.y - sp.oy;
        const dist = Math.hypot(dx, dy);
        const maxTrail = Math.min(dist, sp.ringMode ? 5 : 22);
        const ch = dirChar(sp.vx, sp.vy);
        const step = 1.05;
        for (let d = Math.max(1.2, dist - maxTrail); d < dist - 0.6; d += step) {
          const t = d / (dist || 1);
          const tc = Math.round(sp.ox + dx * t);
          const tr = Math.round(sp.oy + dy * t);
          if (tr < 0 || tr >= horizonRow) continue;
          const tailFade = (d - (dist - maxTrail)) / maxTrail;
          const cIdx = isRed
            ? (tailFade > 0.65 && lifeRatio > 0.4 ? 8 : 7)
            : (tailFade > 0.72 && lifeRatio > 0.45 ? 4 : tailFade > 0.35 ? 3 : 2);
          setCell(tc, tr, tailFade > 0.35 ? ch : ':', cIdx, tailFade > 0.8 ? 1 : 0);
        }
      } else if (sp.ringMode && lifeRatio > 0.18) {
        // Subtle inner ring halo dots
        const tx = Math.round(sp.x - sp.vx * 0.045);
        const ty = Math.round(sp.y - sp.vy * 0.045);
        if (ty < horizonRow) {
          setCell(tx, ty, '·', isRed ? 7 : 3, 0);
        }
      }

      const hc = Math.round(sp.x);
      const hr = Math.round(sp.y);
      if (hr >= 0 && hr < horizonRow) {
        let colorIdx;
        let glow = 0;
        let headChar = sp.head;
        if (lifeRatio > 0.72) {
          colorIdx = isRed ? 9 : 10;
          glow = 3;
        } else if (lifeRatio > 0.42) {
          colorIdx = isRed ? 8 : 5;
          glow = 2;
        } else if (lifeRatio > 0.22) {
          colorIdx = isRed ? 7 : 4;
          glow = 1;
          headChar = sp.ringMode ? 'o' : '▒';
        } else {
          colorIdx = isRed ? 6 : 2;
          headChar = Math.random() > 0.4 ? '░' : '·';
        }
        setCell(hc, hr, headChar, colorIdx, glow);
      }
    }
  }

  function drawMaskFilled(mask, t, alphaFactor = 1.0, bandRevealTime = null, forceForeground = false) {
    if (!mask || alphaFactor <= 0.02) return;
    const len = FILL_STREAM.length;
    const timeShift = Math.floor(t * 7.5);
    const wavePos = (t * 0.75) % 1.8;

    for (let i = 0; i < mask.cells.length; i++) {
      const cell = mask.cells[i];
      if (cell.r >= horizonRow) continue;

      // Optional progressive reveal by text band (HAPPY -> NEW YEAR -> 2027 -> BY PS)
      let bandAlpha = alphaFactor;
      if (bandRevealTime !== null && cell.band >= 1 && cell.band <= 4) {
        const start = bandRevealTime + (cell.band - 1) * 0.22;
        const prog = (t - start) / 0.45;
        if (prog <= 0) continue;
        bandAlpha *= Math.min(1, prog);
      }

      const normX = cell.c / cols;
      const normY = cell.r / horizonRow;
      const shimmer = Math.sin((normX * 4.5 + normY * 1.8 - wavePos) * Math.PI);
      const isHighlight = shimmer > 0.62;
      const flicker = ((cell.c * 19 + cell.r * 37 + Math.floor(t * 10)) % 23) === 0;

      // Textured code/ASCII fill matching video's woven tapestry look
      let ch = FILL_STREAM[(cell.c * 3 + cell.r * 11 + timeShift) % len];
      if (cell.isEdge) {
        ch = (cell.c + cell.r) % 2 === 0 ? '=' : '#';
      } else if (flicker && bandAlpha > 0.65) {
        ch = '*';
      }

      let colorIdx;
      let glow = 0;
      if (bandAlpha < 0.35) {
        colorIdx = 2;
      } else if (cell.isEdge) {
        colorIdx = isHighlight ? 10 : 5;
        glow = isHighlight ? 2 : 1;
      } else if (isHighlight || flicker) {
        colorIdx = 5;
        glow = 1;
      } else {
        colorIdx = ((cell.c + cell.r * 2) % 3 === 0) ? 3 : 4;
        glow = 0;
      }

      if (forceForeground) {
        const idx = cell.r * cols + cell.c;
        charBuf[idx] = ch;
        colorBuf[idx] = colorIdx;
        glowBuf[idx] = glow;
      } else {
        setCell(cell.c, cell.r, ch, colorIdx, glow);
      }
    }
  }

  function drawConvergeParticles(t) {
    if (!convergeParticles.length || t > 8.1) return;
    const localT = t - 5.95;
    for (let i = 0; i < convergeParticles.length; i++) {
      const p = convergeParticles[i];
      const prog = (localT - p.delay) / p.duration;
      if (prog < 0) continue;
      if (prog >= 1.0) continue;
      // Ease out cubic with subtle swirl
      const inv = 1 - prog;
      const ease = 1 - inv * inv * inv;
      const swirl = Math.sin(prog * Math.PI) * (i % 2 === 0 ? 1 : -1) * 4.5 * inv;
      const c = Math.round(p.sx + (p.tx - p.sx) * ease + swirl);
      const r = Math.round(p.sy + (p.ty - p.sy) * ease);
      if (r >= 0 && r < horizonRow) {
        setCell(c, r, prog > 0.7 ? '█' : p.head, prog > 0.65 ? 5 : 4, prog > 0.7 ? 2 : 1);
      }
    }
  }

  function drawCountdown(t) {
    if (t >= 3.0) return;
    let digit = '3';
    let localT = t;
    if (t >= 2.0) {
      digit = '1';
      localT = t - 2.0;
    } else if (t >= 1.0) {
      digit = '2';
      localT = t - 1.0;
    }
    const mask = masks[digit];
    // Brief bright punch-in then subtle settle
    const fadeOut = localT > 0.84 ? Math.max(0.25, 1 - (localT - 0.84) / 0.16) : 1.0;
    drawMaskFilled(mask, t, fadeOut, null);

    // Subtle rising dust sparks around the countdown digit
    const centerC = cols * 0.5;
    const centerR = horizonRow * 0.37;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + t * 0.4;
      const rad = 14 + (i % 3) * 5 + Math.sin(t * 6 + i) * 2;
      const c = Math.round(centerC + Math.cos(ang) * rad * 1.35);
      const r = Math.round(centerR + Math.sin(ang) * rad * 0.55);
      if (r >= 0 && r < horizonRow && !mask.occupied[r * cols + c]) {
        setCell(c, r, i % 2 === 0 ? '░' : '·', i % 3 === 0 ? 4 : 2, i % 3 === 0 ? 1 : 0);
      }
    }
  }

  function drawLiteralSignature(t) {
    // Crisp lower-case signature directly above water horizon in finale ("happy new year 2027 by ps")
    if (t < 6.95) return;
    const msg = 'happy new year 2027 by ps';
    const r = Math.min(horizonRow - 2, Math.floor(horizonRow * 0.94));
    const startC = Math.floor((cols - msg.length) * 0.5);
    const fade = Math.min(1, (t - 6.95) / 0.6);
    if (fade < 0.15) return;
    for (let i = 0; i < msg.length; i++) {
      const ch = msg[i];
      if (ch === ' ') continue;
      const shimmer = Math.sin(t * 3.5 - i * 0.28) > 0.65;
      setCell(startC + i, r, ch, shimmer ? 10 : 5, shimmer ? 2 : 1);
    }
  }

  function drawWaterReflection(t) {
    // Subtle dark horizon hairline
    for (let c = 0; c < cols; c++) {
      const dash = (c + Math.floor(t * 2)) % 9 === 0 ? '-' : '=';
      setCell(c, horizonRow, dash, 2, 0);
    }

    // Mirror sky rows onto bottom water rows with horizontal ripple distortion
    const waterRows = rows - horizonRow - 1;
    for (let wr = 1; wr <= waterRows; wr++) {
      const destR = horizonRow + wr;
      if (destR >= rows) break;
      const srcOffset = Math.floor(wr * 2.5);
      const ripple = Math.round(Math.sin(t * 3.6 + wr * 0.95) * 1.15);

      for (let c = 0; c < cols; c++) {
        // Sample brightest cell from small vertical window above horizon
        let bestColor = 0;
        let bestIsRed = false;
        for (let k = 0; k < 4; k++) {
          const srcR = horizonRow - srcOffset - k;
          if (srcR < 0) continue;
          const sc = c + ripple;
          if (sc < 0 || sc >= cols) continue;
          const ci = colorBuf[srcR * cols + sc];
          if (ci > bestColor) {
            bestColor = ci;
            bestIsRed = ci >= 6 && ci <= 9;
          }
        }
        if (bestColor >= 2) {
          const fadeOut = wr / (waterRows + 1);
          const ch = WATER_CHARS[(c + wr + Math.floor(t * 6)) % WATER_CHARS.length];
          const wColor = bestIsRed
            ? (fadeOut < 0.60 ? 7 : 12)
            : (fadeOut < 0.50 ? 4 : fadeOut < 0.78 ? 3 : 11);
          // Rich horizontal shimmer streaks mirroring the fireworks
          if ((c + wr) % 2 === 0 || fadeOut < 0.55) {
            setCell(c, destR, ch, wColor, 0);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Canvas Paint Pass (Two-pass glow + razor crisp monospace text)
  // ---------------------------------------------------------------------------
  function paintCanvas() {
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Clear with pure warm-black sky
    ctx.fillStyle = PALETTE[0];
    ctx.fillRect(0, 0, w, h);

    ctx.font = `600 ${fontSize}px "JetBrains Mono", "Cascadia Mono", Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Group cells by palette color to minimize fillStyle state changes (super fast!)
    const buckets = Array.from({ length: PALETTE.length }, () => []);
    const glowBuckets = Array.from({ length: PALETTE.length }, () => []);
    let litCount = 0;

    for (let r = 0; r < rows; r++) {
      const py = gridOffsetY + (r + 0.5) * cellH;
      const rowBase = r * cols;
      for (let c = 0; c < cols; c++) {
        const idx = rowBase + c;
        const ci = colorBuf[idx];
        if (!ci) continue;
        const ch = charBuf[idx];
        if (!ch) continue;
        litCount++;
        const px = gridOffsetX + (c + 0.5) * cellW;
        buckets[ci].push(ch, px, py);
        if (glowBuf[idx] >= 2) {
          glowBuckets[ci].push(ch, px, py);
        }
      }
    }

    // Pass 1: Soft phosphor bloom behind bright tips & letter edges
    ctx.save();
    for (let ci = 1; ci < PALETTE.length; ci++) {
      const arr = glowBuckets[ci];
      if (!arr.length) continue;
      ctx.fillStyle = PALETTE[ci];
      ctx.shadowColor = ci >= 6 && ci <= 9 ? 'rgba(255, 78, 56, 0.85)' : 'rgba(255, 224, 145, 0.82)';
      ctx.shadowBlur = ci === 10 ? 14 : 9;
      for (let i = 0; i < arr.length; i += 3) {
        ctx.fillText(arr[i], arr[i + 1], arr[i + 2]);
      }
    }
    ctx.restore();

    // Pass 2: Sharp crisp ASCII glyphs
    for (let ci = 1; ci < PALETTE.length; ci++) {
      const arr = buckets[ci];
      if (!arr.length) continue;
      ctx.fillStyle = PALETTE[ci];
      for (let i = 0; i < arr.length; i += 3) {
        ctx.fillText(arr[i], arr[i + 1], arr[i + 2]);
      }
    }

    // Update live telemetry HUD
    statTime.textContent = simTime.toFixed(2);
    statRising.textContent = String(rockets.length);
    statBursts.textContent = String(totalBursts);
    statSparks.textContent = String(sparks.length + convergeParticles.length * (simTime >= 5.95 && simTime < 7.6 ? 1 : 0));
    statCells.textContent = String(litCount);
  }

  // ---------------------------------------------------------------------------
  // Main Loop
  // ---------------------------------------------------------------------------
  let lastFrameMs = performance.now();
  function frame(nowMs) {
    const rawDt = (nowMs - lastFrameMs) / 1000;
    lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (!paused) {
      simTime += dt;
      updateChoreography(simTime, dt);
      stepPhysics(dt);
      updatePhasePills();
    }

    clearGrid();
    drawStars(simTime);
    drawFinaleCrownRays(simTime);
    drawCountdown(simTime);
    drawRayFlashes();
    drawRockets();
    drawSparks();
    if (finaleStarted || simTime >= 5.95) {
      drawConvergeParticles(simTime);
      drawMaskFilled(masks.finale, simTime, 1.0, 6.22, true);
      drawLiteralSignature(simTime);
    }
    drawWaterReflection(simTime);
    paintCanvas();
    renderCodeWindow(getActiveCodeIndex(simTime));

    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------------------
  // Interactive Controls & Click-to-Launch Fireworks
  // ---------------------------------------------------------------------------
  let clickCount = 0;
  stageWrap.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ny = Math.min(0.80, Math.max(0.10, y / 0.855));
    const nx = Math.min(0.92, Math.max(0.08, x));

    clickCount += 1;
    if (clickCount >= 1) clickHint.classList.add('hidden');

    const palettes = ['gold', 'red', 'gold'];
    const kinds = ['burst', 'ring', 'peony'];
    const pal = palettes[clickCount % palettes.length];
    const kind = kinds[clickCount % kinds.length];
    spawnBurst(nx, ny, {
      kind,
      palette: pal,
      radius: 0.24 + Math.random() * 0.12,
      wide: 1.28,
      tall: 0.74,
      life: 1.35,
    });
  });

  replayBtn.addEventListener('click', () => {
    paused = false;
    pauseIcon.hidden = false;
    playIcon.hidden = true;
    resetShow(0);
  });

  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseIcon.hidden = paused;
    playIcon.hidden = !paused;
  });

  soundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundBtn.setAttribute('aria-pressed', String(soundEnabled));
    soundOffIcon.hidden = soundEnabled;
    soundOnIcon.hidden = !soundEnabled;
    if (soundEnabled) {
      ensureAudio();
      playChimeSfx();
    }
  });

  loopBtn.addEventListener('click', () => {
    autoLoop = !autoLoop;
    loopBtn.setAttribute('aria-pressed', String(autoLoop));
  });

  codeToggleBtn.addEventListener('click', () => {
    const hidden = hudPanel.classList.toggle('code-hidden');
    codeToggleBtn.setAttribute('aria-pressed', String(!hidden));
    requestAnimationFrame(resize);
  });

  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  phasePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = parseFloat(btn.dataset.jump || '0');
      paused = false;
      pauseIcon.hidden = false;
      playIcon.hidden = true;
      resetShow(target);
    });
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    const key = e.key.toLowerCase();
    if (key === ' ') {
      e.preventDefault();
      pauseBtn.click();
    } else if (key === 'r') {
      replayBtn.click();
    } else if (key === 'm') {
      soundBtn.click();
    } else if (key === 'c') {
      codeToggleBtn.click();
    } else if (key === 'f') {
      fsBtn.click();
    }
  });

  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => resize());
    ro.observe(stageWrap);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => resize()).catch(() => {});
  }

  // Boot!
  resize();
  resetShow(0);
  renderCodeWindow(0);
  requestAnimationFrame(() => resize());
  setTimeout(() => clickHint.classList.add('hidden'), 6500);
  requestAnimationFrame(frame);
})();
