export type Level = "High" | "Medium" | "Low";
export type Risk = "Critical" | "High" | "Medium" | "Low";

export interface Project {
  id: string;
  proj: string;
  models: string;
  area: string;
  /** Planned ship date, YYYY-MM-DD */
  shp: string;
  units: number | null;
  events: number;
  dep: Level;
  strat: number;
  /** Calibration readiness as a fraction, 0 to 1 */
  cal: number;
  /** Repair readiness as a fraction, 0 to 1 */
  rep: number;
  ete: number;
  eng: number;
  capex: number;
  /** Gross margin per service event, dollars */
  gm: number;
  region: string;
  risk: Risk;
  conf: Level;
  notes: string;
  mock: boolean;
}

export type FactorKey = "events" | "dep" | "strat" | "gap" | "urg" | "risk" | "eff" | "conf";
export type Weights = Record<FactorKey, number>;

export interface Scored {
  p: Project;
  weeksToShip: number;
  timeToReady: number;
  slack: number;
  y1Margin: number;
  lnEff: number;
  f: Record<FactorKey, number>;
  pts: Record<FactorKey, number>;
  score: number;
  rank: number;
  pick: boolean;
  overCap: boolean;
}

export interface Result {
  rows: Scored[];
  ctx: { evMin: number; evMax: number; effMin: number; effMax: number };
  weightTotal: number;
}
