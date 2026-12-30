import type { ReactNode } from "react";

/** A title that opens and closes the text under it. */
export function Disclosure({
  title,
  children,
  open = false,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="group border-border border-b" open={open}>
      <summary className="marker-hidden text-on-surface flex cursor-pointer items-center justify-between gap-4 py-4 font-medium">
        {title}
        <img
          src="/icons/icon-chevron-down.svg"
          alt=""
          className="size-4 shrink-0 group-open:rotate-180 motion-safe:transition-transform"
        />
      </summary>
      <div className="text-on-surface-secondary pb-4">{children}</div>
    </details>
  );
}
