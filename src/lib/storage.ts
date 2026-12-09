import { ORIGINAL_PROJECTS, DEFAULT_DECISION_DATE } from "../data/projects";
import { BASE_WEIGHTS } from "./scoring";
import type { Project, Weights } from "./types";

export interface AppState {
  projects: Project[];
  weights: Weights;
  capC: string; // $K, "" = no cap
  capE: string; // weeks, "" = no cap
  date: string;
}

const KEY = "npi-prioritizer-v1";

export const initialState = (): AppState => ({
  projects: ORIGINAL_PROJECTS.map((p) => ({ ...p })),
  weights: { ...BASE_WEIGHTS },
  capC: "",
  capE: "",
  date: DEFAULT_DECISION_DATE,
});

export function load(): AppState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && Array.isArray(s.projects)) return { ...initialState(), ...s, weights: { ...BASE_WEIGHTS, ...s.weights } };
  } catch { /* storage unavailable */ }
  return initialState();
}

export function persist(s: AppState): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
