import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/common/BriefPrimitives";
export function PagedList<T>({
  items,
  size,
  label,
  children,
}: {
  items: readonly T[];
  size: number;
  label: string;
  children: (items: readonly T[]) => ReactNode;
}) {
  const [offset, setOffset] = useState(0);
  const total = items.length;
  const last = Math.max(0, Math.ceil(total / size) - 1) * size;
  const previous = useRef(total);
  useEffect(() => {
    if (total > previous.current) setOffset(last);
    previous.current = total;
  }, [total, last]);
  const start = Math.min(offset, last);
  return (
    <>
      {total > size && (
        <nav className="row between" aria-label={label}>
          <Button
            small
            disabled={!start}
            onClick={() => setOffset(start - size)}
          >
            Previous
          </Button>
          <span className="small muted" aria-live="polite">
            {start + 1}–{Math.min(start + size, total)} of {total}
          </span>
          <Button
            small
            disabled={start + size >= total}
            onClick={() => setOffset(start + size)}
          >
            Next
          </Button>
        </nav>
      )}
      {children(items.slice(start, start + size))}
    </>
  );
}
