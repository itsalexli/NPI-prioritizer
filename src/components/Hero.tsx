import type { Result } from "../lib/types";
import { money, one, pct } from "../lib/format";
import { Instrument } from "./Instrument";

interface Props { res: Result; capsOn: boolean; onAdd: () => void; onOpen: (id: string) => void }

export function Hero({ res, capsOn, onAdd, onOpen }: Props) {
  const picks = res.rows.filter((r) => r.pick);
  const sum = (rs: typeof picks, k: "events" | "capex" | "eng") => rs.reduce((a, r) => a + r.p[k], 0);
  const tE = sum(res.rows, "events"), tC = sum(res.rows, "capex"), tW = sum(res.rows, "eng");
  const pE = sum(picks, "events"), pC = sum(picks, "capex"), pW = sum(picks, "eng");
  return (
    <>
      <section className="intro" id="top">
        <div className="wrap intro-grid">
          <div>
            <p className="eyebrow">NPI Service Readiness case, Alex Li</p>
            <h1>Which five launches get service-readiness funding</h1>
            <p className="lede">
              {res.rows.length} new product introductions compete for calibration and repair support. Each one is scored on eight
              weighted factors; the top five are funded. Change a weight or a budget cap and the picks recompute. Click any project for
              its full calculation.
            </p>
            <div className="intro-actions">
              <button className="btn secondary" onClick={onAdd}>Add a mock project</button>
              <a className="link" href="#method">How the score works</a>
            </div>
          </div>
          <Instrument />
        </div>
      </section>

      <section className="wrap picks-section" id="top5">
        <div className="section-head">
          <h2>Recommended five</h2>
          <p>{capsOn ? "Budget caps on: picks go down the ranking and skip projects that would break a cap." : "Ranked by score, no budget caps."}</p>
        </div>
        {picks.length === 0 ? <p className="empty">No project fits the caps. Raise a cap to see picks.</p> : (
          <ol className="picks">
            {picks.map((r, i) => (
              <li key={r.p.id}>
                <button className="pick" onClick={() => onOpen(r.p.id)}>
                  <span className="pick-rank">{i + 1}{r.rank !== i + 1 && <small> (rank {r.rank})</small>}</span>
                  <span className="pick-name">{r.p.proj}{r.p.mock && <span className="tag mock">Mock</span>}</span>
                  <span className="pick-area">{r.p.area || "No product area"}</span>
                  <span className="pick-score">{one(r.score)}</span>
                  <span className="meter"><i style={{ width: `${Math.max(0, r.score)}%` }} /></span>
                  <span className="pick-meta">{r.p.events} events, {money(r.p.capex)}, {r.p.eng} wks</span>
                </button>
              </li>
            ))}
          </ol>
        )}
        <dl className="summary">
          <div><dt>Service events covered</dt><dd>{pct(pE, tE)} <small>{pE} of {tE}</small></dd></div>
          <div><dt>CapEx</dt><dd>{money(pC)} <small>{pct(pC, tC)} of {money(tC)}</small></dd></div>
          <div><dt>Engineering</dt><dd>{pW} wks <small>{pct(pW, tW)} of {tW}</small></dd></div>
          <div><dt>Cutoff score</dt><dd>{picks.length ? one(picks[picks.length - 1].score) : "n/a"}</dd></div>
        </dl>
      </section>
    </>
  );
}
