// Small enough for the index. Keep labels and full data in the expanded drawings.
export function TopicMark({ topic }: { topic: string }) {
  return (
    <svg className={`mark ${topic}`} viewBox="0 0 66 42" fill="none" stroke="currentColor"
      strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {topic === "storage" && <>
        <ellipse cx="33" cy="12" rx="13" ry="4.5" />
        <path d="M20 12v18a13 4.5 0 0 0 26 0V12M20 21a13 4.5 0 0 0 26 0"/>
        <path className="ink" d="M20 21a13 4.5 0 0 0 26 0v9a13 4.5 0 0 1-26 0z" />
      </>}
      {topic === "releases" && <>
        <path d="M17 21H49M17 21C27 21 23 10 33 10S39 21 49 21M17 21C27 21 23 32 33 32S39 21 49 21" />
        {[[17,21],[33,10],[33,32],[49,21]].map(([x,y]) =>
          <circle key={x+y} cx={x} cy={y} r="3" fill={y===21 ? "currentColor" : "var(--paper)"} />)}
      </>}
      {topic === "timing" && <>
        <circle cx="33" cy="21" r="13" /><path d="M33 12V21L41 25" />
        <path className="ink" d="M33 21V8A13 13 0 0 1 44.6 27z" />
        <circle cx="33" cy="21" r="1.5" fill="currentColor" />
      </>}
      {topic === "measurements" && <>
        <path d="M11 21H55" strokeDasharray="2 3" />
        <path d="M11 29C23 29 21 11 33 11S43 29 55 29"/>
        <path className="ink" d="M22 21Q26 11 33 11T44 21z" />
        <circle cx="33" cy="11" r="2.5" fill="currentColor" />
      </>}
      {topic === "repositories" && <>
        <path d="M17 25 29 11 46 16 39 31 17 25 46 16M29 11 39 31" />
        {[[17,25],[29,11],[46,16],[39,31]].map(([x,y]) =>
          <circle key={x} cx={x} cy={y} r="3" fill={x===29 ? "currentColor" : "var(--paper)"} />)}
      </>}
      {topic === "applied" && <>
        <path d="M33 6 47 14V29L33 36 19 29V14ZM19 14 33 22 47 14M33 22V36M26 10 40 18V24" />
        <path d="M19 14 33 22V36L19 29Z" className="ink" />
      </>}
    </svg>
  );
}
