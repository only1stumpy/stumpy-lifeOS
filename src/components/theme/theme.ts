"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Colour theme of the Mini App. A display preference of this device (localStorage), like the light look.
 * Auto follows Telegram: its colour scheme (from the launch parameters and the themeChanged event), then the OS setting.
 */
export type ThemePreference = "auto" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_PREFERENCES: readonly ThemePreference[] = ["auto", "light", "dark"];
export const THEME_ATTRIBUTE = "data-theme";
export const THEME_KEY = "lifeos:theme";

/** Page backdrop per theme; also what Telegram's header, bottom bar and background are painted with. */
export const PAPER_COLORS: Record<ResolvedTheme, string> = { light: "#f6f2ec", dark: "#161014" };

type TelegramTheme = { colorScheme?: string; themeParams?: { bg_color?: string }; onEvent?(name: string, handler: () => void): void; offEvent?(name: string, handler: () => void): void };

function telegram(): TelegramTheme | undefined {
  return (window as unknown as { Telegram?: { WebApp?: TelegramTheme } }).Telegram?.WebApp;
}

/** Luminance of a "#rrggbb" colour in 0..1 (rough, only for light/dark). */
export function isDarkColor(hex: string): boolean {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return false;
  const value = parseInt(match[1], 16);
  const luminance = (0.2126 * ((value >> 16) & 255) + 0.7152 * ((value >> 8) & 255) + 0.0722 * (value & 255)) / 255;
  return luminance < 0.5;
}

/** Pure decision: manual choice > Telegram colour scheme > OS setting. */
export function resolveTheme(input: { preference: ThemePreference; telegramScheme: string | null; osDark: boolean }): ResolvedTheme {
  if (input.preference === "light" || input.preference === "dark") return input.preference;
  if (input.telegramScheme === "dark") return "dark";
  if (input.telegramScheme === "light") return "light";
  return input.osDark ? "dark" : "light";
}

const listeners = new Set<() => void>();
let cachedPreference: ThemePreference | null = null;

function readStorage(): string | null {
  try { return window.localStorage.getItem(THEME_KEY); } catch { return null; }
}

function readPreference(): ThemePreference {
  if (cachedPreference) return cachedPreference;
  const stored = readStorage();
  cachedPreference = stored === "light" || stored === "dark" ? stored : "auto";
  return cachedPreference;
}

export function setThemePreference(preference: ThemePreference): void {
  cachedPreference = preference;
  try {
    if (preference === "auto") window.localStorage.removeItem(THEME_KEY);
    else window.localStorage.setItem(THEME_KEY, preference);
  } catch { /* the choice then lasts until the page is closed */ }
  listeners.forEach((listener) => listener());
}

function currentTelegramScheme(): string | null {
  const webApp = telegram();
  if (!webApp) return null;
  if (webApp.colorScheme === "dark" || webApp.colorScheme === "light") return webApp.colorScheme;
  const bg = webApp.themeParams?.bg_color;
  return bg ? (isDarkColor(bg) ? "dark" : "light") : null;
}

function osDark(): boolean {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

function currentResolved(): ResolvedTheme {
  return resolveTheme({ preference: readPreference(), telegramScheme: currentTelegramScheme(), osDark: osDark() });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const query = window.matchMedia?.("(prefers-color-scheme: dark)");
  query?.addEventListener("change", listener);
  const webApp = telegram();
  webApp?.onEvent?.("themeChanged", listener);
  return () => {
    listeners.delete(listener);
    query?.removeEventListener("change", listener);
    webApp?.offEvent?.("themeChanged", listener);
  };
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, readPreference, () => "auto");
}

/** The theme in effect right now. */
export function useResolvedTheme(): ResolvedTheme {
  return useSyncExternalStore(subscribe, currentResolved, () => "light");
}

/** Colour that the page and Telegram's own bars should have for the theme in effect (used where only a one-off call is possible). */
export function currentPaperColor(): string {
  return PAPER_COLORS[currentResolved()];
}

type TelegramChrome = { setHeaderColor?(color: string): void; setBackgroundColor?(color: string): void; setBottomBarColor?(color: string): void };

/** Mirrors the theme onto <html>, the browser meta colour and Telegram's header, background and bottom bar. */
export function useThemeEffects(): void {
  const resolved = useResolvedTheme();
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute(THEME_ATTRIBUTE, resolved);
    const paper = PAPER_COLORS[resolved];
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", paper);
    const chrome = (window as unknown as { Telegram?: { WebApp?: TelegramChrome } }).Telegram?.WebApp;
    try {
      chrome?.setHeaderColor?.(paper);
      chrome?.setBackgroundColor?.(paper);
      chrome?.setBottomBarColor?.(paper);
    } catch { /* older Telegram clients lack some of the calls */ }
  }, [resolved]);
}

/**
 * Runs in <head> before the first paint, so the right theme applies from the first frame (no light flash in a dark chat).
 * Same order as resolveTheme; Telegram's scheme is read from the launch hash (tgWebAppThemeParams), the SDK is not loaded yet.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var p=window.localStorage.getItem(${JSON.stringify(THEME_KEY)}),t;if(p==="dark"||p==="light"){t=p}else{var h=/[#&]tgWebAppThemeParams=([^&]*)/.exec(window.location.hash),bg=null;if(h){try{bg=JSON.parse(decodeURIComponent(h[1])).bg_color}catch(e){}}if(bg&&/^#?[0-9a-f]{6}$/i.test(bg)){var v=parseInt(bg.replace("#",""),16),l=(0.2126*((v>>16)&255)+0.7152*((v>>8)&255)+0.0722*(v&255))/255;t=l<0.5?"dark":"light"}else{t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}}document.documentElement.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)},t)}catch(e){}})();`;
