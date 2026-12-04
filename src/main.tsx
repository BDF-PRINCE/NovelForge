import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import {
  applyAccent,
  applyScale,
  applyTheme,
  savedAccent,
  savedScale,
  savedTheme,
} from "./lib/theme";

applyTheme(savedTheme());
applyAccent(savedAccent());
void applyScale(savedScale());

// A desktop app has no browser context menu. Text fields keep theirs so a
// copied URL can still be pasted with the mouse.
document.addEventListener("contextmenu", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target?.closest("input, textarea, [contenteditable='true']")) event.preventDefault();
});

const root = document.getElementById("root");

if (!root) {
  throw new Error("NovelForge could not find the #root mount point.");
}

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
