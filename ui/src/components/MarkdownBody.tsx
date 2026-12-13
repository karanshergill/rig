// Stand-in for Paperclip's MarkdownBody (ui/src/components/MarkdownBody.tsx, MIT; see
// PAPERCLIP-LICENSE). Paperclip's version links issues, mentions and documents through its own
// server. This one keeps its root classes and renders the same GitHub-flavoured markdown with
// the same libraries, react-markdown and remark-gfm. The dashboard is always dark.
import type { CSSProperties } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ANALYTICS_MASK_CLASS } from "@/lib/analytics/privacy";
import { cn } from "@/lib/utils";

export type MarkdownExternalReferenceMap = Record<string, unknown>;

const remarkPlugins = [remarkGfm];

export function MarkdownBody({ children, className, style }: {
  children: string;
  className?: string;
  style?: CSSProperties;
  replayContent?: "customer" | "work";
  externalReferences?: MarkdownExternalReferenceMap;
}) {
  return (
    <div
      className={cn(
        "paperclip-markdown prose prose-sm min-w-0 max-w-full break-words overflow-hidden prose-invert",
        ANALYTICS_MASK_CLASS,
        className,
      )}
      style={style}
    >
      <Markdown remarkPlugins={remarkPlugins}>{children}</Markdown>
    </div>
  );
}
