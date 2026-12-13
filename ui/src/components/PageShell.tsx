// The page's main area from Paperclip's Layout (ui/src/components/Layout.tsx, MIT; see
// PAPERCLIP-LICENSE), with an optional panel docked to its right.
import type { ReactNode } from "react";

export function PageShell({ panel, children }: { panel?: ReactNode; children: ReactNode }) {
  return (
    <>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col gap-5 overflow-auto p-4 outline-none md:p-6 scrollbar-auto-hide"
      >
        {children}
      </main>
      {panel}
    </>
  );
}
