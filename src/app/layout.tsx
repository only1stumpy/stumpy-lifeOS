import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "../components/ui/tokens.css";
import "../components/ui/theme-colors.css";
import "../components/ui/theme-dark.css";
import "./globals.css";
import { KeyboardAvoidance } from "./keyboard-avoidance";
import { LightModeSync } from "@/components/glass/light-mode-sync";
import { LIGHT_MODE_BOOT_SCRIPT } from "@/components/glass/light-mode";
import { ThemeSync } from "@/components/theme/theme-sync";
import { THEME_BOOT_SCRIPT } from "@/components/theme/theme";

export const metadata: Metadata = {
  title: "LifeOS",
  description: "Питание, финансы и тренировки в одном месте",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content",
  themeColor: "#f6f2ec", colorScheme: "light dark",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} /><script dangerouslySetInnerHTML={{ __html: LIGHT_MODE_BOOT_SCRIPT }} /></head><body><Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" /><KeyboardAvoidance /><LightModeSync /><ThemeSync />{children}</body></html>;
}
