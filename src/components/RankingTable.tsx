import { useState } from "react";
import type { Result } from "../lib/types";
import { money, one } from "../lib/format";

interface Props { res: Result; query: string; onOpen: (id: string) => void; onEdit: (id: string) => void; onDelete: (id: string) => void }

export function RankingTable({ res, query, onOpen, onEdit, onDelete }: Props) {
  const [armed, setArmed] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const rows = res.rows.filter((r) => !q || [r.p.proj, r.p.area, r.p.region, r.p.models].join(" ").toLowerCase().includes(q));
  const mocks = res.rows.filter((r) => r.p.mock).length;
  return (
    <section id="ranking" className="ranking">
      <div className="section-head">
        <h2>Full ranking</h2>
        <p>{res.rows.length} projects{mocks ? ` · ${mocks} mock` : ""}{q && ` · ${rows.length} match "${query}"`}</p>
      </div>
      <table className="rank-table">
        <thead><tr><th>#</th><th>Project</th><th>Score</th><th className="n">Events</th><th className="n">CapEx</th><th className="n">Eng wks</th><th className="n">Slack</th><th><span className="sr">Actions</span></th></tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={8} className="empty">No projects match that search.</td></tr>}
          {rows.map((r) => (
            <tr key={r.p.id} className={r.pick ? "is-pick" : ""}>
              <td data-l="#" className="rk">{r.rank}</td>
              <td data-l="Project">
                <button className="pname" onClick={() => onOpen(r.p.id)}>{r.p.proj}</button>
                {r.pick && <span className="tag top">Top 5</span>}
                {r.overCap && <span className="tag cap">Over cap</span>}
                {r.p.mock && <span className="tag mock">Mock</span>}
                <span className="sub">{[r.p.area, r.p.region].filter(Boolean).join(" · ")}</span>
              </td>
              <td data-l="Score"><div className="bar"><span><i style={{ width: `${Math.max(0, r.score)}%` }} /></span><b>{one(r.score)}</b></div></td>
              <td data-l="Events" className="n">{r.p.events}</td>
              <td data-l="CapEx" className="n">{money(r.p.capex)}</td>
              <td data-l="Eng wks" className="n">{r.p.eng}</td>
              <td data-l="Slack" className="n">{Math.round(r.slack)}</td>
              <td className="acts">
                <button className="icon" onClick={() => onEdit(r.p.id)} aria-label={`Edit ${r.p.proj}`} title="Edit">
                  <svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                </button>
                <button className={"icon" + (armed === r.p.id ? " danger" : "")} aria-label={`Delete ${r.p.proj}`} title="Delete"
                  onClick={() => {
                    if (armed === r.p.id) { setArmed(null); onDelete(r.p.id); }
                    else { setArmed(r.p.id); setTimeout(() => setArmed((a) => (a === r.p.id ? null : a)), 3000); }
                  }}>
                  {armed === r.p.id ? "Delete?" : <svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
