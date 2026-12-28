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
            {i === 2 && <>
              <path d="M11 12l11 12m0-12L11 24" stroke="currentColor" strokeWidth="2" />
              <rect className="fault" width="33" height="36" rx="5" stroke="currentColor" strokeWidth="2" opacity="0" fill="none" />
            </>}
          </g>
        </g>
      ))}
      <path d="M41 51v-5h74v5M139.5 101v10" stroke="currentColor" fill="none" />
      <text x="78" y="36">2 bytes</text>
      <text x="140" y="128">read error</text>
    </svg>
  );
}

// Each operand travels up its own branch. Keeping the same direction on both
// paths lets one normalized stroke animation trace unequal lengths.
function AdditionPaths({ compact = false }: { compact?: boolean }) {
  const paths = compact
    ? [["M20 70L38 46", "M56 70L38 46"], ["M38 46L56 20", "M92 70L56 20"]]
    : [["M-44 72v-8l22-26", "M0 72v-8l-22-26"], ["M-22 38v-6L0 0", "M44 72v-8L0 0"]];
  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round">
      {paths.map((pair, i) => pair.map(d => (
        <g key={d}>
          <path d={d} strokeWidth="1.6" opacity=".68" />
          <path d={d} className={i ? "trace second" : "trace first"}
            pathLength="1" strokeWidth="4" opacity="0" />
        </g>
      )))}
    </g>
  );
}

export function TreeFigure() {
  return (
    <svg className="figure tree" viewBox="0 0 320 156" aria-hidden="true">
      <path d="M160 23v110" stroke="currentColor" strokeDasharray="2 4" opacity=".28" />
      {[false, true].map(right => (
        <g key={String(right)} transform={`translate(${right ? 232 : 88} 38)`}>
          <g transform={right ? "scale(-1 1)" : undefined}>
            <AdditionPaths />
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

// Overlay the measured interval. Neither the endpoints nor the observation move.
function Sweep({ left, right, y, observed }: { left: number; right: number; y: number; observed: number }) {
  return (
    <g stroke="currentColor" strokeWidth="8">
      {[left, right].map(start => (
        <path key={start} className="sweep" d={`M${start} ${y}H${observed}`} pathLength="1" opacity="0" />
      ))}
    </g>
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
      <g>
        <path d="M42 81H278" stroke="currentColor" strokeWidth="9" opacity=".22" />
        <path d="M42 71v20M278 71v20M42 81H278" stroke="currentColor" strokeWidth="1.7" />
      </g>
      <Sweep left={42} right={278} y={81} observed={actual} />
      <g>
        <path d={`M${actual} 51V81`} stroke="currentColor" strokeDasharray="3 2" />
        <circle className="echo" cx={actual} cy="81" r="7" fill="none" stroke="currentColor" opacity="0" />
        <circle cx={actual} cy="81" r="7" fill="currentColor" stroke="var(--paper)" strokeWidth="2" />
        <text x={actual} y="41">298 observed</text>
      </g>
      <text x="42" y="120">162</text>
      <text x="278" y="120">416</text>
    </svg>
  );
}

// The phone drawings keep the operation visible without scaling a desktop label to 5px.
export function SmallFigure({ id }: { id: string }) {
  if (id === "vstreamcheck") {
    return (
      <svg className="figure stream compact" viewBox="0 0 112 100" aria-hidden="true">
        <path d="M13 30v-4h55v4M84 63v10" stroke="currentColor" fill="none" />
        {["a","b","×"].map((label,i) => (
          <g key={label} transform={`translate(${14+i*29} 36)`}>
            <g className="byte">
              <rect width="25" height="28" rx="4" stroke="currentColor" fill={i===2 ? "none" : "currentColor"}/>
              {i === 2 && <rect className="fault" width="25" height="28" rx="4" stroke="currentColor" strokeWidth="2" opacity="0" fill="none" />}
              <text x="12.5" y="18" fill={i===2 ? "currentColor" : "white"}>{label}</text>
            </g>
          </g>
        ))}
        <text x="41" y="20">2 bytes</text>
        <text x="84" y="86">error</text>
      </svg>
    );
  }
  if (id === "roundpanel") {
    return (
      <svg className="figure tree compact" viewBox="0 0 112 100" aria-hidden="true">
        <AdditionPaths compact />
        {[[56,20],[38,46]].map(([x,y]) =>
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle className={y===20 ? "total" : "sum"} r="10" fill="currentColor"/>
            <path d="M-5 0H5M0-5V5" stroke="white" strokeWidth="1.6"/>
          </g>)}
        {["a","b","c"].map((v,i) => <text key={v} x={20+36*i} y="85">{v}</text>)}
      </svg>
    );
  }
  const x = 16 + (298 - 162) * 80 / (416 - 162);
  return (
    <svg className="figure range compact" viewBox="0 0 112 100" aria-hidden="true">
      <g stroke="currentColor">
        <path d="M16 56H96" strokeWidth="8" opacity=".22"/>
        <path d="M16 47V65M96 47V65M16 56H96" strokeWidth="1.5"/>
      </g>
      <Sweep left={16} right={96} y={56} observed={x} />
      <g>
        <text x={x} y="26">298</text>
        <path d={`M${x} 32V56`} stroke="currentColor" strokeDasharray="3 3"/>
        <circle className="echo" cx={x} cy="56" r="6" fill="none" stroke="currentColor" opacity="0" />
        <circle cx={x} cy="56" r="6" fill="currentColor" stroke="var(--paper)" strokeWidth="2" />
      </g>
      <text x="16" y="81">162</text><text x="96" y="81">416</text>
    </svg>
  );
}
