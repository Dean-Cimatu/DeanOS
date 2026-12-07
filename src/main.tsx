import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import './index.css'
import { useSettingsStore } from './store/settingsStore'

// The theme is a data attribute on <html>; tokens.css swaps colours from it.
// Set it before the first render so nothing flashes in the wrong colours.
const applyTheme = (theme: string) => { document.documentElement.dataset.theme = theme }
applyTheme(useSettingsStore.getState().theme)
useSettingsStore.subscribe(s => applyTheme(s.theme))

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
