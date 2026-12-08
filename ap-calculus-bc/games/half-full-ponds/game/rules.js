// Half-Full Ponds: pure deterministic rules. No DOM, no Math.random, no Date.
// Each pond evolves via the exact analytical solution of dP/dt = r*P*(1 - P/K) over dt = 1 day.
(() => {
  const SCOOP_COST = 20;
  const PRIME_YIELD = 25;
  const SMALL_YIELD = 5;
  const STOCK_AMT = 25;
  const OVERSTOCK_CLARITY = 25;
  const OVERCROWD_DAY_LOSS = 14;
  const CLEAN_DAY_HEAL = 4;

  const FORMS = ['factored', 'normalized', 'expanded'];
  const POND_IDS = ['pond-0', 'pond-1', 'pond-2'];
  const POND_COORDS = [
    { x: 410, y: 388, pierX: 222, pierY: 420, chuteX: 598, chuteY: 365 },
    { x: 800, y: 562, pierX: 604, pierY: 598, chuteX: 996, chuteY: 538 },
    { x: 1180, y: 388, pierX: 995, pierY: 420, chuteX: 1365, chuteY: 365 },
  ];

  const round2 = (x) => Math.round(x * 100) / 100;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  // Exact analytical solution of dP/dt = r * P * (1 - P / K) over dt = 1.
  function evolveLogistic(P, r, K) {
    if (P <= 0) return 0;
    const denom = 1 + ((K - P) / P) * Math.exp(-r);
    return Math.max(1, round2(K / denom));
  }

  function rateAt(P, r, K) {
    return round2(r * P * (1 - P / K));
  }

  function scoopGain(p) {
    return p.P >= p.K / 2 ? PRIME_YIELD : SMALL_YIELD;
  }

  function coeffPair(p) {
    const k = Math.round((p.r / p.K) * 10000) / 10000;
    if (p.form === 'factored') return { a: k, b: p.K };
    if (p.form === 'normalized') return { a: p.r, b: p.K };
    return { a: p.r, b: k };
  }

  function shuffleForms(t) {
    const arr = [...FORMS];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = t.int(0, i);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function makePond(index, open, K, r, P, form) {
    const coords = POND_COORDS[index];
    return {
      index,
      id: POND_IDS[index],
      open,
      K,
      r,
      P,
      form,
      acted: false,
      x: coords.x,
      y: coords.y,
      pierX: coords.pierX,
      pierY: coords.pierY,
      chuteX: coords.chuteX,
      chuteY: coords.chuteY,
      lastDelta: 0,
    };
  }

  function status(S) {
    if (S.clarity <= 0) return 'lost';
    if (S.day > S.days) return S.basket >= S.target ? 'won' : 'lost';
    return 'playing';
  }

  function phase(S) {
    if (S.day <= 2) return 'spring';
    if (S.day <= 5) return 'summer';
    return 'harvest';
  }

  function pickDifficultySpec(difficulty, rand) {
    const tier = clamp(difficulty || 2, 1, 3);
    if (tier === 1) {
      return { days: 7, target: 165 + Math.floor(rand() * 15), startFry: 1, day3Fry: 1, day5Fry: 0 };
    }
    if (tier === 2) {
      return { days: 8, target: 390 + Math.floor(rand() * 15), startFry: 3, day3Fry: 2, day5Fry: 1 };
    }
    return { days: 9, target: 445 + Math.floor(rand() * 15), startFry: 3, day3Fry: 1, day5Fry: 1 };
  }

  function applySpec(S, spec) {
    S.days = spec.days;
    S.target = spec.target;
    S.fry = spec.startFry;
    S.futureFry = [spec.day3Fry, spec.day5Fry];
  }

  window.GAME_RULES = {
    init(seed, t) {
      const forms = shuffleForms(t);
      const k0 = t.pick([100, 110, 120]);
      const r0 = round2(0.42 + t.rand() * 0.08);
      const p0 = Math.max(Math.round(0.80 * k0), k0 - 20) + t.int(0, 4);

      const k1 = t.pick([110, 120, 130]);
      const r1 = round2(0.42 + t.rand() * 0.08);
      const p1 = Math.max(36, Math.round(0.32 * k1) + t.int(0, 4));

      const k2 = t.pick([100, 110, 120]);
      const r2 = round2(0.42 + t.rand() * 0.08);
      const p2 = Math.round(1.22 * k2) + t.int(0, 5);

      const spec = pickDifficultySpec(2, t.rand);
      const ponds = [
        makePond(0, true, k0, r0, p0, forms[0]),
        makePond(1, false, k1, r1, p1, forms[1]),
        makePond(2, false, k2, r2, p2, forms[2]),
      ];

      return {
        day: 1,
        days: spec.days,
        target: spec.target,
        basket: 0,
        clarity: 100,
        ap: 1,
        maxAp: 1,
        fry: spec.startFry,
        futureFry: [spec.day3Fry, spec.day5Fry],
        talkedToday: false,
        ponds,
        lin: { id: 'lin', x: 185, y: 505, line: 'lin.start', action: 'start' },
        mei: { id: 'mei', x: 1290, y: 575, line: 'mei.start' },
        chen: { id: 'chen', x: 1475, y: 575, line: 'chen.start' },
        events: [],
        lastAction: null,
        cause: '',
      };
    },

    actions(S) {
      const out = [];
      for (const p of S.ponds) {
        if (!p.open || p.acted || S.ap <= 0) continue;
        if (p.P >= SCOOP_COST + 4) {
          out.push({ id: `scoop-${p.index}`, type: 'scoop', at: `pier-${p.index}`, pond: p.index });
        }
        if (S.fry > 0) {
          out.push({ id: `stock-${p.index}`, type: 'stock', at: `chute-${p.index}`, pond: p.index });
        }
      }
      if (!S.talkedToday) {
        out.push({ id: 'talk', type: 'talk', at: 'mei' });
      }
      out.push({ id: 'end-day', idle: true });
      return out;
    },

    apply(S, action) {
      S.events = [];
      S.lastAction = action.id;

      if (action.type === 'talk') {
        S.talkedToday = true;
        const overcrowded = S.ponds.find((p) => p.open && p.P > p.K);
        const low = S.ponds.find((p) => p.open && p.P < p.K / 2);
        S.mei.line = overcrowded ? 'mei.over' : low ? 'mei.low' : 'mei.inspect';
        S.chen.line = overcrowded ? 'chen.over' : 'chen.reply';
        S.lin.line = 'lin.ack';
        S.lin.x = 1220;
        S.lin.y = 575;
        S.events.push({ kind: 'talk' });
        return;
      }

      if (action.type === 'scoop') {
        const p = S.ponds[action.pond];
        const wasOver = p.P > p.K;
        const aboveHalf = p.P >= p.K / 2;
        const gain = scoopGain(p);
        p.P = round2(Math.max(1, p.P - SCOOP_COST));
        p.acted = true;
        S.ap -= 1;
        S.basket += gain;
        S.lin.x = p.pierX;
        S.lin.y = p.pierY;
        if (wasOver && p.P <= p.K) {
          S.mei.line = 'mei.rescued';
          S.chen.line = 'chen.prime';
          S.lin.line = 'lin.rescued';
          S.events.push({ kind: 'rescue', pond: p.index });
        } else if (aboveHalf) {
          S.mei.line = 'mei.peak';
          S.chen.line = 'chen.prime';
          S.lin.line = 'lin.scoopGood';
          S.events.push({ kind: 'scoop', pond: p.index, good: true });
        } else {
          S.mei.line = 'mei.underHalf';
          S.chen.line = 'chen.small';
          S.lin.line = 'lin.scoopLow';
          S.events.push({ kind: 'scoop', pond: p.index, good: false });
        }
        return;
      }

      if (action.type === 'stock') {
        const p = S.ponds[action.pond];
        p.P = round2(p.P + STOCK_AMT);
        p.acted = true;
        S.ap -= 1;
        S.fry -= 1;
        S.lin.x = p.chuteX;
        S.lin.y = p.chuteY;
        if (p.P > p.K) {
          S.clarity = Math.max(0, S.clarity - OVERSTOCK_CLARITY);
          S.mei.line = 'mei.overflow';
          S.chen.line = 'chen.over';
          S.lin.line = 'lin.overflow';
          S.events.push({ kind: 'overflow', pond: p.index });
          if (S.clarity <= 0) S.cause = 'clarity';
        } else {
          S.mei.line = 'mei.stocked';
          S.chen.line = 'chen.reply';
          S.lin.line = 'lin.stockGood';
          S.events.push({ kind: 'stock', pond: p.index });
        }
        return;
      }

      let overCount = 0;
      for (const p of S.ponds) {
        if (!p.open) {
          p.lastDelta = 0;
          continue;
        }
        const before = p.P;
        const after = evolveLogistic(before, p.r, p.K);
        p.P = after;
        p.lastDelta = round2(after - before);
        p.acted = false;
        if (after > p.K) overCount += 1;
      }

      if (overCount > 0) {
        S.clarity = Math.max(0, S.clarity - overCount * OVERCROWD_DAY_LOSS);
        if (S.clarity <= 0) S.cause = 'clarity';
      } else {
        S.clarity = Math.min(100, S.clarity + CLEAN_DAY_HEAL);
      }

      S.day += 1;
      S.talkedToday = false;

      if (S.day === 2) {
        S.ponds[1].open = true;
        S.events.push({ kind: 'unlock', pond: 1 });
      }
      if (S.day === 3) {
        S.ponds[2].open = true;
        S.fry += S.futureFry[0];
        S.events.push({ kind: 'unlock', pond: 2 });
      }
      if (S.day === 5) {
        S.fry += S.futureFry[1];
        S.events.push({ kind: 'delivery' });
      }

      const openCount = S.ponds.filter((p) => p.open).length;
      S.maxAp = openCount;
      S.ap = S.maxAp;
      S.lin.x = 185;
      S.lin.y = 505;

      if (S.clarity <= 0) {
        S.cause = 'clarity';
        S.mei.line = 'mei.lostClarity';
        S.chen.line = 'chen.over';
        S.lin.line = 'lin.lost';
      } else if (S.day > S.days) {
        if (S.basket >= S.target) {
          S.mei.line = 'mei.won';
          S.chen.line = 'chen.won';
          S.lin.line = 'lin.won';
          S.events.push({ kind: 'festival' });
        } else {
          S.cause = 'basket';
          S.mei.line = 'mei.lostQuota';
          S.chen.line = 'chen.lost';
          S.lin.line = 'lin.lost';
        }
      } else {
        S.mei.line = overCount > 0 ? 'mei.over' : 'mei.newDay';
        S.chen.line = overCount > 0 ? 'chen.over' : 'chen.reply';
        S.lin.line = 'lin.newDay';
      }
    },

    status,

    progress(S) {
      if (S.clarity <= 0) return 0;
      const quotaShare = clamp(S.basket / Math.max(1, S.target), 0, 1);
      const healthyRate = S.ponds
        .filter((p) => p.open)
        .reduce((sum, p) => sum + Math.max(0, 1 - Math.abs(p.P - p.K / 2) / (p.K / 2)), 0) / 3;
      const clarityFactor = S.clarity / 100;
      return round2(clamp(quotaShare * 0.72 + healthyRate * 0.16 + clarityFactor * 0.12, 0, 1));
    },

    tags(S, action) {
      if (action.type === 'scoop') {
        const p = S.ponds[action.pond];
        if (p.P < p.K / 2) return ['K1:violate'];
        const out = ['K1:follow'];
        if (p.P > p.K || p.P >= 0.72 * p.K) out.push('K3:follow');
        return out;
      }
      if (action.type === 'stock') {
        const p = S.ponds[action.pond];
        if (p.P + STOCK_AMT > p.K) return ['K2:violate'];
        if (p.P < p.K / 2) return ['K2:follow'];
        return [];
      }
      if (action.idle) {
        const neglected = S.ap > 0 && S.ponds.some((p) => p.open && !p.acted && (p.P > p.K || p.P >= 0.72 * p.K));
        if (neglected) return ['K3:violate'];
        return [];
      }
      return [];
    },

    phase,

    env: {
      observe(S) {
        return {
          day: S.day,
          days: S.days,
          phase: phase(S),
          basket: S.basket,
          target: S.target,
          clarity: S.clarity,
          ap: S.ap,
          maxAp: S.maxAp,
          fry: S.fry,
          ponds: S.ponds.map((p) => {
            if (!p.open) return { open: false, P: 0, form: p.form, coeffA: 0, coeffB: 0, acted: false };
            const { a, b } = coeffPair(p);
            return { open: true, P: p.P, form: p.form, coeffA: a, coeffB: b, acted: p.acted };
          }),
        };
      },

      task({ difficulty }, random) {
        return pickDifficultySpec(difficulty, random);
      },

      setup(S, { spec }) {
        applySpec(S, spec);
      },

      verify(S) {
        const outcome = status(S);
        return {
          success: outcome === 'won',
          outcome,
          score: S.basket,
          metrics: {
            basket: S.basket,
            clarity: S.clarity,
            daysLeft: Math.max(0, S.days - S.day + 1),
          },
        };
      },

      counterfactual(S) {
        const variants = [
          { ...S, seed: (S.seed ^ 1) >>> 0 },
          { ...S, _rng: (S._rng ^ 1) >>> 0 },
        ];
        if (S.day < 5) {
          variants.push({
            ...S,
            futureFry: [S.futureFry[0] === 2 ? 1 : 2, S.futureFry[1] === 1 ? 2 : 1],
          });
        }
        return variants;
      },
    },

    helpers: {
      SCOOP_COST,
      PRIME_YIELD,
      SMALL_YIELD,
      STOCK_AMT,
      scoopGain,
      rateAt,
      coeffPair,
      evolveLogistic,
    },
  };
})();
