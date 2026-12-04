import { X } from "lucide-react";
import { useState } from "react";
import { readPref, writePref } from "@/lib/prefs";

export type DonationRecipient = "author" | "designer";

/** Ko-fi's cup: white outline, red heart (drawn so it needs no image). */
function KofiCup() {
  return (
    <svg viewBox="0 0 24 24" className="kofi-cup" aria-hidden="true">
      <path
        d="M4 7.5h12.5v6.25A4.25 4.25 0 0 1 12.25 18h-4A4.25 4.25 0 0 1 4 13.75z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 9h1.25a2.4 2.4 0 0 1 0 4.8H16.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M10.25 15.2 7.6 12.6a1.55 1.55 0 0 1 2.2-2.2l.45.45.45-.45a1.55 1.55 0 0 1 2.2 2.2z"
        fill="#ff5e5b"
      />
    </svg>
  );
}

/** Scholium's dark Ko-fi pill, rebuilt in HTML so the label can change. */
function KofiBadge({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="kofi-badge" onClick={onClick}>
      <KofiCup />
      <span>{label}</span>
    </button>
  );
}

/** About-page card: who the tip is for, their Ko-fi name, and the badge. */
export function SupportCard({
  title,
  user,
  label,
  onDonate,
}: {
  title: string;
  user: string;
  label: string;
  onDonate: () => void;
}) {
  return (
    <section className="support-card">
      <div className="min-w-0 flex-1">
        <h2 className="support-title">{title}</h2>
        <p className="selectable mt-1 text-[13px] text-parchment-400">{user}</p>
      </div>
      <KofiBadge label={label} onClick={onDonate} />
    </section>
  );
}

/** Scholium's dismissible sidebar prompt. Dismissal is remembered; a
 * collapsed sidebar only hides it. */
export function SidebarSupport({ onDonate }: { onDonate: (to: DonationRecipient) => void }) {
  const [dismissed, setDismissed] = useState(
    () => readPref("supportDismissed", "no", ["no", "yes"]) === "yes",
  );
  if (dismissed) return null;
  return (
    <aside className="sidebar-support" aria-label="Support NovelForge">
      <button
        type="button"
        className="sidebar-support-close"
        aria-label="Dismiss support message"
        onClick={() => {
          writePref("supportDismissed", "yes");
          setDismissed(true);
        }}
      >
        <X className="h-3.5 w-3.5" strokeWidth={2} />
      </button>
      <h2 className="support-title pr-6">Enjoying NovelForge?</h2>
      <p className="mt-1 text-[12.5px] leading-snug text-parchment-400">
        Tips on Ko-fi keep it going.
      </p>
      <div className="mt-2.5 flex flex-col gap-1.5">
        <KofiBadge label="Buy me a coffee" onClick={() => onDonate("author")} />
        <KofiBadge label="Buy the designer a coffee" onClick={() => onDonate("designer")} />
      </div>
    </aside>
  );
}
