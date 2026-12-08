"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "xiomics-theme";
const THEME_EVENT = "xiomics-theme-change";

type Theme = "dark" | "light";

// Browsers can refuse storage access (private modes, blocked site data), and then even touching
// `window.localStorage` throws. The theme has to keep working for the current visit in that case.
function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "dark" || stored === "light" ? stored : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(theme: Theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage is unavailable: the choice still applies until the page is closed.
  }
}

function getPreferredTheme(): Theme {
  return (
    readStoredTheme() ??
    (window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark")
  );
}

// The single theme-color tag. It is owned by this code and by the inline script in app/layout.tsx; React does
// not manage it, so it is never duplicated or replaced when pages hydrate or change.
function setThemeColor(theme: Theme) {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = theme === "light" ? "#F4F7F9" : "#010C2D";
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  writeStoredTheme(theme);
  setThemeColor(theme);
  window.dispatchEvent(new Event(THEME_EVENT));
}

function subscribe(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const next: Theme =
      event.newValue === "light" || event.newValue === "dark"
        ? event.newValue
        : getPreferredTheme();
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    setThemeColor(next);
    callback();
  };

  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", onStorage);

  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerSnapshot(): Theme {
  return "dark";
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isLight = theme === "light";

  const toggle = () => {
    applyTheme(isLight ? "dark" : "light");
  };

  return (
    <button
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      aria-pressed={isLight}
      className={cn("theme-toggle", className)}
      data-cursor="VIEW"
      onClick={toggle}
      title={isLight ? "Switch to dark theme" : "Switch to light theme"}
      type="button"
    >
      {isLight ? (
        <Sun aria-hidden="true" strokeWidth={1.7} />
      ) : (
        <Moon aria-hidden="true" strokeWidth={1.7} />
      )}
    </button>
  );
}
