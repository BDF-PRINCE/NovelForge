import { FolderOpen, Minus, Square, X } from "lucide-react";
import { isTauriRuntime } from "@/lib/tauri";

async function windowAction(action: "minimize" | "maximize" | "close") {
  if (!isTauriRuntime()) return;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  const current = getCurrentWindow();
  if (action === "minimize") await current.minimize();
  if (action === "maximize") await current.toggleMaximize();
  if (action === "close") await current.close();
}

/** Scholium-style header: menu toggle, wordmark, actions, and the window
 * controls the undecorated window needs. Empty header space drags the window. */
export function Titlebar({
  sidebarCollapsed,
  onToggleSidebar,
  onOpenFolder,
  children,
}: {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenFolder: () => void;
  children?: React.ReactNode;
}) {
  return (
    <header data-tauri-drag-region className="app-header">
      <button
        type="button"
        className="hamburger-btn"
        onClick={onToggleSidebar}
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-expanded={!sidebarCollapsed}
        title="Toggle sidebar"
      >
        <span className="hamburger-line" />
        <span className="hamburger-line" />
        <span className="hamburger-line" />
      </button>
      <span data-tauri-drag-region className="app-title">
        Novel<span className="app-title-accent">Forge</span>
      </span>
      <div data-tauri-drag-region className="flex-1 self-stretch" />
      {children}
      <button type="button" className="header-btn" onClick={onOpenFolder} title="Open the download folder">
        <FolderOpen strokeWidth={2} />
        Open folder
      </button>
      <div className="ml-3 flex self-stretch border-l border-[var(--border)]">
        <WindowButton label="Minimize" onClick={() => void windowAction("minimize")}>
          <Minus className="h-[15px] w-[15px]" strokeWidth={1.5} />
        </WindowButton>
        <WindowButton label="Maximize" onClick={() => void windowAction("maximize")}>
          <Square className="h-[12px] w-[12px]" strokeWidth={1.5} />
        </WindowButton>
        <WindowButton label="Close" danger onClick={() => void windowAction("close")}>
          <X className="h-[15px] w-[15px]" strokeWidth={1.5} />
        </WindowButton>
      </div>
    </header>
  );
}

function WindowButton({
  children,
  label,
  onClick,
  danger = false,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`window-btn${danger ? " window-btn-close" : ""}`}
    >
      {children}
    </button>
  );
}
