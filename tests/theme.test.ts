import assert from "node:assert/strict";
import test from "node:test";
import { isDarkColor, resolveTheme, THEME_BOOT_SCRIPT } from "@/components/theme/theme";

test("тема: ручной выбор сильнее Telegram и ОС, «Авто» идёт за Telegram, потом за ОС", () => {
  assert.equal(resolveTheme({ preference: "dark", telegramScheme: "light", osDark: false }), "dark");
  assert.equal(resolveTheme({ preference: "light", telegramScheme: "dark", osDark: true }), "light");
  assert.equal(resolveTheme({ preference: "auto", telegramScheme: "dark", osDark: false }), "dark");
  assert.equal(resolveTheme({ preference: "auto", telegramScheme: "light", osDark: true }), "light");
  assert.equal(resolveTheme({ preference: "auto", telegramScheme: null, osDark: true }), "dark");
  assert.equal(resolveTheme({ preference: "auto", telegramScheme: null, osDark: false }), "light");
});

test("тема: тёмный фон Telegram определяется по яркости, мусор считается светлым", () => {
  assert.equal(isDarkColor("#17212b"), true);
  assert.equal(isDarkColor("#ffffff"), false);
  assert.equal(isDarkColor("#f6f2ec"), false);
  assert.equal(isDarkColor("не цвет"), false);
});

test("тема: скрипт до первой отрисовки собирается без ошибок и читает выбор и параметры Telegram", () => {
  assert.doesNotThrow(() => new Function(THEME_BOOT_SCRIPT));
  assert.match(THEME_BOOT_SCRIPT, /lifeos:theme/);
  assert.match(THEME_BOOT_SCRIPT, /tgWebAppThemeParams/);
});
