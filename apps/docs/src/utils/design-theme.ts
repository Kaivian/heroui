import type {ThemeId} from "@/app/[lang]/themes/constants";

import {themeIds} from "@/app/[lang]/themes/constants";

export const DEFAULT_DESIGN_THEME: ThemeId = "default";
export const DESIGN_THEME_STORAGE_KEY = "heroui-docs-design-theme";
export const DESIGN_THEME_CHANGE_EVENT = "heroui-docs-design-theme-change";
export const VIBRANT_STORAGE_KEY = "heroui-docs-vibrant-palette";

const TUNEPANE_HOME_PATH = "/docs/react/components/button";
const HEROUI_HOME_PATH = "/docs/react/getting-started";

const TUNEPANE_DOCS_PATHS = new Set<string>([
  "/docs/react/components/button",
  "/docs/react/components/close-button",
  "/docs/react/components/search-field",
  "/docs/react/components/input-otp",
  "/docs/react/components/switch",
  "/docs/react/components/accordion",
  "/docs/react/components/tabs",
  "/docs/react/components/drawer",
  "/docs/react/components/modal",
  "/docs/react/components/popover",
  "/docs/react/components/dropdown",
  "/docs/react/components/progress-bar",
  "/docs/react/components/skeleton",
  "/docs/react/components/avatar",
  "/docs/react/components/typography",
  "/docs/react/components/code-block",
  "/docs/react/components/separator",
  "/docs/react/components/waveform",
  "/docs/react/layout/navigation-bar",
  "/docs/react/layout/sign-in-form",
  "/docs/react/icon/icon",
  "/docs/react/icon/3d-icon",
]);

const TUNEPANE_ONLY_DOCS_PATHS = new Set<string>([
  "/docs/react/components/waveform",
  "/docs/react/layout/navigation-bar",
  "/docs/react/layout/sign-in-form",
  "/docs/react/icon/icon",
  "/docs/react/icon/3d-icon",
]);

export function getThemeSwitchRedirect(
  pathname: string | null | undefined,
  targetTheme: ThemeId,
): string | null {
  if (!pathname) return null;

  const match = pathname.match(/^(\/(?:en|cn))?(\/docs(?:\/.*)?)$/);

  if (!match) return null;

  const localePrefix = match[1] ?? "";
  const normalizedPath = match[2]!.replace(/\/+$/, "") || "/docs";

  if (targetTheme === "tunepane") {
    return TUNEPANE_DOCS_PATHS.has(normalizedPath) ? null : `${localePrefix}${TUNEPANE_HOME_PATH}`;
  }

  return TUNEPANE_ONLY_DOCS_PATHS.has(normalizedPath) ? `${localePrefix}${HEROUI_HOME_PATH}` : null;
}

export function isDesignThemeId(value: string | null | undefined): value is ThemeId {
  return themeIds.includes(value as ThemeId);
}

export function getStoredDesignTheme(): ThemeId {
  if (typeof window === "undefined") {
    return DEFAULT_DESIGN_THEME;
  }

  const stored = window.localStorage.getItem(DESIGN_THEME_STORAGE_KEY);

  return isDesignThemeId(stored) ? stored : DEFAULT_DESIGN_THEME;
}

export function notifyDesignThemeChange(themeId: ThemeId) {
  window.dispatchEvent(
    new CustomEvent(DESIGN_THEME_CHANGE_EVENT, {
      detail: {themeId},
    }),
  );
}

export function setStoredDesignTheme(themeId: ThemeId) {
  const root = document.documentElement;

  window.localStorage.setItem(DESIGN_THEME_STORAGE_KEY, themeId);

  if (themeId === DEFAULT_DESIGN_THEME) {
    root.removeAttribute("data-design-theme");
  } else {
    root.setAttribute("data-design-theme", themeId);
  }

  document.getElementById("design-theme-css-link")?.remove();
  notifyDesignThemeChange(themeId);
}

export function setStoredVibrantPalette(enabled: boolean) {
  const root = document.documentElement;

  window.localStorage.setItem(VIBRANT_STORAGE_KEY, String(enabled));

  if (enabled) {
    root.setAttribute("data-vibrant-palette", "true");
  } else {
    root.removeAttribute("data-vibrant-palette");
  }

  notifyDesignThemeChange(getStoredDesignTheme());
}
