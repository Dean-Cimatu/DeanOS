import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import './index.css'
import { useSystemStore } from './store/systemStore'

// The logged-in profile is a data attribute on <html>; tokens.css swaps the
// palette from it. With nobody logged in, the neutral base applies.
const applyProfile = (profile: string | null) => {
  if (profile) document.documentElement.dataset.theme = profile
  else delete document.documentElement.dataset.theme
}
applyProfile(useSystemStore.getState().profile)
useSystemStore.subscribe(s => applyProfile(s.profile))

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
