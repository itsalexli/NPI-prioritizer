import { describe, expect, it } from "vitest";
import { ORIGINAL_PROJECTS, DEFAULT_DECISION_DATE } from "../data/projects";
import { BASE_WEIGHTS, scoreProjects } from "./scoring";

const run = (extra = {}) =>
  scoreProjects(ORIGINAL_PROJECTS, { decisionDate: DEFAULT_DECISION_DATE, weights: BASE_WEIGHTS, ...extra });

describe("scoring matches the Excel model", () => {
  it("ranks the base-case top five with the same scores", () => {
    const top = run().rows.slice(0, 6).map((r) => [r.p.proj, Math.round(r.score * 10) / 10]);
    expect(top).toEqual([
      ["Torpedo", 81.7], ["FieldFox Fluyt", 77.3], ["Falcon", 70.2],
      ["Meerkat MKAX", 67.3], ["CHI", 66.5], ["Patriot2 67GHz", 64.6],
    ]);
  });

  it("covers 402 of 895 events for $750K and 100 engineering weeks", () => {
    const picks = run().rows.filter((r) => r.pick);
    expect(picks.reduce((a, r) => a + r.p.events, 0)).toBe(402);
    expect(picks.reduce((a, r) => a + r.p.capex, 0)).toBe(750_000);
    expect(picks.reduce((a, r) => a + r.p.eng, 0)).toBe(100);
  });

  it("a $600K CapEx cap drops CHI and brings in Ramin", () => {
    const names = run({ capexCap: 600_000 }).rows.filter((r) => r.pick).map((r) => r.p.proj);
    expect(names).not.toContain("CHI");
    expect(names.some((n) => n.includes("Ramin"))).toBe(true);
  });
});
