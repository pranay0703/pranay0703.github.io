import type { CSSProperties } from "react";

// Each tick stands for a real change in the archive, or one beat in the figures.
export function Scale({ count, selected = 0 }: { count: number; selected?: number }) {
  return (
    <span className="scale" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} data-selected={i < selected ? "" : undefined}
          style={{ "--index": i } as CSSProperties} />
      ))}
    </span>
  );
}
