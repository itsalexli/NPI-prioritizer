interface Props { query: string; onQuery: (q: string) => void; date: string }

export function Header({ query, onQuery, date }: Props) {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="logo" href="#top" aria-label="NPI Readiness Prioritizer home">
          <span className="logo-text">NPI Readiness Prioritizer</span>
        </a>
        <nav className="header-nav" aria-label="Sections">
          <a href="#top5">Picks</a><a href="#ranking">Ranking</a><a href="#method">Method</a>
        </nav>
        <label className="search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input type="search" placeholder="Filter projects" value={query}
            onChange={(e) => { onQuery(e.target.value); if (e.target.value) document.getElementById("ranking")?.scrollIntoView({ block: "start" }); }}
            aria-label="Search projects" />
        </label>
        <span className="header-date">Decision date <b>{date}</b></span>
      </div>
    </header>
  );
}
