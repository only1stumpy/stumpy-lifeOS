"use client";

import { useThemeEffects } from "./theme";

/** Mounted once at the root: keeps <html data-theme>, the browser colour and Telegram's bars in step with the theme. */
export function ThemeSync() {
  useThemeEffects();
  return null;
}
