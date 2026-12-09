import type { FactorKey, Level, Project, Result, Risk, Scored, Weights } from "./types";

export const FACTORS: { key: FactorKey; name: string; base: number; principle: string }[] = [
  { key: "events", name: "Service events", base: 20, principle: "Customer success" },
  { key: "dep", name: "Customer dependency", base: 10, principle: "Customer success" },
  { key: "strat", name: "Strategic priority", base: 15, principle: "Capital allocation" },
  { key: "gap", name: "Readiness gap", base: 10, principle: "Speed and courage" },
  { key: "urg", name: "Timing urgency", base: 15, principle: "Speed and courage" },
  { key: "risk", name: "Current risk", base: 10, principle: "Speed and courage" },
  { key: "eff", name: "Investment efficiency", base: 10, principle: "Capital allocation" },
  { key: "conf", name: "Data confidence", base: 10, principle: "Capital allocation" },
];

export const BASE_WEIGHTS = Object.fromEntries(FACTORS.map((f) => [f.key, f.base])) as Weights;

export const PRESETS: Record<string, Weights> = {
  "Base case": BASE_WEIGHTS,
  "Strategy-led": { events: 10, dep: 15, strat: 30, gap: 10, urg: 10, risk: 15, eff: 5, conf: 5 },
  "Economics-led": { events: 25, dep: 5, strat: 5, gap: 5, urg: 10, risk: 5, eff: 30, conf: 15 },
  Equal: { events: 10, dep: 10, strat: 10, gap: 10, urg: 10, risk: 10, eff: 10, conf: 10 },
  "No timing": { ...BASE_WEIGHTS, urg: 0 },
};

export const LEVEL: Record<Level, number> = { High: 1, Medium: 0.5, Low: 0 };
export const RISK: Record<Risk, number> = { Critical: 1, High: 2 / 3, Medium: 1 / 3, Low: 0 };

const DAY = 86_400_000;
const toDate = (iso: string) => new Date(iso + "T00:00:00");
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export interface Options {
  decisionDate: string;
  weights: Weights;
  /** Dollars; Infinity for no cap */
  capexCap?: number;
  /** Weeks; Infinity for no cap */
  engCap?: number;
  picks?: number;
}

/**
 * Scores every project. Mirrors the Excel model:
 * - min-max ranges are recalculated across the whole list passed in
 * - score = sum(factor x weight) / sum(weights) x 100
 * - picks walk down the ranking and skip any project that would break a cap
 */
export function scoreProjects(list: Project[], o: Options): Result {
  const T = toDate(o.decisionDate).getTime();
  const base = list.map((p) => {
    const weeksToShip = (toDate(p.shp).getTime() - T) / DAY / 7;
    const timeToReady = Math.max(p.ete, p.eng);
    const y1Margin = p.events * p.gm;
    const ln = Math.log(y1Margin / p.capex);
    return { p, weeksToShip, timeToReady, slack: weeksToShip - timeToReady, y1Margin, lnEff: Number.isFinite(ln) ? ln : 0 };
  });

  const ev = base.map((r) => r.p.events);
  const ef = base.map((r) => r.lnEff);
  const ctx = { evMin: Math.min(...ev), evMax: Math.max(...ev), effMin: Math.min(...ef), effMax: Math.max(...ef) };
  const mm = (v: number, lo: number, hi: number) => (hi > lo ? (v - lo) / (hi - lo) : 0);

  const W = o.weights;
  const weightTotal = Object.values(W).reduce((a, b) => a + b, 0) || 1;

  const rows: Scored[] = base.map((r) => {
    const p = r.p;
    const f: Record<FactorKey, number> = {
      events: mm(p.events, ctx.evMin, ctx.evMax),
      dep: LEVEL[p.dep] ?? 0,
      strat: (p.strat - 1) / 4,
      gap: 1 - (p.cal + p.rep) / 2,
      urg: clamp01(1 - r.slack / 20),
      risk: RISK[p.risk] ?? 0,
      eff: mm(r.lnEff, ctx.effMin, ctx.effMax),
      conf: LEVEL[p.conf] ?? 0,
    };
    const pts = Object.fromEntries(
      FACTORS.map(({ key }) => [key, (f[key] * W[key]) / weightTotal * 100]),
    ) as Record<FactorKey, number>;
    const score = Object.values(pts).reduce((a, b) => a + b, 0);
    return { ...r, f, pts, score, rank: 0, pick: false, overCap: false };
  });

  rows.sort((a, b) => b.score - a.score);

  const capC = o.capexCap ?? Infinity;
  const capE = o.engCap ?? Infinity;
  const want = o.picks ?? 5;
  let c = 0, e = 0, n = 0;
  rows.forEach((r, i) => {
    r.rank = i + 1;
    if (n >= want) return;
    if (c + r.p.capex <= capC && e + r.p.eng <= capE) {
      r.pick = true; c += r.p.capex; e += r.p.eng; n++;
    } else r.overCap = true;
  });

  return { rows, ctx, weightTotal };
}
