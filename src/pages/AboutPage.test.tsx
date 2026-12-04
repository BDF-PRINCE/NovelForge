import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AboutPage } from "@/pages/AboutPage";
import type { DownloadManager } from "@/hooks/useDownloadManager";

const openDonation = vi.fn(async () => {});

function manager(): DownloadManager {
  return {
    appInfo: {
      version: "0.1.5",
      commit: "abc1234",
      platform: "linux",
      arch: "x86_64",
      tauriVersion: "2",
      downloadDir: "/tmp/novelforge",
    },
    library: {
      entries: [],
      novels: [],
      archives: [],
      stats: { count: 0, totalBytes: 0, byKind: {} },
    },
    settings: null,
    openDownloads: vi.fn(async () => {}),
    showNotice: vi.fn(),
    openDonation,
  } as unknown as DownloadManager;
}

describe("AboutPage support", () => {
  beforeEach(() => {
    openDonation.mockClear();
  });

  it("sends each Ko-fi badge to the right person", () => {
    render(<AboutPage manager={manager()} />);

    expect(screen.getByText("zephyyyy")).toBeInTheDocument();
    expect(screen.getByText("BDF-PRINCE")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Buy me a coffee" }));
    fireEvent.click(screen.getByRole("button", { name: "Buy the designer a coffee" }));

    expect(openDonation.mock.calls).toEqual([["author"], ["designer"]]);
  });
});
