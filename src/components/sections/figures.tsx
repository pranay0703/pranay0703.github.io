// Each illustration reads in the order its operation runs. The accompanying text carries each result.
export function StreamFigure() {
  return (
    <svg className="figure stream" viewBox="0 0 320 156" aria-hidden="true">
      <path d="M26 78H294" stroke="currentColor" strokeDasharray="3 4" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <g key={i} transform={`translate(${41 + 41 * i} 60)`}>
          <g className={i < 3 ? "byte" : undefined}>
            <rect width="33" height="36" rx="5" stroke="currentColor" strokeDasharray={i > 2 ? "3 3" : undefined}
              fill={i < 2 ? "currentColor" : "var(--paper)"} opacity={i > 2 ? 0.48 : 1} />
            {i < 2 && <text x="16.5" y="23" fill="white">{i ? "b" : "a"}</text>}
            {i === 2 && <path d="M11 12l11 12m0-12L11 24" stroke="currentColor" strokeWidth="2" />}
          </g>
        </g>
      ))}
      <path d="M41 51v-5h74v5M139.5 101v10" stroke="currentColor" fill="none" />
      <text x="78" y="36">2 bytes</text>
      <text x="140" y="128">read error</text>
    </svg>
  );
}

export function TreeFigure() {
  return (
    <svg className="figure tree" viewBox="0 0 320 156" aria-hidden="true">
      <path d="M160 23v110" stroke="currentColor" strokeDasharray="2 4" opacity=".28" />
      {[false, true].map(right => (
        <g key={String(right)} transform={`translate(${right ? 232 : 88} 38)`}>
          <g transform={right ? "scale(-1 1)" : undefined}>
            <path d="M-44 72v-8l22-24 22 24v8M-22 40v-8L0 0l44 64v8"
              stroke="currentColor" strokeWidth="1.6" fill="none" />
            {[[0,0],[-22,38]].map(([x,y]) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                <circle className={y ? "sum" : "total"} r="11" fill="currentColor" />
                <path d="M-5 0h10M0-5V5" stroke="white" strokeWidth="1.6" />
              </g>
            ))}
          </g>
          {["a", "b", "c"].map((label, i) => (
            <text x={(i-1)*44} y="88" key={label}>{label}</text>
          ))}
        </g>
      ))}
    </svg>
  );
}

export function IntervalFigure() {
  // The two caps and the held-out count share one linear scale.
  const actual = 42 + (298 - 162) * 236 / (416 - 162);
  return (
    <svg className="figure range" viewBox="0 0 320 156" aria-hidden="true">
      <path d="M26 81H294" stroke="currentColor" opacity=".38" />
      {Array.from({length: 31}, (_, i) => (
        <path key={i} d={`M${40+i*8} 94v${i%5 ? 4 : 8}`} stroke="currentColor" opacity=".4" />
      ))}
      <g className="bounds">
        <path d="M42 81H278" stroke="currentColor" strokeWidth="9" opacity=".22" />
        <path d="M42 71v20M278 71v20M42 81H278" stroke="currentColor" strokeWidth="1.7" />
      </g>
      <g className="reading">
        <path d={`M${actual} 51V81`} stroke="currentColor" strokeDasharray="3 2" />
        <circle cx={actual} cy="81" r="7" fill="currentColor" stroke="var(--paper)" strokeWidth="2" />
        <text x={actual} y="41">298 observed</text>
      </g>
      <text x="42" y="120">162</text>
      <text x="278" y="120">416</text>
    </svg>
  );
}
