import type { ReactNode } from "react";

/** The frame of a simple page: centred, with the site's side spacing. */
export function PageShell({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <main className="flex-1" id="main-content" tabIndex={-1}>
      <div className="max-w-page px-margin mx-auto w-full py-8 md:py-12">
        {narrow ? <div className="max-w-3xl">{children}</div> : children}
      </div>
    </main>
  );
}

/** A page's title and the sentence under it. */
export function PageHeading({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-8">
      <h1 className="type-display text-on-surface">{title}</h1>
      {text ? (
        <p className="type-body text-on-surface-secondary mt-3 max-w-prose whitespace-pre-line">
          {text}
        </p>
      ) : null}
    </div>
  );
}
