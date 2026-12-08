// Half-Full Ponds: 2.5D textured-wash mountain fishery diorama, world hotspots, cast witness,
// deterministic time-based motion, reciprocal NPC dialogue, and live logistic rate gauges.
(async function () {
  let t = await window.GAI18n;
  const K = window.GAKernel(window.GAME_RULES);
  const H = window.GAME_RULES.helpers;
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const canvas = document.getElementById('stage');
  const g = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const pal = (name) => css.getPropertyValue(`--${name}`).trim();

  const plaquesEl = document.getElementById('plaques');
  const hotspotsEl = document.getElementById('hotspots');
  const promptsEl = document.getElementById('prompts');
  const bubblesEl = document.getElementById('bubbles');
  const goalLine = document.getElementById('goal-line');
  const hudDay = document.getElementById('hud-day');
  const meterBasket = document.getElementById('meter-basket');
  const basketVal = document.getElementById('basket-val');
  const basketWarn = document.getElementById('basket-warn');
  const meterClarity = document.getElementById('meter-clarity');
  const clarityVal = document.getElementById('clarity-val');
  const clarityWarn = document.getElementById('clarity-warn');
  const hudAp = document.getElementById('hud-ap');
  const hudFry = document.getElementById('hud-fry');
  const feedbackLine = document.getElementById('feedback-line');
  const lossCause = document.getElementById('loss-cause');
  const winBanner = document.getElementById('win-banner');
  const hudActions = document.getElementById('hud-actions');
  const ceremony = document.getElementById('ceremony');
  const readyDialog = document.getElementById('ready-dialog');
  const readyGoal = document.getElementById('ready-goal');
  const pauseDialog = document.getElementById('pause-dialog');
  const pauseBtn = document.getElementById('pause');
  const endResetBtn = document.getElementById('end-reset');

  // Custom run-state clock & flow controls (ready -> playing <-> paused -> ended)
  let runState = 'ready';
  let playOrigin = null;
  let frozenAt = null;
  let frozenTotal = 0;
  let lastRawFrame = null;
  let framePlayTime = 0;
  let resetArgs = [Number(params.get('seed')) || 1];
  let flowResetting = false;
  let probing = false;

  const playNow = (now = performance.now()) => {
    if (playOrigin === null) return 0;
    return Math.max(0, (frozenAt ?? now) - playOrigin - frozenTotal);
  };
  window.GAPlayTime = playNow;

  const nativeRAF = window.requestAnimationFrame;
  window.requestAnimationFrame = (cb) => nativeRAF.call(window, (now) => {
    if (now !== lastRawFrame) {
      framePlayTime = playNow(now);
      lastRawFrame = now;
    }
    cb(framePlayTime);
  });

  function setRunState(next) {
    if (runState === next) return;
    const now = performance.now();
    if (next === 'ready') {
      playOrigin = null;
      frozenAt = null;
      frozenTotal = 0;
    } else if (next === 'paused') {
      frozenAt ??= now;
    } else if (next === 'playing') {
      if (playOrigin === null) {
        playOrigin = now;
        frozenAt = null;
        frozenTotal = 0;
      } else if (frozenAt !== null) {
        frozenTotal += now - frozenAt;
        frozenAt = null;
      }
    } else if (next === 'ended' && frozenAt !== null) {
      frozenTotal += now - frozenAt;
      frozenAt = null;
    }
    runState = next;
    document.documentElement.dataset.gaState = next;
    readyDialog.hidden = next !== 'ready';
    readyDialog.open = next === 'ready';
    pauseDialog.hidden = next !== 'paused';
    pauseDialog.open = next === 'paused';
    pauseBtn.hidden = next !== 'playing';
    endResetBtn.hidden = next !== 'ended';
    if (next === 'playing') {
      exchangeStartMs = playNow();
    }
    window.dispatchEvent(new Event('ga:run-state'));
  }

  function wrapApi(api) {
    const rawStep = api.step;
    const rawReset = api.reset;
    const rawRestore = api.restore;
    const rawWithout = api.withoutNotifications;
    api.withoutNotifications = (fn) => {
      const prev = probing;
      probing = true;
      try { return rawWithout(fn); }
      finally { probing = prev; }
    };
    api.step = (a) => {
      if (probing) return rawStep(a);
      if (runState === 'paused') return false;
      const ok = rawStep(a);
      if (ok && runState === 'ready') setRunState('playing');
      if (ok && api.status() !== 'playing') setRunState('ended');
      return ok;
    };
    api.reset = (...args) => {
      resetArgs = args.length ? args : [1];
      const out = rawReset(...resetArgs);
      if (!probing) {
        setRunState(flowResetting || runState === 'ready' || runState === 'paused' ? 'ready' : 'playing');
      }
      return out;
    };
    api.restore = (snap) => {
      const out = rawRestore(snap);
      if (!probing) {
        if (api.status() !== 'playing') setRunState('ended');
        else if (runState === 'ended') setRunState('playing');
      }
      return out;
    };
    return api;
  }

  function flowRestart() {
    flowResetting = true;
    try { K.api.reset(...resetArgs); }
    finally { flowResetting = false; }
  }

  const DESKTOP_WORLD = { w: 1600, h: 900 };
  const PORTRAIT_WORLD = { w: 390, h: 844 };
  const cam = { s: 1, ox: 0, oy: 0, W: 0, H: 0, portrait: false };

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cam.W = innerWidth;
    cam.H = innerHeight;
    cam.portrait = cam.W < cam.H;
    const W = cam.portrait ? PORTRAIT_WORLD : DESKTOP_WORLD;
    canvas.width = Math.round(cam.W * dpr);
    canvas.height = Math.round(cam.H * dpr);
    canvas.style.width = `${cam.W}px`;
    canvas.style.height = `${cam.H}px`;
    cam.s = Math.min(cam.W / W.w, cam.H / W.h);
    cam.ox = (cam.W - W.w * cam.s) / 2;
    cam.oy = (cam.H - W.h * cam.s) / 2;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pondLayout(index) {
    if (cam.portrait) {
      const y = 212 + index * 158;
      return {
        cx: 195, cy: y, rx: 86, ry: 28,
        pierX: 54, pierY: y + 8,
        chuteX: 336, chuteY: y + 8,
        plaqueX: 195, plaqueY: y - 54,
      };
    }
    const pts = [
      { cx: 350, cy: 335, rx: 152, ry: 60, pierX: 185, pierY: 368, chuteX: 515, chuteY: 318, plaqueX: 350, plaqueY: 412 },
      { cx: 695, cy: 565, rx: 162, ry: 64, pierX: 515, pierY: 598, chuteX: 875, chuteY: 545, plaqueX: 695, plaqueY: 646 },
      { cx: 1015, cy: 335, rx: 152, ry: 60, pierX: 850, pierY: 368, chuteX: 1180, chuteY: 318, plaqueX: 1015, plaqueY: 412 },
    ];
    return pts[index];
  }

  function actorWorldPos(id, S) {
    if (cam.portrait) {
      if (id === 'mei') return { x: 248, y: 635, h: 58 };
      if (id === 'chen') return { x: 342, y: 635, h: 58 };
      const act = S.lastAction || '';
      if (act.startsWith('scoop-')) return { x: 102, y: 212 + Number(act.slice(6)) * 158 + 20, h: 60 };
      if (act.startsWith('stock-')) return { x: 286, y: 212 + Number(act.slice(6)) * 158 + 20, h: 60 };
      if (act === 'talk') return { x: 172, y: 635, h: 60 };
      return { x: 66, y: 635, h: 60 };
    }
    if (id === 'mei') return { x: 1345, y: 605, h: 120 };
    if (id === 'chen') return { x: 1505, y: 605, h: 120 };
    const act = S.lastAction || '';
    if (act.startsWith('scoop-')) {
      const idx = Number(act.slice(6));
      const p = pondLayout(idx);
      return { x: p.pierX + (idx === 1 ? 115 : 86), y: p.pierY - (idx === 1 ? 10 : 38), h: 122 };
    }
    if (act.startsWith('stock-')) {
      const idx = Number(act.slice(6));
      const p = pondLayout(idx);
      return { x: p.chuteX - (idx === 1 ? 115 : 86), y: p.chuteY - (idx === 1 ? 10 : 38), h: 122 };
    }
    if (act === 'talk') return { x: 1200, y: 605, h: 122 };
    return { x: 695, y: 445, h: 122 };
  }

  const toScreen = (x, y) => ({ x: cam.ox + x * cam.s, y: cam.oy + y * cam.s });

  const playNowFallback = () => playNow();

  // Deterministic time-based tween state (never drifts per frame count).
  let prevValues = {
    linX: 695, linY: 455,
    linTargetX: 695, linTargetY: 455,
    linDuration: 420,
    ponds: [80, 40, 120],
    startedAt: 0,
  };
  let curStepTime = 0;

  function snapFromState(S) {
    const linP = actorWorldPos('lin', S);
    prevValues = {
      linX: linP.x,
      linY: linP.y,
      linTargetX: linP.x,
      linTargetY: linP.y,
      linDuration: 420,
      ponds: S.ponds.map((p) => p.P),
      startedAt: playNow(),
    };
    curStepTime = prevValues.startedAt;
  }

  function interpValue(fromVal, toVal, now, durationMs = 420) {
    if (FAST || reducedMotion.matches) return toVal;
    const u = Math.max(0, Math.min(1, (now - curStepTime) / durationMs));
    return fromVal + (toVal - fromVal) * u;
  }

  const castState = {
    lin: { state: 'idle', revision: 1, action: 'start', until: 0 },
    mei: { state: 'idle', revision: 1, action: 'start', until: 0 },
    chen: { state: 'idle', revision: 1, action: 'start', until: 0 },
  };
  let lastRenderedAction = '';
  let dialogueExchangeId = 0;
  let exchangeStartMs = 0;
  let firstConfirmed = false;
  let ceremonyTimer = null;

  function formatEquation(p) {
    const { a, b } = H.coeffPair(p);
    if (p.form === 'factored') return `${a}P(${b}−P)`;
    if (p.form === 'normalized') return `${a}P(1−P/${b})`;
    return `${a}P−${b}P²`;
  }

  function triggerCastCue(action, S) {
    const now = playNow();
    const st = K.api.status();
    const holdUntil = reducedMotion.matches ? Number.MAX_SAFE_INTEGER : now + 850;
    if (st === 'won') {
      castState.lin = { state: 'celebrate', revision: castState.lin.revision + 1, action: action?.id || 'end-day', until: Number.MAX_SAFE_INTEGER };
      castState.mei = { state: 'celebrate', revision: castState.mei.revision + 1, action: action?.id || 'end-day', until: Number.MAX_SAFE_INTEGER };
      castState.chen = { state: 'celebrate', revision: castState.chen.revision + 1, action: action?.id || 'end-day', until: Number.MAX_SAFE_INTEGER };
      return;
    }
    if (st === 'lost') {
      castState.lin = { state: 'fail', revision: castState.lin.revision + 1, action: action?.id || 'end-day', until: Number.MAX_SAFE_INTEGER };
      castState.mei = { state: 'fail', revision: castState.mei.revision + 1, action: action?.id || 'end-day', until: Number.MAX_SAFE_INTEGER };
      castState.chen = { state: 'fail', revision: castState.chen.revision + 1, action: action?.id || 'end-day', until: Number.MAX_SAFE_INTEGER };
      return;
    }
    const id = action?.id || 'step';
    const isBad = (S.events || []).some((e) => e.kind === 'overflow' || (e.kind === 'scoop' && e.good === false));
    castState.lin = {
      state: isBad ? 'fail' : id === 'talk' ? 'react' : 'work',
      revision: castState.lin.revision + 1,
      action: id,
      until: holdUntil,
    };
    castState.mei = {
      state: isBad ? 'fail' : id === 'talk' ? 'work' : 'react',
      revision: castState.mei.revision + 1,
      action: id,
      until: holdUntil,
    };
    castState.chen = {
      state: isBad ? 'fail' : id === 'talk' ? 'react' : 'work',
      revision: castState.chen.revision + 1,
      action: id,
      until: holdUntil,
    };
  }

  function drawPortrait(canvasEl, who) {
    const ctx = canvasEl.getContext('2d');
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = pal('paper');
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = who === 'lin' ? pal('pine') : who === 'mei' ? pal('ochre') : pal('slate');
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.88, w * 0.34, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = pal('paper-warm');
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.48, w * 0.2, 0, Math.PI * 2);
    ctx.fill();
    if (who === 'lin') {
      ctx.fillStyle = pal('gold');
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.3, w * 0.38, h * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (who === 'mei') {
      ctx.fillStyle = pal('ink');
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.34, w * 0.21, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.fillStyle = pal('vermilion');
      ctx.fillRect(w * 0.26, h * 0.24, w * 0.48, h * 0.12);
    }
    ctx.fillStyle = pal('ink');
    ctx.fillRect(w * 0.41, h * 0.46, 3, 3);
    ctx.fillRect(w * 0.54, h * 0.46, 3, 3);
  }

  function drawActor(id, S, now) {
    const target = actorWorldPos(id, S);
    const ax = id === 'lin' ? interpValue(prevValues.linX, target.x, now, prevValues.linDuration) : target.x;
    const ay = id === 'lin' ? interpValue(prevValues.linY, target.y, now, prevValues.linDuration) : target.y;
    const h = target.h;
    const poseObj = castState[id];
    if (now > poseObj.until && K.api.status() === 'playing' && poseObj.state !== 'idle') {
      poseObj.state = 'idle';
    }
    const pose = poseObj.state;
    const bob = FAST || reducedMotion.matches ? 0
      : pose === 'celebrate' ? Math.abs(Math.sin(now / 150)) * -8
      : pose === 'work' ? Math.sin(now / 110) * 5
      : pose === 'react' ? Math.sin(now / 140) * 3
      : Math.sin(now / 420 + (id === 'mei' ? 1.5 : id === 'chen' ? 3.0 : 0)) * 2.5;

    const footX = ax;
    const footY = ay + h * 0.45;
    const scale = h / 120;

    g.save();
    g.translate(footX, footY + bob);
    g.scale(scale, scale);

    g.fillStyle = pal('slate');
    g.globalAlpha = 0.28;
    g.beginPath();
    g.ellipse(0, 4, 24, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;

    g.fillStyle = id === 'lin' ? pal('pine') : id === 'mei' ? pal('ochre') : pal('slate');
    ctxBody(g, id, pose);
    g.restore();
  }

  function ctxBody(g, id, pose) {
    g.beginPath();
    g.moveTo(-18, 0);
    g.lineTo(-14, -68);
    g.lineTo(14, -68);
    g.lineTo(18, 0);
    g.closePath();
    g.fill();

    g.fillStyle = id === 'lin' ? pal('cream') : id === 'mei' ? pal('slate') : pal('ochre');
    g.fillRect(-9, -62, 18, 48);

    g.strokeStyle = pal('ink');
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    if (pose === 'celebrate') {
      g.moveTo(-13, -58); g.lineTo(-28, -90);
      g.moveTo(13, -58); g.lineTo(28, -90);
    } else if (pose === 'work') {
      g.moveTo(-13, -58); g.lineTo(-32, -44);
      g.moveTo(13, -58); g.lineTo(32, -38);
    } else if (pose === 'react') {
      g.moveTo(-13, -58); g.lineTo(-26, -68);
      g.moveTo(13, -58); g.lineTo(24, -42);
    } else if (pose === 'fail') {
      g.moveTo(-13, -58); g.lineTo(-22, -26);
      g.moveTo(13, -58); g.lineTo(22, -26);
    } else {
      g.moveTo(-13, -58); g.lineTo(-22, -38);
      g.moveTo(13, -58); g.lineTo(22, -38);
    }
    g.stroke();

    g.fillStyle = pal('paper-warm');
    g.beginPath();
    g.arc(0, -82, 15, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = pal('ink');
    g.lineWidth = 2;
    g.stroke();

    if (id === 'lin') {
      g.fillStyle = pal('gold');
      g.beginPath();
      g.ellipse(0, -94, 28, 7, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.arc(0, -96, 12, Math.PI, 0);
      g.fill();
    } else if (id === 'mei') {
      g.fillStyle = pal('ink');
      g.beginPath();
      g.arc(0, -85, 16, Math.PI, 0);
      g.fill();
      g.fillStyle = pal('paper');
      g.fillRect(14, -52, 16, 20);
      g.strokeStyle = pal('pine');
      g.strokeRect(14, -52, 16, 20);
    } else {
      g.fillStyle = pal('vermilion');
      g.fillRect(-16, -98, 32, 9);
      g.fillStyle = pal('cream');
      g.fillRect(-10, -73, 20, 6);
    }

    g.fillStyle = pal('ink');
    const eyeY = pose === 'fail' ? -79 : -82;
    g.fillRect(-6, eyeY, 3, 3);
    g.fillRect(3, eyeY, 3, 3);
  }

  function drawPond(p, now) {
    const L = pondLayout(p.index);
    const P = interpValue(prevValues.ponds[p.index] ?? p.P, p.P, now, 420);
    const ratio = Math.min(1.38, P / Math.max(1, p.K));
    const over = p.P > p.K;
    const nearPeak = Math.abs(p.P - p.K / 2) <= p.K * 0.14;

    g.save();
    g.fillStyle = pal('slate');
    g.beginPath();
    g.ellipse(L.cx, L.cy + 7, L.rx + 12, L.ry + 10, 0, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = !p.open ? pal('paper-warm') : over ? pal('water-over') : pal('water');
    g.beginPath();
    g.ellipse(L.cx, L.cy, L.rx, L.ry, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = pal('pine');
    g.lineWidth = 3;
    g.stroke();

    if (!p.open) {
      g.fillStyle = pal('ochre');
      g.fillRect(L.cx - L.rx * 0.65, L.cy - 5, L.rx * 1.3, 10);
      g.restore();
      return;
    }

    const rate = H.rateAt(P, p.r, p.K);
    const speed = FAST || reducedMotion.matches ? 0 : (over ? 0.004 : 0.0018 + Math.max(0, rate) * 0.00018);
    const ripple = (now * speed) % 1;
    g.strokeStyle = over ? pal('vermilion') : nearPeak ? pal('gold') : pal('water-light');
    g.lineWidth = nearPeak ? 3 : 2;
    g.globalAlpha = 0.65 * (1 - ripple);
    g.beginPath();
    g.ellipse(L.cx, L.cy, L.rx * (0.25 + ripple * 0.62), L.ry * (0.25 + ripple * 0.62), 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;

    const fishCount = Math.max(2, Math.min(18, Math.round((P / p.K) * 12)));
    for (let i = 0; i < fishCount; i++) {
      const ang = (i / fishCount) * Math.PI * 2 + (FAST || reducedMotion.matches ? 0 : now * 0.0008 * (i % 2 ? 1 : -1));
      const fx = L.cx + Math.cos(ang) * (L.rx * 0.55 * (0.35 + (i % 3) * 0.25));
      const fy = L.cy + Math.sin(ang) * (L.ry * 0.55 * (0.35 + (i % 3) * 0.25));
      g.save();
      g.translate(fx, fy);
      g.rotate(ang + Math.PI / 2);
      g.fillStyle = over ? pal('paper-warm') : i % 3 === 0 ? pal('gold') : pal('ochre');
      g.beginPath();
      g.ellipse(0, 0, cam.portrait ? 5 : 9, cam.portrait ? 2.5 : 4.5, 0, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.moveTo(-6, 0);
      g.lineTo(-11, -3.5);
      g.lineTo(-11, 3.5);
      g.closePath();
      g.fill();
      g.restore();
    }

    const postX = L.cx + L.rx * 0.72;
    const postBot = L.cy + L.ry * 0.35;
    const postH = cam.portrait ? 54 : 108;
    const barW = cam.portrait ? 10 : 16;
    const kTop = postBot - postH;

    g.fillStyle = pal('cream');
    g.fillRect(postX - barW / 2, kTop - 16, barW, postH + 16);
    g.strokeStyle = pal('pine');
    g.lineWidth = 2;
    g.strokeRect(postX - barW / 2, kTop - 16, barW, postH + 16);

    const fillH = Math.min(postH + 14, ratio * postH);
    g.fillStyle = over ? pal('danger') : nearPeak ? pal('gold') : pal('water-light');
    g.fillRect(postX - barW / 2 + 2, postBot - fillH, barW - 4, fillH);

    const halfY = postBot - postH * 0.5;
    g.fillStyle = pal('gold');
    g.beginPath();
    g.moveTo(postX - barW, halfY);
    g.lineTo(postX - barW / 2, halfY - 5);
    g.lineTo(postX, halfY);
    g.lineTo(postX - barW / 2, halfY + 5);
    g.closePath();
    g.fill();
    g.strokeStyle = pal('ink');
    g.lineWidth = 1.5;
    g.stroke();

    g.fillStyle = pal('vermilion');
    g.fillRect(postX - barW, kTop - 3, barW * 2, 5);

    const dialX = L.cx - L.rx * 0.72;
    const dialY = L.cy - L.ry * 0.25;
    const dialR = cam.portrait ? 12 : 20;
    g.fillStyle = pal('cream');
    g.beginPath();
    g.arc(dialX, dialY, dialR, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = pal('pine');
    g.lineWidth = 2;
    g.stroke();

    const maxR = (p.r * p.K) / 4;
    const normRate = Math.max(-0.5, Math.min(1, rate / Math.max(1, maxR)));
    const needleAng = normRate >= 0
      ? -Math.PI + normRate * (Math.PI / 2)
      : -Math.PI - normRate * (Math.PI / 2);
    g.strokeStyle = over ? pal('danger') : nearPeak ? pal('vermilion') : pal('ink');
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(dialX, dialY);
    g.lineTo(dialX + Math.cos(needleAng) * (dialR - 3), dialY + Math.sin(needleAng) * (dialR - 3));
    g.stroke();

    g.restore();
  }

  function drawWorld(now) {
    const W = cam.portrait ? PORTRAIT_WORLD : DESKTOP_WORLD;
    const S = K.S;
    const st = K.api.status();

    g.fillStyle = pal('paper');
    g.fillRect(0, 0, cam.W, cam.H);

    g.save();
    g.translate(cam.ox, cam.oy);
    g.scale(cam.s, cam.s);

    g.fillStyle = st === 'lost' ? pal('slate') : pal('paper');
    g.fillRect(-300, -100, W.w + 600, W.h + 200);

    g.fillStyle = st === 'lost' ? pal('paper-warm') : pal('gold');
    g.globalAlpha = st === 'lost' ? 0.35 : 0.85;
    g.beginPath();
    g.arc(W.w * 0.82, W.h * 0.14, cam.portrait ? 22 : 52, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;

    g.fillStyle = pal('meadow');
    g.beginPath();
    g.moveTo(-200, W.h * 0.3);
    g.quadraticCurveTo(W.w * 0.25, W.h * 0.18, W.w * 0.55, W.h * 0.26);
    g.quadraticCurveTo(W.w * 0.85, W.h * 0.33, W.w + 200, W.h * 0.22);
    g.lineTo(W.w + 200, W.h + 100);
    g.lineTo(-200, W.h + 100);
    g.closePath();
    g.fill();

    g.fillStyle = pal('paper-warm');
    g.beginPath();
    g.moveTo(-200, W.h * 0.34);
    g.quadraticCurveTo(W.w * 0.5, W.h * 0.28, W.w + 200, W.h * 0.36);
    g.lineTo(W.w + 200, W.h + 100);
    g.lineTo(-200, W.h + 100);
    g.closePath();
    g.fill();

    g.strokeStyle = pal('water-light');
    g.lineWidth = cam.portrait ? 6 : 14;
    g.lineCap = 'round';
    const l0 = pondLayout(0);
    const l1 = pondLayout(1);
    const l2 = pondLayout(2);
    g.beginPath();
    g.moveTo(l0.cx, l0.cy);
    g.lineTo(l1.cx, l1.cy);
    g.moveTo(l2.cx, l2.cy);
    g.lineTo(l1.cx, l1.cy);
    g.stroke();

    for (const p of S.ponds) drawPond(p, now);

    const bx = cam.portrait ? 290 : 1420;
    const by = cam.portrait ? 675 : 705;
    const fillRatio = Math.min(1, S.basket / Math.max(1, S.target));
    g.fillStyle = pal('ochre');
    g.beginPath();
    g.roundRect(bx - 24, by - 16, 48, 32, 7);
    g.fill();
    g.strokeStyle = pal('pine');
    g.lineWidth = 2.5;
    g.stroke();
    g.fillStyle = pal('gold');
    g.fillRect(bx - 18, by + 10 - fillRatio * 20, 36, fillRatio * 20);

    drawActor('lin', S, now);
    drawActor('mei', S, now);
    drawActor('chen', S, now);

    if (st === 'won') {
      const pulse = FAST || reducedMotion.matches ? 1 : 0.8 + 0.2 * Math.sin(now / 260);
      g.fillStyle = pal('gold');
      g.globalAlpha = 0.22 * pulse;
      g.fillRect(0, 0, W.w, W.h);
      g.globalAlpha = 1;
      for (let i = 0; i < 8; i++) {
        const lx = W.w * (0.12 + i * 0.11);
        const ly = W.h * 0.18 + Math.sin(i * 1.7 + (FAST || reducedMotion.matches ? 0 : now * 0.002)) * 10;
        g.fillStyle = pal('vermilion');
        g.beginPath();
        g.ellipse(lx, ly, cam.portrait ? 8 : 14, cam.portrait ? 11 : 18, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else if (st === 'lost') {
      g.fillStyle = pal('ink');
      g.globalAlpha = 0.28;
      g.fillRect(0, 0, W.w, W.h);
      g.globalAlpha = 0.9;
      g.strokeStyle = pal('danger');
      g.lineWidth = cam.portrait ? 6 : 12;
      g.beginPath();
      g.moveTo(W.w * 0.42, W.h * 0.22);
      g.lineTo(W.w * 0.58, W.h * 0.38);
      g.moveTo(W.w * 0.58, W.h * 0.22);
      g.lineTo(W.w * 0.42, W.h * 0.38);
      g.stroke();
      g.globalAlpha = 1;
    }

    g.restore();
  }

  function makeIcon(kind) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', 'currentColor');
    if (kind === 'scoop') {
      path.setAttribute('d', 'M3 19l8-8a5 5 0 117-7 5 5 0 01-7 7l-8 8z');
    } else if (kind === 'stock') {
      path.setAttribute('d', 'M12 2c3 5 6 8 6 12a6 6 0 11-12 0c0-4 3-7 6-12z');
    } else {
      path.setAttribute('d', 'M4 4h16v11H7l-3 3V4z');
    }
    svg.appendChild(path);
    return svg;
  }

  function layoutDom() {
    const S = K.S;
    const st = K.api.status();
    const legal = K.api.legalActions();
    const topBand = document.querySelector('header.band.top');
    const botBand = document.querySelector('footer.band.bottom');

    goalLine.textContent = t('goal', { days: S.days, target: S.target });
    readyGoal.textContent = goalLine.textContent;
    hudDay.textContent = t('hud.day', { day: Math.min(S.day, S.days), days: S.days });
    hudAp.textContent = t('hud.ap', { ap: S.ap, maxAp: S.maxAp });
    hudFry.textContent = t('hud.fry', { fry: S.fry });

    meterBasket.setAttribute('data-ga-max', String(S.target));
    meterBasket.setAttribute('data-ga-due', String(S.days + 1));
    meterBasket.setAttribute('data-ga-target', String(S.target));
    basketVal.textContent = `${S.basket}/${S.target}`;
    const basketUrgent = st === 'playing' && S.day >= S.days && S.basket < S.target;
    const basketCaution = st === 'playing' && !basketUrgent && S.day >= S.days - 1 && S.basket < S.target;
    meterBasket.setAttribute('data-ga-level', basketUrgent ? 'danger' : basketCaution ? 'caution' : 'ok');
    basketWarn.hidden = !basketUrgent;
    basketWarn.textContent = basketUrgent ? t('warning.basket') : '';

    clarityVal.textContent = `${S.clarity}/100`;
    const clarityDanger = S.clarity <= 25;
    const clarityCaution = !clarityDanger && S.clarity <= 55;
    meterClarity.setAttribute('data-ga-level', clarityDanger ? 'danger' : clarityCaution ? 'caution' : 'ok');
    clarityWarn.hidden = !clarityDanger;
    clarityWarn.textContent = clarityDanger ? t('warning.clarity') : '';

    const topClear = (topBand?.getBoundingClientRect().bottom || 58) + 6;
    const botClear = cam.H - ((botBand?.getBoundingClientRect().height || 58) + 6);

    plaquesEl.replaceChildren();
    for (const p of S.ponds) {
      const L = pondLayout(p.index);
      const sc = toScreen(L.plaqueX, L.plaqueY);
      const el = document.createElement('div');
      el.className = `plaque${p.open && p.P > p.K ? ' over' : ''}`;
      el.setAttribute('data-ga-world-object', p.id);
      if (p.open) {
        el.textContent = `${t(`pond.${p.index}`)} P=${Math.round(p.P)} · ${formatEquation(p)}`;
      } else {
        el.textContent = `${t(`pond.${p.index}`)} · ${t('pond.locked', { day: p.index === 1 ? 2 : 3 })}`;
      }
      plaquesEl.appendChild(el);
      const halfW = el.offsetWidth / 2;
      el.style.left = `${Math.max(6, Math.min(cam.W - el.offsetWidth - 6, sc.x - halfW))}px`;
      el.style.top = `${Math.max(topClear, sc.y)}px`;
    }

    hotspotsEl.replaceChildren();
    hudActions.replaceChildren();

    const limitStr = `${S.ap}/${S.maxAp}`;
    const talkLimit = '1/1';
    for (const a of legal) {
      if (a.idle) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ga-button primary';
        b.setAttribute('data-ga-action', a.id);
        b.textContent = t('action.wait');
        hudActions.appendChild(b);
        continue;
      }

      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-ga-action', a.id);

      const head = document.createElement('span');
      head.className = 'action-head';
      const titleSpan = document.createElement('span');
      const meta = document.createElement('span');
      meta.className = 'action-meta';

      const prevSpan = document.createElement('span');
      prevSpan.setAttribute('data-ga-preview', '');
      const limitEl = document.createElement('span');

      if (a.type === 'scoop') {
        const p = S.ponds[a.pond];
        const L = pondLayout(a.pond);
        const sc = toScreen(L.pierX, L.pierY);
        const gain = H.scoopGain(p);
        b.className = 'hotspot scoop';
        b.setAttribute('data-ga-world-object', `pier-${a.pond}`);
        head.append(makeIcon('scoop'), titleSpan);
        titleSpan.textContent = t('action.scoop');
        const deltaEl = document.createElement('span');
        deltaEl.setAttribute('data-ga-delta', 'basket');
        deltaEl.setAttribute('data-ga-value', `+${gain}`);
        deltaEl.setAttribute('data-ga-impact', gain >= 25 ? 'high' : 'low');
        deltaEl.textContent = t(gain >= 25 ? 'preview.scoopPrime' : 'preview.scoopSmall', { gain });
        prevSpan.appendChild(deltaEl);
        limitEl.setAttribute('data-ga-limit', limitStr);
        limitEl.textContent = limitStr;
        meta.append(prevSpan, limitEl);
        b.append(head, meta);
        hotspotsEl.appendChild(b);
        const bw = b.offsetWidth;
        const bh = b.offsetHeight;
        b.style.left = `${Math.max(6, Math.min(cam.W - bw - 6, sc.x - bw / 2))}px`;
        b.style.top = `${Math.max(topClear, Math.min(botClear - bh, sc.y - bh / 2))}px`;
      } else if (a.type === 'stock') {
        const p = S.ponds[a.pond];
        const L = pondLayout(a.pond);
        const sc = toScreen(L.chuteX, L.chuteY);
        const over = p.P + H.STOCK_AMT > p.K;
        const drop = over ? Math.min(S.clarity, 25) : 0;
        b.className = 'hotspot stock';
        b.setAttribute('data-ga-world-object', `chute-${a.pond}`);
        if (over) b.setAttribute('data-ga-risk', 'heavy');
        head.append(makeIcon('stock'), titleSpan);
        titleSpan.textContent = t('action.stock');
        if (over && drop > 0) {
          const deltaEl = document.createElement('span');
          deltaEl.setAttribute('data-ga-delta', 'clarity');
          deltaEl.setAttribute('data-ga-value', `-${drop}`);
          deltaEl.textContent = t('preview.stockOver', { delta: `-${drop}`, amt: H.STOCK_AMT });
          prevSpan.appendChild(deltaEl);
        } else {
          const impEl = document.createElement('span');
          impEl.setAttribute('data-ga-impact', p.P < p.K / 2 ? 'high' : 'medium');
          impEl.textContent = t('preview.stockSafe', { amt: H.STOCK_AMT });
          prevSpan.appendChild(impEl);
        }
        limitEl.setAttribute('data-ga-limit', limitStr);
        limitEl.textContent = limitStr;
        meta.append(prevSpan, limitEl);
        b.append(head, meta);
        hotspotsEl.appendChild(b);
        const bw = b.offsetWidth;
        const bh = b.offsetHeight;
        b.style.left = `${Math.max(6, Math.min(cam.W - bw - 6, sc.x - bw / 2))}px`;
        b.style.top = `${Math.max(topClear, Math.min(botClear - bh, sc.y - bh / 2))}px`;
      } else if (a.type === 'talk') {
        const meiPos = actorWorldPos('mei', S);
        const sc = toScreen(meiPos.x, meiPos.y + meiPos.h * 0.68);
        b.className = 'hotspot talk';
        b.setAttribute('data-ga-world-object', 'mei');
        head.append(makeIcon('talk'), titleSpan);
        titleSpan.textContent = t('action.talk');
        const impEl = document.createElement('span');
        impEl.setAttribute('data-ga-impact', 'low');
        impEl.textContent = t('preview.talk');
        prevSpan.appendChild(impEl);
        limitEl.setAttribute('data-ga-limit', talkLimit);
        limitEl.textContent = talkLimit;
        meta.append(prevSpan, limitEl);
        b.append(head, meta);
        hotspotsEl.appendChild(b);
        const bw = b.offsetWidth;
        const bh = b.offsetHeight;
        b.style.left = `${Math.max(6, Math.min(cam.W - bw - 6, sc.x - bw / 2))}px`;
        b.style.top = `${Math.max(topClear, Math.min(botClear - bh, sc.y))}px`;
      }
    }

    promptsEl.replaceChildren();
    if (st === 'playing' && S.day === 1) {
      const scoopBtn = hotspotsEl.querySelector('[data-ga-action="scoop-0"]');
      const talkBtn = hotspotsEl.querySelector('[data-ga-action="talk"]');
      if (!firstConfirmed && scoopBtn) {
        const r = scoopBtn.getBoundingClientRect();
        const chip = document.createElement('div');
        chip.className = 'guide-chip';
        chip.setAttribute('data-ga-prompt', 'scoop-0');
        chip.textContent = t('prompt.first');
        promptsEl.appendChild(chip);
        chip.style.left = `${Math.max(8, Math.min(cam.W - chip.offsetWidth - 8, r.left))}px`;
        chip.style.top = `${Math.max(topClear, r.top - chip.offsetHeight - 10)}px`;
      } else if (firstConfirmed) {
        const conf = document.createElement('div');
        conf.className = 'guide-chip confirmed';
        conf.setAttribute('data-ga-confirmed', 'scoop-0');
        conf.textContent = t('confirm.first');
        promptsEl.appendChild(conf);
        conf.style.left = `${Math.max(10, cam.W * 0.04)}px`;
        conf.style.top = `${Math.max(topClear, cam.H * 0.14)}px`;

        if (talkBtn) {
          const r = talkBtn.getBoundingClientRect();
          const nextChip = document.createElement('div');
          nextChip.className = 'guide-chip';
          nextChip.setAttribute('data-ga-prompt', 'talk');
          nextChip.textContent = t('prompt.second');
          promptsEl.appendChild(nextChip);
          nextChip.style.left = `${Math.max(8, Math.min(cam.W - nextChip.offsetWidth - 8, r.right - nextChip.offsetWidth))}px`;
          nextChip.style.top = `${Math.max(topClear, r.top - nextChip.offsetHeight - 8)}px`;
        }
      }
    }

    feedbackLine.hidden = !S.lastAction;
    feedbackLine.textContent = S.lastAction ? t('feedback.done') : '';
    if (st === 'playing') {
      lossCause.hidden = true;
      winBanner.hidden = true;
    } else if (st === 'won') {
      lossCause.hidden = true;
      winBanner.hidden = false;
      winBanner.textContent = t('ending.won');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'ga-button primary';
      retry.setAttribute('data-ga-restart', '');
      retry.setAttribute('data-ga-ui', 'restart');
      retry.textContent = t('action.retry');
      hudActions.replaceChildren(retry);
    } else {
      winBanner.hidden = true;
      const causeKey = S.cause === 'clarity' ? 'clarity' : 'basket';
      lossCause.hidden = false;
      lossCause.setAttribute('data-ga-cause', causeKey);
      lossCause.textContent = t('ending.lost', { reason: t(`cause.${causeKey}`) });
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'ga-button primary';
      retry.setAttribute('data-ga-restart', '');
      retry.setAttribute('data-ga-ui', 'restart');
      retry.textContent = t('action.retry');
      hudActions.replaceChildren(retry);
    }

    layoutBubbles(playNow());
  }

  function layoutBubbles(now) {
    const S = K.S;
    const isExchange = S.lastAction === 'talk' || (S.day === 1 && S.ap === 1 && !S.lastAction);
    const elapsed = now - exchangeStartMs;
    const stepTag = !reducedMotion.matches && isExchange && elapsed >= 280 ? 1 : 0;
    const speaker = isExchange
      ? (stepTag === 1 ? 'chen' : 'mei')
      : (S.lastAction && (S.lastAction.startsWith('scoop-') || S.lastAction.startsWith('stock-')) ? 'lin' : 'mei');
    const recipient = speaker === 'mei' ? 'chen' : 'mei';
    const lineKey = speaker === 'mei' ? S.mei.line : speaker === 'chen' ? S.chen.line : S.lin.line;
    const speechId = `${S.day}-${S.lastAction || 'open'}-${speaker}-${stepTag}`;

    const existing = bubblesEl.firstElementChild;
    const pos = actorWorldPos(speaker, S);
    const ax = speaker === 'lin' ? interpValue(prevValues.linX, pos.x, now, prevValues.linDuration) : pos.x;
    const ay = speaker === 'lin' ? interpValue(prevValues.linY, pos.y, now, prevValues.linDuration) : pos.y;
    const topScreen = toScreen(ax, ay - pos.h * 0.45 - 10);

    let bubble = existing;
    if (!bubble || bubble.getAttribute('data-ga-life-speech') !== speechId) {
      bubblesEl.replaceChildren();
      bubble = document.createElement('div');
      bubble.className = 'bubble';
      bubble.setAttribute('data-ga-life-speech', speechId);
      bubble.setAttribute('data-speaker', speaker);
      bubble.setAttribute('data-recipient', recipient);
      bubble.setAttribute('data-kind', isExchange ? 'exchange' : 'bark');
      if (isExchange) bubble.setAttribute('data-exchange', `ex-${dialogueExchangeId}`);

      const portraitCanvas = document.createElement('canvas');
      portraitCanvas.width = 34;
      portraitCanvas.height = 34;
      drawPortrait(portraitCanvas, speaker);

      const lineSpan = document.createElement('span');
      lineSpan.setAttribute('data-ga-life-line', '');
      lineSpan.textContent = t(lineKey || `${speaker}.start`);

      bubble.append(portraitCanvas, lineSpan);
      bubblesEl.appendChild(bubble);
    }

    const unclampedLeft = topScreen.x;
    const minLeft = bubble.offsetWidth / 2 + 6;
    const maxLeft = cam.W - bubble.offsetWidth / 2 - 6;
    const clampedLeft = Math.max(minLeft, Math.min(maxLeft, unclampedLeft));
    const tailOffset = unclampedLeft - clampedLeft;
    bubble.style.setProperty('--tail', `${tailOffset}px`);
    bubble.style.left = `${clampedLeft}px`;
    bubble.style.top = `${Math.max(bubble.offsetHeight + 12, topScreen.y)}px`;
  }

  function showCeremony(text) {
    if (FAST || reducedMotion.matches) return;
    clearTimeout(ceremonyTimer);
    ceremony.textContent = text;
    ceremony.hidden = false;
    ceremonyTimer = setTimeout(() => { ceremony.hidden = true; }, 1400);
  }

  document.body.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-ui="start"]') || e.target.closest('[data-ga-ui="resume"]')) {
      setRunState('playing');
      return;
    }
    if (e.target.closest('[data-ga-ui="pause"]')) {
      setRunState('paused');
      return;
    }
    if (e.target.closest('[data-ga-ui="reset"]')) {
      firstConfirmed = false;
      flowRestart();
      return;
    }
    if (e.target.closest('[data-ga-locale-switch]')) {
      const next = t.lang === 'zh-CN' ? 'en' : 'zh-CN';
      window.GALoadLocale(next).then((nextT) => {
        t = nextT;
        bubblesEl.replaceChildren();
        layoutDom();
      });
      return;
    }
    if (runState === 'ready' || runState === 'paused') return;
    if (e.target.closest('[data-ga-restart]')) {
      firstConfirmed = false;
      K.api.reset(Number(params.get('seed')) || 1);
      return;
    }
    const actionEl = e.target.closest('[data-ga-action]');
    if (actionEl) {
      const id = actionEl.getAttribute('data-ga-action');
      K.api.step(id);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (runState === 'ready' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setRunState('playing');
    } else if (runState === 'playing' && e.key === 'Escape') {
      e.preventDefault();
      setRunState('paused');
    } else if (runState === 'paused' && e.key === 'Escape') {
      e.preventDefault();
      setRunState('playing');
    } else if ((runState === 'paused' || runState === 'ended') && e.key.toLowerCase() === 'r') {
      e.preventDefault();
      firstConfirmed = false;
      flowRestart();
    }
  });

  K.on((ev, action) => {
    const S = K.S;
    if (ev === 'reset' || ev === 'restore') {
      firstConfirmed = S.day === 1 && S.lastAction === 'scoop-0';
      lastRenderedAction = S.lastAction || '';
      snapFromState(S);
      exchangeStartMs = playNow();
      dialogueExchangeId += 1;
      castState.lin = { state: 'idle', revision: castState.lin.revision + 1, action: 'reset', until: 0 };
      castState.mei = { state: 'idle', revision: castState.mei.revision + 1, action: 'reset', until: 0 };
      castState.chen = { state: 'idle', revision: castState.chen.revision + 1, action: 'reset', until: 0 };
      bubblesEl.replaceChildren();
      layoutDom();
      return;
    }
    if (ev === 'step') {
      const now = playNow();
      const fromX = interpValue(prevValues.linX, prevValues.linTargetX, now, prevValues.linDuration);
      const fromY = interpValue(prevValues.linY, prevValues.linTargetY, now, prevValues.linDuration);
      const nextLin = actorWorldPos('lin', S);
      const dist = Math.hypot(nextLin.x - fromX, nextLin.y - fromY);
      const linDur = Math.max(420, Math.round((dist / (6.0 * nextLin.h)) * 1000));
      prevValues = {
        linX: fromX,
        linY: fromY,
        linTargetX: nextLin.x,
        linTargetY: nextLin.y,
        linDuration: linDur,
        ponds: S.ponds.map((p, i) => interpValue(prevValues.ponds[i] ?? p.P, p.P, now, 420)),
        startedAt: now,
      };
      curStepTime = now;
      if (action?.id === 'scoop-0' && S.day === 1) firstConfirmed = true;
      lastRenderedAction = action?.id || '';
      exchangeStartMs = now;
      if (action?.id === 'talk') dialogueExchangeId += 1;
      triggerCastCue(action, S);
      bubblesEl.replaceChildren();
      layoutDom();
      const evs = S.events || [];
      if (evs.some((x) => x.kind === 'rescue')) showCeremony(t('mei.rescued'));
      else if (evs.some((x) => x.kind === 'festival')) showCeremony(t('ending.won'));
    }
  });

  window.__GA_LIFE__ = () => {
    const S = K.S;
    const now = playNow();
    const actors = ['lin', 'mei', 'chen'].map((id) => {
      const pos = actorWorldPos(id, S);
      const ax = id === 'lin' ? interpValue(prevValues.linX, pos.x, now, prevValues.linDuration) : pos.x;
      const ay = id === 'lin' ? interpValue(prevValues.linY, pos.y, now, prevValues.linDuration) : pos.y;
      const top = toScreen(ax, ay - pos.h * 0.45);
      const pose = castState[id];
      if (now > pose.until && K.api.status() === 'playing' && pose.state !== 'idle') {
        pose.state = 'idle';
      }
      return {
        id,
        role: id === 'lin' ? 'player' : 'npc',
        x: top.x,
        y: top.y,
        height: pos.h * cam.s,
        state: pose.state,
        revision: pose.revision,
        action: pose.action || lastRenderedAction,
      };
    });
    const o = toScreen(300, 560);
    const x = toScreen(1100, 560);
    const y = toScreen(480, 340);
    const z = toScreen(300, 390);
    return {
      actors,
      depth: { mode: 'layered', origin: o, across: x, away: y, raised: z },
    };
  };

  window.addEventListener('ga:run-state', () => {
    if (document.documentElement.dataset.gaState === 'playing') {
      exchangeStartMs = playNow();
    }
  });

  window.__GA_ART_STAGE__ = () => {
    const S = K.S;
    const now = playNow();
    const subjects = ['lin', 'mei', 'chen'].map((id) => {
      const pos = actorWorldPos(id, S);
      const ax = id === 'lin' ? interpValue(prevValues.linX, pos.x, now, prevValues.linDuration) : pos.x;
      const ay = id === 'lin' ? interpValue(prevValues.linY, pos.y, now, prevValues.linDuration) : pos.y;
      const foot = toScreen(ax, ay + pos.h * 0.45);
      const head = toScreen(ax, ay - pos.h * 0.45);
      const h = Math.max(8, foot.y - head.y);
      const w = h * 0.48;
      return {
        id,
        kind: 'actor',
        layer: canvas,
        bounds: { x: foot.x - w / 2, y: head.y, width: w, height: h },
        face: { x: foot.x - w * 0.3, y: head.y + h * 0.08, width: w * 0.6, height: h * 0.24 },
        root: { x: foot.x, y: foot.y },
        height: h,
        contact: { point: { x: foot.x, y: foot.y }, surface: { x: foot.x, y: foot.y } },
      };
    });
    return { scene: K.api.phase(), subjects };
  };

  function frame(now) {
    drawWorld(now);
    layoutBubbles(now);
    requestAnimationFrame(frame);
  }

  addEventListener('resize', () => {
    resize();
    bubblesEl.replaceChildren();
    layoutDom();
  });

  resize();
  const wrappedApi = wrapApi(K.api);
  wrappedApi.reset(Number(params.get('seed')) || 1);
  window.__GA__ = wrappedApi;
  setRunState('ready');
  layoutDom();
  requestAnimationFrame(frame);
})();
