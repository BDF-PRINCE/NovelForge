import { X } from "lucide-react";
import type { Notice } from "@/hooks/useDownloadManager";
import { cn } from "@/lib/utils";

/** Scholium's toast: a quiet card with a status dot (accent for info). */
const DOT: Record<Notice["kind"], string> = {
  success: "bg-jade-400",
  error: "bg-danger-500",
  info: "bg-vermilion-500",
};

export function NoticeToast({
  notice,
  onClose,
}: {
  notice: Notice;
  onClose: () => void;
}) {
  return (
    <div
      role={notice.kind === "error" ? "alert" : "status"}
      aria-live={notice.kind === "error" ? "assertive" : "polite"}
      className="toast pointer-events-auto"
    >
      <span className={cn("mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full", DOT[notice.kind])} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold text-parchment-50">{notice.title}</div>
        {notice.message && (
          <div className="mt-0.5 text-[12.5px] leading-relaxed text-parchment-400">
            {notice.message}
          </div>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onClose}
        className="icon-button -mr-1.5 h-6 w-6 shrink-0"
      >
        <X className="h-3 w-3" strokeWidth={2} />
      </button>
    </div>
  );
}
