import { useMemo, useState } from "react";
import type { Level, Project, Risk } from "../lib/types";
import { scoreProjects, type Options } from "../lib/scoring";
import { one } from "../lib/format";

type Draft = Record<string, string>;
const REGIONS = ["Americas", "EMEA", "API", "Greater China", "Global"];

const toDraft = (p?: Project): Draft => p ? {
  proj: p.proj, models: p.models ?? "", area: p.area ?? "", shp: p.shp, units: p.units == null ? "" : String(p.units),
  events: String(p.events), dep: p.dep, strat: String(p.strat), risk: p.risk, cal: String(Math.round(p.cal * 100)),
  rep: String(Math.round(p.rep * 100)), conf: p.conf, ete: String(p.ete), eng: String(p.eng), region: p.region,
  capex: String(p.capex), gm: String(p.gm), notes: p.notes ?? "",
} : { proj: "", models: "", area: "", shp: "2027-06-01", units: "", events: "", dep: "Medium", strat: "3", risk: "Medium",
  cal: "", rep: "", conf: "Medium", ete: "", eng: "", region: "Americas", capex: "", gm: "", notes: "" };

function parse(d: Draft): Omit<Project, "id" | "mock"> {
  const n = (k: string) => (d[k] === "" ? NaN : Number(d[k]));
  return {
    proj: d.proj.trim(), models: d.models, area: d.area, shp: d.shp, units: d.units === "" ? null : n("units"),
    events: n("events"), dep: d.dep as Level, strat: n("strat"), risk: d.risk as Risk, cal: n("cal") / 100, rep: n("rep") / 100,
    conf: d.conf as Level, ete: n("ete"), eng: n("eng"), region: d.region, capex: n("capex"), gm: n("gm"), notes: d.notes,
  };
}

interface Props {
  editing?: Project; all: Project[]; opts: Options; areas: string[];
  onSave: (p: Omit<Project, "id" | "mock">) => void; onClose: () => void;
}

export function ProjectForm({ editing, all, opts, areas, onSave, onClose }: Props) {
  const [d, setD] = useState<Draft>(() => toDraft(editing));
  const [err, setErr] = useState("");
  const p = parse(d);

  const problem = (() => {
    if (!p.proj) return "Give the project a name.";
    if (!p.shp) return "Add a planned ship date.";
    const need: [keyof typeof p, string][] = [["events", "service events"], ["cal", "calibration readiness"], ["rep", "repair readiness"], ["ete", "ETE lead time"], ["eng", "engineering weeks"], ["capex", "CapEx"], ["gm", "margin per event"]];
    for (const [k, l] of need) if (Number.isNaN(p[k] as number)) return `Add a value for ${l}.`;
    if (p.cal < 0 || p.cal > 1 || p.rep < 0 || p.rep > 1) return "Readiness must be between 0 and 100%.";
    if (p.events <= 0 || p.capex <= 0 || p.gm <= 0) return "Events, CapEx and margin must be above 0.";
    if (all.some((x) => x.id !== editing?.id && x.proj.trim().toLowerCase() === p.proj.toLowerCase())) return "A project with that name already exists.";
    return "";
  })();

  const preview = useMemo(() => {
    if (problem) return null;
    const list = all.filter((x) => x.id !== editing?.id).concat([{ ...p, id: "__preview", mock: true }]);
    const res = scoreProjects(list, opts);
    return { r: res.rows.find((x) => x.p.id === "__preview")!, n: list.length };
  }, [d, problem]); // eslint-disable-line

  const upd = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setErr(""); setD({ ...d, [k]: e.target.value }); };
  const num = ({ k, label, req, max, unit }: { k: string; label: string; req?: boolean; max?: number; unit?: string }) => (
    <label className="field"><span>{label}{req && <em aria-hidden="true"> *</em>}{unit && <small> {unit}</small>}</span>
      <input type="number" inputMode="decimal" min={0} max={max} value={d[k]} onChange={upd(k)} required={req} /></label>
  );
  const sel = ({ k, label, opts: o }: { k: string; label: string; opts: string[] }) => (
    <label className="field"><span>{label}</span><select value={d[k]} onChange={upd(k)}>{o.map((x) => <option key={x}>{x}</option>)}</select></label>
  );

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (problem) setErr(problem); else onSave(p); }}>
      <div className="modal-head">
        <h2 id="form-title">{editing ? `Edit ${editing.proj}` : "Add a mock project"}</h2>
        <button type="button" className="icon" onClick={onClose} aria-label="Close">✕</button>
      </div>
      <div className={"preview" + (preview?.r.pick ? " hit" : "")} aria-live="polite">
        {preview
          ? <>Preview score <b>{one(preview.r.score)}</b> · rank <b>{preview.r.rank}</b> of {preview.n}{preview.r.pick ? " · makes the top five" : ""} · slack {Math.round(preview.r.slack)} wks</>
          : problem.startsWith("A project") ? problem : "Fill in the starred fields to preview the score and rank."}
      </div>

      <fieldset><legend>Project</legend><div className="fgrid">
        <label className="field"><span>Project name<em aria-hidden="true"> *</em></span><input value={d.proj} onChange={upd("proj")} autoFocus required /></label>
        <label className="field"><span>Models</span><input value={d.models} onChange={upd("models")} /></label>
        <label className="field"><span>Product area</span><input list="areas" value={d.area} onChange={upd("area")} /><datalist id="areas">{areas.map((a) => <option key={a} value={a} />)}</datalist></label>
        {sel({k: "region", label: "Primary region", opts: REGIONS, })}
        <label className="field"><span>Planned ship date<em aria-hidden="true"> *</em></span><input type="date" value={d.shp} onChange={upd("shp")} required /></label>
        {num({k: "units", label: "Year-1 forecast units", unit: "(not scored)", })}
      </div></fieldset>

      <fieldset><legend>Customer and strategy</legend><div className="fgrid">
        {num({k: "events", label: "Year-1 service events", req: true, })}
        {sel({k: "dep", label: "Customer dependency", opts: ["High", "Medium", "Low"], })}
        {sel({k: "strat", label: "Strategic priority (1 to 5)", opts: ["1", "2", "3", "4", "5"], })}
      </div></fieldset>

      <fieldset><legend>Readiness and timing</legend><div className="fgrid">
        {num({k: "cal", label: "Calibration readiness", unit: "%", req: true, max: 100, })}
        {num({k: "rep", label: "Repair readiness", unit: "%", req: true, max: 100, })}
        {sel({k: "risk", label: "Current risk", opts: ["Critical", "High", "Medium", "Low"], })}
        {num({k: "ete", label: "ETE lead time", unit: "weeks", req: true, })}
        {num({k: "eng", label: "Engineering effort", unit: "weeks", req: true, })}
      </div></fieldset>

      <fieldset><legend>Money and data quality</legend><div className="fgrid">
        {num({k: "capex", label: "Estimated CapEx", unit: "$", req: true, })}
        {num({k: "gm", label: "Gross margin per event", unit: "$", req: true, })}
        {sel({k: "conf", label: "Data confidence", opts: ["High", "Medium", "Low"], })}
        <label className="field wide"><span>Notes</span><textarea rows={2} value={d.notes} onChange={upd("notes")} /></label>
      </div></fieldset>

      <p className="err" role="alert">{err}</p>
      <div className="modal-foot"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary">{editing ? "Save changes" : "Add to ranking"}</button></div>
    </form>
  );
}
