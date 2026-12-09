import { FACTORS, PRESETS, BASE_WEIGHTS } from "../lib/scoring";
import type { AppState } from "../lib/storage";
import type { FactorKey } from "../lib/types";
import { useState } from "react";

interface Props { s: AppState; set: (patch: Partial<AppState>) => void; onResetAll: () => void; saved: boolean }

export function Controls({ s, set, onResetAll, saved }: Props) {
  const [arm, setArm] = useState(false);
  const total = Object.values(s.weights).reduce((a, b) => a + b, 0);
  const setW = (k: FactorKey, v: number) => set({ weights: { ...s.weights, [k]: v } });
  return (
    <aside id="controls" className="controls">
      <div className="panel">
        <h3>Factor weights</h3>
        <p className="hint">Scores are scaled, so weights don't need to total 100.</p>
        <div className="chips">
          {Object.entries(PRESETS).map(([name, w]) => {
            const on = FACTORS.every((f) => w[f.key] === s.weights[f.key]);
            return <button key={name} className={"chip" + (on ? " on" : "")} aria-pressed={on} onClick={() => set({ weights: { ...w } })}>{name}</button>;
          })}
        </div>
        {FACTORS.map((f) => (
          <div className="wrow" key={f.key}>
            <label htmlFor={"w-" + f.key}>{f.name}<small>{f.principle}</small></label>
            <output>{s.weights[f.key]}</output>
            <input id={"w-" + f.key} type="range" min={0} max={40} value={s.weights[f.key]} onChange={(e) => setW(f.key, +e.target.value)} />
          </div>
        ))}
        <div className="wtotal">
          <span>Weights total {total}{total !== 100 && " (scaled to 100)"}</span>
          <button className="link" onClick={() => set({ weights: { ...BASE_WEIGHTS } })}>Reset to base</button>
        </div>
      </div>

      <div className="panel">
        <h3>Budget caps</h3>
        <p className="hint">Leave blank for no cap.</p>
        <label className="field"><span>CapEx cap ($K)</span>
          <input type="number" min={0} step={10} placeholder="No cap" value={s.capC} onChange={(e) => set({ capC: e.target.value })} /></label>
        <label className="field"><span>Engineering weeks cap</span>
          <input type="number" min={0} placeholder="No cap" value={s.capE} onChange={(e) => set({ capE: e.target.value })} /></label>
        <label className="field"><span>Decision date</span>
          <input type="date" value={s.date} onChange={(e) => e.target.value && set({ date: e.target.value })} /></label>
      </div>

      <div className="panel">
        <h3>Data</h3>
        <p className="hint">{saved ? "Changes are saved in this browser." : "Saving isn't available in this browser."}</p>
        <button className="btn secondary full" onClick={() => {
          if (!arm) { setArm(true); setTimeout(() => setArm(false), 4000); return; }
          setArm(false); onResetAll();
        }}>{arm ? "Click again to confirm" : "Reset to the original 18"}</button>
      </div>
    </aside>
  );
}
