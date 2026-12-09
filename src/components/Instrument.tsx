/** Original illustration of a generic bench instrument, drawn in the style of
 *  product photography on a white background. Not a real product. */
export function Instrument() {
  return (
    <svg viewBox="0 0 520 340" role="img" aria-label="Illustration of a bench test instrument showing a waveform" className="instrument">
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f4f5" />
          <stop offset="1" stopColor="#cfd2d6" />
        </linearGradient>
        <linearGradient id="bezel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4e54" />
          <stop offset="1" stopColor="#25282c" />
        </linearGradient>
        <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1a24" />
          <stop offset="1" stopColor="#071018" />
        </linearGradient>
        <radialGradient id="knob" cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#9aa0a6" />
        </radialGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000" floodOpacity=".18" />
        </filter>
      </defs>
      <ellipse cx="260" cy="318" rx="220" ry="14" fill="#000" opacity=".08" />
      <g filter="url(#shadow)">
        <rect x="30" y="40" width="460" height="260" rx="14" fill="url(#body)" stroke="#b9bdc2" />
        <rect x="48" y="58" width="290" height="200" rx="8" fill="url(#bezel)" />
        <rect x="58" y="68" width="270" height="180" rx="4" fill="url(#screen)" />
      </g>
      <g stroke="#1f3242" strokeWidth="1">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => <line key={"v" + i} x1={58 + i * 27} y1="68" x2={58 + i * 27} y2="248" />)}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <line key={"h" + i} x1="58" y1={68 + i * 22.5} x2="328" y2={68 + i * 22.5} />)}
      </g>
      <path className="trace" d="M58 158 C 78 158, 82 98, 100 98 S 122 218, 140 218 S 162 98, 180 98 S 202 218, 220 218 S 242 98, 260 98 S 282 218, 300 218 S 318 158, 328 158"
        fill="none" stroke="#ffd34d" strokeWidth="2.4" />
      <path d="M58 200 L110 200 L118 120 L126 200 L210 200 L218 120 L226 200 L328 200" fill="none" stroke="#e90029" strokeWidth="2" opacity=".9" />
      <text x="68" y="84" fill="#8fb3c9" fontSize="10" fontFamily="inherit">CH1 500 mV/div</text>
      <text x="236" y="84" fill="#8fb3c9" fontSize="10" fontFamily="inherit">20 ns/div</text>
      <g>
        {[[372, 88], [430, 88], [372, 146], [430, 146]].map(([x, y], i) => (
          <g key={i}><circle cx={x} cy={y} r="20" fill="url(#knob)" stroke="#8d9399" /><line x1={x} y1={y} x2={x + 8} y2={y - 14} stroke="#5f6368" strokeWidth="2.5" strokeLinecap="round" /></g>
        ))}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={356 + i * 30} y="190" width="22" height="14" rx="3" fill={i === 0 ? "#e90029" : "#e4e6e8"} stroke="#a7acb1" />)}
        {[0, 1, 2, 3].map((i) => <rect key={"b" + i} x={356 + i * 30} y="214" width="22" height="14" rx="3" fill="#e4e6e8" stroke="#a7acb1" />)}
      </g>
      <g>
        {[0, 1, 2, 3].map((i) => (
          <g key={i}><circle cx={84 + i * 52} cy="280" r="9" fill="#2b2f33" /><circle cx={84 + i * 52} cy="280" r="4" fill="#c9a227" /></g>
        ))}
        <rect x="372" y="272" width="96" height="14" rx="3" fill="#d8dbde" stroke="#a7acb1" />
      </g>
    </svg>
  );
}
