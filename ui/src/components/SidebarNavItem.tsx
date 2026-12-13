// Adapted from Paperclip ui/src/components/SidebarNavItem.tsx (MIT; see PAPERCLIP-LICENSE).
// The dashboard switches views in place, so a row is a button instead of a router link.
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SidebarNavItemProps {
  label: string;
  icon?: LucideIcon;
  active: boolean;
  onClick: () => void;
  badge?: number;
  badgeLabel?: string;
  liveCount?: number;
}

export function SidebarNavItem({ label, icon: Icon, active, onClick, badge, badgeLabel, liveCount }: SidebarNavItemProps) {
  const hasBadge = badge != null && badge > 0;
  const hasLive = liveCount != null && liveCount > 0;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 mx-2 rounded-lg px-2 py-1.5 pointer-coarse:py-1 text-left text-(length:--text-compact) font-medium transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
    >
      {Icon ? (
        <span data-slot="sidebar-nav-icon" className="relative flex size-4 shrink-0 items-center justify-center">
          <Icon className="h-4 w-4" />
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {hasLive && (
        <span className="ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap">
          <span className="relative flex h-2 w-2">
            <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-blue-600 dark:bg-blue-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600 dark:bg-blue-400" />
          </span>
          <span className="text-(length:--text-micro) font-medium text-blue-600 dark:text-blue-400">{liveCount} live</span>
        </span>
      )}
      {hasBadge && (
        <Badge
          variant="ghost"
          aria-label={badgeLabel ? `${badge} ${badgeLabel}` : undefined}
          className="ml-auto px-1.5 leading-none bg-primary text-primary-foreground"
        >
          {badge}
        </Badge>
      )}
    </button>
  );
}
