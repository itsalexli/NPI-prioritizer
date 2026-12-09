const ROWS = [
  { n: "Service events", w: 20, d: "Customer jobs hit by the gap", f: "(events − min) ÷ (max − min)" },
  { n: "Strategic priority", w: 15, d: "Leadership's 1 to 5 rating", f: "(rating − 1) ÷ 4" },
  { n: "Timing urgency", w: 15, d: "Slack = weeks to ship − max(ETE, engineering)", f: "1 − slack ÷ 20, capped 0 to 1" },
  { n: "Customer dependency", w: 10, d: "A key customer relies on the launch", f: "High 1, Medium 0.5, Low 0" },
  { n: "Readiness gap", w: 10, d: "How far support is from ready", f: "1 − average(cal %, repair %)" },
  { n: "Current risk", w: 10, d: "Risk if nothing changes", f: "Critical 1, High 0.67, Medium 0.33, Low 0" },
  { n: "Investment efficiency", w: 10, d: "Year-1 margin per CapEx dollar", f: "ln(events × margin ÷ CapEx), then min-max" },
  { n: "Data confidence", w: 10, d: "How much to trust the inputs", f: "High 1, Medium 0.5, Low 0" },
];

export function Method() {
  return (
    <section className="wrap method" id="method">
      <div className="section-head">
        <h2>Method</h2>
        <p>Each factor becomes a 0 to 1 value. Score = sum of (value × weight) ÷ sum of weights × 100. Base weights shown.</p>
      </div>
      <table className="method-table">
        <thead><tr><th>Factor</th><th className="n">Weight</th><th>Measures</th><th>0 to 1 value</th></tr></thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.n}>
              <td data-l="Factor"><b>{r.n}</b></td>
              <td data-l="Weight" className="n">{r.w}</td>
              <td data-l="Measures">{r.d}</td>
              <td data-l="Value"><code>{r.f}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fine">Min and max are recalculated across every project on the list, mock ones included, the same way the Excel model works, so an extreme project shifts the scale for everyone. Not scored: region, Year-1 unit forecast and product area.</p>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="wrap site-footer">
      <span>Interview case tool by Alex Li, NPI Service Readiness case.</span>
      <span>Data: the 18-project case dataset. Projects tagged Mock are hypothetical. Not an official company website.</span>
    </footer>
  );
}
