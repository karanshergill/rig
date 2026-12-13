// Stand-in for Paperclip's @/lib/router, which EntityRow imports. The dashboard has no
// client-side router, so a Link is a plain anchor.
import type { AnchorHTMLAttributes } from "react";

export function Link({ to, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return <a href={to} {...props} />;
}
