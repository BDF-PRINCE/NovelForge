import {
  BookMarked,
  BookOpenText,
  Download,
  Home,
  Images,
  Info,
  Library,
  Settings,
  ShieldCheck,
} from "lucide-react";
import type { Page } from "@/types";
import { cn } from "@/lib/utils";
import { SidebarSupport, type DonationRecipient } from "@/components/ui/Support";

type NavEntry = { page: Page; label: string; icon: typeof Home };

const MAIN: NavEntry[] = [
  { page: "home", label: "Home", icon: Home },
  { page: "webnovels", label: "Webnovels", icon: BookOpenText },
  { page: "manga", label: "Manga", icon: Images },
  { page: "books", label: "Books", icon: BookMarked },
  { page: "library", label: "Library", icon: Library },
  { page: "downloads", label: "Downloads", icon: Download },
];

/** Pinned to the bottom behind a hairline, like Scholium's Settings group. */
const STUDIO: NavEntry[] = [
  { page: "settings", label: "Settings", icon: Settings },
  { page: "guardrails", label: "Guardrails", icon: ShieldCheck },
  { page: "about", label: "About", icon: Info },
];

export function Sidebar({
  page,
  collapsed,
  onNavigate,
  activeCount,
  libraryCount,
  onDonate,
}: {
  page: Page;
  collapsed: boolean;
  onNavigate: (page: Page) => void;
  activeCount: number;
  libraryCount: number;
  onDonate: (to: DonationRecipient) => void;
}) {
  const item = (entry: NavEntry) => (
    <NavItem
      key={entry.page}
      entry={entry}
      active={page === entry.page}
      onNavigate={onNavigate}
      count={entry.page === "library" ? libraryCount : undefined}
      badge={entry.page === "downloads" ? activeCount : undefined}
    />
  );

  return (
    <nav className={cn("sidebar", collapsed && "collapsed")} aria-label="Main">
      <div className="nav-list">{MAIN.map(item)}</div>
      {!collapsed && <SidebarSupport onDonate={onDonate} />}
      <div className="nav-bottom">{STUDIO.map(item)}</div>
    </nav>
  );
}

function NavItem({
  entry,
  active,
  onNavigate,
  count,
  badge,
}: {
  entry: NavEntry;
  active: boolean;
  onNavigate: (page: Page) => void;
  count?: number;
  badge?: number;
}) {
  const Icon = entry.icon;
  return (
    <button
      type="button"
      onClick={() => onNavigate(entry.page)}
      className={cn("nav-item", active && "active")}
      aria-current={active ? "page" : undefined}
      aria-label={entry.label}
      title={entry.label}
    >
      <span className="nav-item-icon">
        <Icon strokeWidth={1.8} />
      </span>
      <span className="nav-item-text">{entry.label}</span>
      {count !== undefined && count > 0 && (
        <span className="nav-item-subtitle">{count}</span>
      )}
      {badge !== undefined && badge > 0 && <span className="nav-badge">{badge}</span>}
    </button>
  );
}
