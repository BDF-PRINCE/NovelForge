import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Page } from "@/types";
import { usePageRoute } from "@/lib/routing";
import { readPref, writePref } from "@/lib/prefs";
import { useDownloadManager } from "@/hooks/useDownloadManager";
import { Sidebar } from "@/components/shell/Sidebar";
import { Titlebar } from "@/components/shell/Titlebar";
import { RightRail } from "@/components/shell/RightRail";
import { NoticeToast } from "@/components/ui/NoticeToast";
import { ThemeDropdown } from "@/components/ui/ThemePicker";
import { HomePage } from "@/pages/HomePage";
// Home is the landing page; the rest load on first visit to keep startup lean.
const WebnovelPage = lazy(() => import("@/pages/WebnovelPage").then((m) => ({ default: m.WebnovelPage })));
const MangaPage = lazy(() => import("@/pages/MangaPage").then((m) => ({ default: m.MangaPage })));
const BooksPage = lazy(() => import("@/pages/BooksPage").then((m) => ({ default: m.BooksPage })));
const LibraryPage = lazy(() => import("@/pages/LibraryPage").then((m) => ({ default: m.LibraryPage })));
const DownloadsPage = lazy(() => import("@/pages/DownloadsPage").then((m) => ({ default: m.DownloadsPage })));
const SettingsPage = lazy(() => import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const GuardrailsPage = lazy(() => import("@/pages/GuardrailsPage").then((m) => ({ default: m.GuardrailsPage })));
const AboutPage = lazy(() => import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage })));

const RAIL_PAGES: Page[] = ["home", "webnovels", "manga", "books"];

interface SearchSeed {
  query: string;
  nonce: number;
}

export default function App() {
  const manager = useDownloadManager();
  const [page, setPage] = usePageRoute();
  const [seed, setSeed] = useState<SearchSeed>({ query: "", nonce: 0 });
  const mainRef = useRef<HTMLElement>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => readPref("sidebar", "expanded", ["expanded", "collapsed"]) === "collapsed",
  );
  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((current) => {
      writePref("sidebar", current ? "expanded" : "collapsed");
      return !current;
    });
  }, []);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [page]);

  const readyCount = manager.toolsList.filter((tool) => tool.found).length;
  const enginesTotal = manager.toolsList.length || 3;
  const showRail = RAIL_PAGES.includes(page);

  const currentTaskId = manager.currentTask?.id ?? null;

  const inspect = useCallback(() => {
    if (currentTaskId) manager.setActiveJobId(currentTaskId);
  }, [currentTaskId, manager]);

  const openNovelSearch = useCallback((query: string) => {
    setSeed((current) => ({ query, nonce: current.nonce + 1 }));
    setPage("webnovels");
  }, []);

  const content = useMemo(() => {
    switch (page) {
      case "home":
        return (
          <HomePage
            manager={manager}
            enginesReady={readyCount}
            enginesTotal={enginesTotal}
            onNavigate={setPage}
            onSearch={openNovelSearch}
          />
        );
      case "webnovels":
        return (
          <WebnovelPage
            manager={manager}
            initialQuery={seed.query}
            searchNonce={seed.nonce}
          />
        );
      case "manga":
        return <MangaPage manager={manager} onOpenSettings={() => setPage("settings")} />;
      case "books":
        return <BooksPage manager={manager} onOpenSettings={() => setPage("settings")} />;
      case "library":
        return <LibraryPage manager={manager} />;
      case "downloads":
        return <DownloadsPage manager={manager} />;
      case "settings":
        return <SettingsPage manager={manager} />;
      case "guardrails":
        return <GuardrailsPage manager={manager} />;
      case "about":
        return <AboutPage manager={manager} />;
      default:
        return null;
    }
  }, [enginesTotal, manager, openNovelSearch, page, readyCount, seed]);

  return (
    <div className="relative flex h-screen min-h-0 flex-col overflow-hidden bg-ink-900 text-parchment-300">
      <Titlebar
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={toggleSidebar}
        onOpenFolder={() => void manager.openDownloads()}
      >
        <ThemeDropdown />
      </Titlebar>

      <div className="flex min-h-0 flex-1">
        <Sidebar
          page={page}
          collapsed={sidebarCollapsed}
          onNavigate={setPage}
          activeCount={manager.activeTasks.length}
          libraryCount={manager.library.novels?.length ?? 0}
          onDonate={(to) => void manager.openDonation(to)}
        />

        <div className="flex min-h-0 min-w-0 flex-1">
          <main ref={mainRef} className="content-area">
            <div key={page} className="page-enter mx-auto min-h-full w-full min-w-0 max-w-[1680px]">
              <Suspense fallback={null}>{content}</Suspense>
            </div>
          </main>

          {showRail && (
            <RightRail
              percent={manager.overallProgress}
              activeTasks={manager.activeTasks}
              sessionBytes={manager.tasks.reduce(
                (total, task) => total + task.bytes,
                0,
              )}
              currentTask={manager.currentTask}
              queue={manager.queue}
              novels={manager.library.novels ?? []}
              libraryBytes={manager.library.stats.totalBytes}
              onSelectTask={manager.setActiveJobId}
              onInspect={inspect}
              onPause={(id) => void manager.pause(id)}
              onResume={(id) => void manager.resume(id)}
              onCancel={(id) => void manager.cancel(id)}
              onOpenLibrary={() => setPage("library")}
              onOpenFolder={() => void manager.openDownloads()}
            />
          )}
        </div>
      </div>

      {manager.quitRequested && (
        <div className="modal-overlay">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="quit-title"
            className="modal w-full max-w-md"
          >
            <h2 id="quit-title" className="text-[16px] font-semibold text-parchment-50">
              Close NovelForge?
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-parchment-400">
              {manager.activeTasks.length} download
              {manager.activeTasks.length === 1 ? " is" : "s are"} still running.
              Closing stops them and marks them interrupted. Partial files stay
              on disk, and you can resume from Downloads after the next launch.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="btn-secondary"
                onClick={manager.dismissQuit}
              >
                Keep downloading
              </button>
              <button
                type="button"
                className="btn-primary btn-danger h-8 px-4"
                onClick={() => void manager.confirmQuit()}
              >
                Stop and quit
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed bottom-6 right-6 z-50">
        {manager.notice && (
          <NoticeToast
            notice={manager.notice}
            onClose={() => manager.setNotice(null)}
          />
        )}
      </div>
    </div>
  );
}
