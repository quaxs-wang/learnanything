// Informed policy for Half-Full Ponds:
// 1. Decode carrying capacity K from whichever of the three logistic forms the pond plaque displays.
// 2. Rescue any overcrowded pond (P > K) by scooping it back below K.
// 3. Otherwise scoop ponds at or above K/2 (preferring highest P/K, so P stays near K/2).
// 4. Stock tiny ponds (P < K/2) only if adding 25 fry stays at or below K.
// 5. Never waste chores while an open pond is overcrowded or decelerating above 0.72*K.
function carryingCapacity(pond) {
  if (pond.form === 'expanded') {
    return pond.coeffB > 0 ? pond.coeffA / pond.coeffB : 100;
  }
  return pond.coeffB;
}

export function act({ observation, legal }) {
  const legalIds = new Set(legal.map((a) => a.id));
  const open = observation.ponds
    .map((p, index) => ({ ...p, index, K: carryingCapacity(p) }))
    .filter((p) => p.open && !p.acted);

  if (observation.ap > 0 && open.length) {
    // Priority 1: Rescue overcrowded ponds (P > K).
    const over = open
      .filter((p) => p.P > p.K && legalIds.has(`scoop-${p.index}`))
      .sort((a, b) => (b.P - b.K) - (a.P - a.K));
    if (over.length) return `scoop-${over[0].index}`;

    // Priority 2: Scoop upper-half ponds (P >= K/2, or P >= K/2 + 8 when not final day so ponds hover near K/2).
    const lastDay = observation.day === observation.days;
    const minP = (p) => (lastDay ? p.K / 2 : p.K / 2 + 8);
    const upper = open
      .filter((p) => p.P >= minP(p) && legalIds.has(`scoop-${p.index}`))
      .sort((a, b) => (b.P / b.K) - (a.P / a.K));
    if (upper.length) return `scoop-${upper[0].index}`;

    // Priority 3: Stock slow accelerating ponds (P < K/2) safely without exceeding K.
    if (observation.fry > 0) {
      const under = open
        .filter((p) => p.P < p.K / 2 && p.P + 25 <= p.K && legalIds.has(`stock-${p.index}`))
        .sort((a, b) => (a.P / a.K) - (b.P / b.K));
      if (under.length) return `stock-${under[0].index}`;
    }

    // Priority 4: On final day, also harvest any pond >= K/2.
    if (lastDay) {
      const anyHalf = open
        .filter((p) => p.P >= p.K / 2 && legalIds.has(`scoop-${p.index}`))
        .sort((a, b) => (b.P / b.K) - (a.P / a.K));
      if (anyHalf.length) return `scoop-${anyHalf[0].index}`;
    }
  }

  return 'end-day';
}
