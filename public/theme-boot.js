// Applies the saved theme before the first paint so a light theme never
// flashes dark at startup. The app validates the value again once it loads.
try {
  var saved = localStorage.getItem("novelforge.theme");
  if (saved && /^[a-z-]+$/.test(saved)) document.documentElement.dataset.theme = saved;
} catch (error) {
  // Storage unavailable: keep the default theme from index.html.
}
