import type { FactorKey, Result } from "../lib/types";
import { FACTORS, LEVEL, RISK } from "../lib/scoring";
import { money, one } from "../lib/format";
import type { Weights } from "../lib/types";

interface Props { res: Result; id: string; weights: Weights; onEdit: () => void; onClose: () => void }

export function Breakdown({ res, id, weights, onEdit, onClose }: Props) {
  const r = res.rows.find((x) => x.p.id === id);
  if (!r) return null;
  const p = r.p, c = res.ctx, pc = (v: number) => Math.round(v * 100) + "%";
  const sl = Math.round(r.slack);
  const rows: [FactorKey, string, string][] = [
    ["events", `${p.events} events`, `(${p.events} − ${c.evMin}) ÷ (${c.evMax} − ${c.evMin})`],
    ["dep", p.dep, `${p.dep} = ${LEVEL[p.dep]}`],
    ["strat", `${p.strat} of 5`, `(${p.strat} − 1) ÷ 4`],
    ["gap", `Cal ${pc(p.cal)}, repair ${pc(p.rep)}`, `1 − average ${pc((p.cal + p.rep) / 2)}`],
    ["urg", `Ships in ${Math.round(r.weeksToShip)} wks, needs ${r.timeToReady}`, `Slack ${sl}: 1 − (${sl} ÷ 20), capped 0 to 1`],
    ["risk", p.risk, `${p.risk} = ${RISK[p.risk].toFixed(2)}`],
    ["eff", `${money(r.y1Margin)} margin, ${money(p.capex)} CapEx`, `ln(${Math.round(r.y1Margin / 1000)} ÷ ${Math.round(p.capex / 1000)}) = ${r.lnEff.toFixed(2)}, scaled ${c.effMin.toFixed(2)} to ${c.effMax.toFixed(2)}`],
    ["conf", p.conf, `${p.conf} = ${LEVEL[p.conf]}`],
  ];
  return (
    <>
      <div className="modal-head">
        <div>
          <h2 id="bd-title">{p.proj}{p.mock && <span className="tag mock">Mock</span>}</h2>
          <p className="sub">{[`Rank ${r.rank} of ${res.rows.length}`, p.area, p.region, `ships ${p.shp}`].filter(Boolean).join(" · ")}</p>
        </div>
        <button className="icon" onClick={onClose} aria-label="Close">✕</button>
      </div>
      <table className="bd-table">
        <thead><tr><th>Factor</th><th>From the data</th><th>Calculation (0 to 1)</th><th className="n">× Weight = Points</th></tr></thead>
        <tbody>
          {rows.map(([k, a, b]) => (
            <tr key={k}>
              <td data-l="Factor"><b>{FACTORS.find((f) => f.key === k)!.name}</b></td>
              <td data-l="From the data">{a}</td>
              <td data-l="Calculation">{b}</td>
              <td data-l="Points" className="n">{r.f[k].toFixed(2)} × {weights[k]} = <b className="pts">{one(r.pts[k])}</b></td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td colSpan={3}>{p.proj}'s score {res.weightTotal === 100 ? "(weights total 100)" : `(weights total ${res.weightTotal}, scaled to 100)`}</td><td className="n">{one(r.score)}</td></tr></tfoot>
      </table>
      {p.notes && <p className="sub notes">Notes: {p.notes}</p>}
      <div className="modal-foot"><button className="btn secondary" onClick={onEdit}>Edit inputs</button><button className="btn primary" onClick={onClose}>Done</button></div>
    </>
  );
}
