import type { ReactNode } from "react";

// Drawn on the same 320 × 156 grid as the three featured figures.
// All coordinates are local to the illustration. Only the highlighted marks move.
function Dot({ x, y, r = 6, hollow = false }: { x: number; y: number; r?: number; hollow?: boolean }) {
  return <circle cx={x} cy={y} r={r} fill={hollow ? "var(--paper)" : "currentColor"} />;
}

function Label({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return <text x={x} y={y} stroke="none" fill="currentColor" textAnchor="middle">{children}</text>;
}

function Fork({ left, right, source }: { left: string; right: string; source: string }) {
  return (
    <>
      <Label x={74} y={84}>{source}</Label>
      <path d="M118 78C162 78 148 44 196 44M118 78C162 78 148 112 196 112" />
      <Dot x={118} y={78} r={4} />
      <g className="pulse">
        <Dot x={196} y={44} r={4} /><Dot x={196} y={112} r={4} hollow />
        <Label x={246} y={50}>{left}</Label><Label x={246} y={118}>{right}</Label>
      </g>
    </>
  );
}

function sketch(id: string) {
  switch (id) {
    case "cutledger":
      return ["draft","review","live"].map((table, row) => (
        <g key={table} transform={`translate(0 ${42+row*36})`}>
          <Label x={72} y={5}>{table}</Label>
          <path d="M132 0H266" opacity=".36" />
          {[0,1,2].map(col => (
            <g className={col === [1,2,0][row] ? "" : "pulse"} key={col}>
              <Dot x={143+col*56} y={0} r={8} hollow={col === [1,2,0][row]} />
            </g>
          ))}
        </g>
      ));
    case "save_recovery":
      return [0,1].map(i => (
        <g key={i} transform={`translate(${55+i*118} 35)`}>
          <path d="M0 0H70L92 22V86H0ZM18 0V28H66V0M17 86V47H75V86" />
          <path d="M53 6V21" strokeWidth="8" />
          <Label x={46} y={72}>{i ? "B" : "A"}</Label>
          {i === 1 && <g className="pulse"><Dot x={79} y={40} r={4} /></g>}
        </g>
      ));
    case "rollword":
      return <>
        <path d="M98 43H135C160 43 160 78 185 78H226M98 113H135C160 113 160 78 185 78" />
        {[43,113].map(y => <g key={y}><circle cx="75" cy={y} r="23"/><Label x={75} y={y+6}>+1</Label></g>)}
        <g className="pulse"><circle cx="249" cy="78" r="23"/><Label x={249} y={84}>1</Label></g>
      </>;
    case "query_rehearsal":
      return <>
        {[10,6].map((n,j) => <g key={n} transform={`translate(${48+j*142} ${78-5*n})`}>
          {Array.from({length:n},(_,i) => <rect key={i} className={j ? "pulse" : ""} y={i*10} width="82" height="6" rx="2" fill="currentColor" opacity={j ? 1 : .35}/>)}
        </g>)}
        <path d="M139 28L181 48M139 126L181 106" strokeDasharray="3 5" />
      </>;
    case "suffixstate":
      return <Fork source="order" left="0" right="1" />;
    case "mergegrid":
      return Array.from({length:16}, (_,i) => (
        <g key={i} transform={`translate(${100+(i%4)*40} ${33+Math.floor(i/4)*30})`}>
          <rect x="-17" y="-12" width="34" height="24" rx="4" opacity=".4" />
          {[2,8,10].includes(i) ? <path className="pulse" d="M-5-5L5 5M-5 5L5-5" strokeWidth="3" /> : <Dot x={0} y={0} r={2}/>}
        </g>
      ));
    case "buildbraid":
      return <>
        <path d="M48 45H205M48 111H205" />
        {[45,111].map((y,i) => <g key={y}>
          {[88,158].map((x,j) => <g key={x}><Dot x={x} y={y} r={18} hollow /><Label x={x} y={y+6}>{i===j ? "A" : "B"}</Label></g>)}
          <g className="pulse"><Label x={242} y={y+6}>{i ? "$7" : "$4"}</Label></g>
        </g>)}
      </>;
    case "wirecaps":
      // Measured payload plus the cost of installing each dictionary.
      return [[4627,5235],[4664,5069]].map(([payload,total],i) => (
        <g key={total} transform={`translate(42 ${35+i*65})`}>
          <rect width={payload/32} height="20" rx="3" fill="currentColor" opacity=".68"/>
          <rect className="pulse" x={payload/32} width={(total-payload)/32} height="20" rx="2" />
          <Label x={208} y={16}>{total}</Label>
        </g>
      ));
    case "intenttags":
      return <>
        <path d="M98 45C168 45 148 78 210 78M98 111C168 111 148 78 210 78"/>
        {[45,111].map((y,i) => <g key={y} transform={`translate(38 ${y-18})`}>
          <path d="M0 0H43L61 18 43 36H0Z" /><Dot x={42} y={18} r={3} hollow={!!i}/>
        </g>)}
        <g className="pulse"><rect x="210" y="39" width="62" height="78" rx="5" /><path d="M224 58H258M224 77H258M224 96H246" /></g>
      </>;
    case "watermarks":
      return <>
        <path d="M30 90H290M204 26V130" strokeDasharray="4 5"/>
        <path d="M30 90H65L78 75 91 106 104 42 117 118 130 65 143 95 156 90H184" />
        <g className="pulse"><Dot x={259} y={90} r={8}/><Label x={259} y={65}>late</Label></g>
      </>;
    case "join_timing":
      return <>
        <path d="M38 78H58Q68 78 68 68V53Q68 44 78 44H211Q224 44 224 56V100Q224 112 211 112H78Q68 112 68 102V68M224 78H281"/>
        <path d="M87 44H150M113 112H202" strokeWidth="12"/>
        <g className="pulse"><Dot x={224} y={78} r={7} /><Dot x={281} y={78} r={6} hollow /></g>
      </>;
    case "skewproof":
      return [0,1,2,3,4,5].map(i => (
        <g key={i} transform={`translate(${50+44*i} 0)`}>
          <path d="M0 40V116" strokeDasharray="3 5" opacity=".55"/>
          <Dot x={0} y={49} hollow={i>0} />
          <g className="pulse"><Dot x={0} y={107} hollow={i>0}/></g>
        </g>
      ));
    case "tzprobe":
      return [0,1,2,3].map(i => (
        <g key={i} transform={`translate(${52+72*i} 78)`}>
          <circle r="29"/><path d="M0-29v5M0 29v-5M29 0h-5M-29 0h5"/>
          <path d="M0 0V-18" /><g transform={`rotate(${60+75*i})`}><path className="pulse" d="M0 0V-13" strokeWidth="4"/></g>
          <Dot x={0} y={0} r={2}/>
        </g>
      ));
    case "connections":
      return <>
        <path d="M40 106Q99 -12 158 79T280 50" />
        <path d="M40 106Q162 149 280 50" strokeDasharray="4 5"/>
        <Dot x={40} y={106}/><Dot x={280} y={50}/>
        <g className="pulse"><Dot x={158} y={79} r={10} hollow/><Dot x={158} y={79} r={3}/></g>
      </>;
    case "stack_samples":
      return [[1,2,2,2,3,2,1],[1,1,1,2,3,2,1]].map((depths,row) => (
        <g key={row} transform={`translate(43 ${68+64*row})`}>
          {depths.map((depth,i) => <g key={i} transform={`translate(${i*35} 0)`}>
            {Array.from({length:depth},(_,d) => <rect key={d} y={-13*(d+1)} width="24" height="9" rx="2" fill="currentColor" opacity={i%3 ? .3 : 1}/>)}
            {i%3===0 && <path className="pulse" d="M0 3H24" strokeWidth="3"/>}
          </g>)}
        </g>
      ));
    case "sumfork":
      return <Fork source="1.397" left="1397" right="1.397" />;
    case "exposure":
      return <>
        <path d="M28 74H292" strokeDasharray="4 4" />
        <path d="M28 111Q58 119 94 74T160 42 226 74 292 109"/>
        <path className="pulse" d="M94 74Q124 29 160 42T226 74Z" fill="currentColor" opacity=".2" stroke="none"/>
        {[ [28,111],[94,74],[160,42],[226,74],[292,109] ].map(([x,y]) => <Dot key={x} x={x} y={y} r={4}/>)}
      </>;
    case "outage":
      return <>
        <path d="M28 39H50V70H72V101H248V70H270V39H292" />
        <path className="pulse" d="M72 111V118H248V111"/>
        <Label x={160} y={83}>8 ticks</Label>
      </>;
    default:
      throw new Error(`Missing illustration for ${id}`);
  }
}

export function Sketch({ id, index }: { id: string; index: number }) {
  return (
    <svg className="sketch" data-view={index === 0 ? "" : undefined} viewBox="0 0 320 156" aria-hidden="true">
      <g id={`drawing-${id}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        {sketch(id)}
      </g>
    </svg>
  );
}
