"use client";

import type {ThemeId} from "@/app/[lang]/themes/constants";
import type {Route} from "next";

import {usePathname, useRouter} from "next/navigation";
import {useCallback, useEffect, useMemo, useState} from "react";

import {themeValuesById, themes} from "@/app/[lang]/themes/constants";
import {
  DESIGN_THEME_CHANGE_EVENT,
  VIBRANT_STORAGE_KEY,
  getStoredDesignTheme,
  getThemeSwitchRedirect,
  isDesignThemeId,
  setStoredDesignTheme,
  setStoredVibrantPalette,
} from "@/utils/design-theme";

export type DesignThemeOption = (typeof themes)[number];

export const DESIGN_THEMES = themes;

/**
 * Design theme state shared by the theme pickers.
 *
 * `DesignThemeScript` applies the stored theme and vibrant palette to `<html>`
 * before first paint; mounting this hook applies them again and keeps the
 * pickers in sync.
 */
export function useDesignTheme() {
  const [active, setActive] = useState<ThemeId>("default");
  const [vibrant, setVibrant] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const stored = getStoredDesignTheme();

    if (stored !== "default") setStoredDesignTheme(stored);
    if (localStorage.getItem(VIBRANT_STORAGE_KEY) === "true") setStoredVibrantPalette(true);

    const sync = () => {
      setActive(getStoredDesignTheme());
      setVibrant(localStorage.getItem(VIBRANT_STORAGE_KEY) === "true");
    };

    sync();
    window.addEventListener(DESIGN_THEME_CHANGE_EVENT, sync);

    return () => window.removeEventListener(DESIGN_THEME_CHANGE_EVENT, sync);
  }, []);

  const selectTheme = useCallback(
    (id: string) => {
      if (!isDesignThemeId(id)) return;
      setStoredDesignTheme(id);
      const redirectPath = getThemeSwitchRedirect(pathname, id);

      if (redirectPath) {
        router.push(redirectPath as Route);
      }
    },
    [pathname, router],
  );

  const setVibrantPalette = useCallback((enabled: boolean) => {
    setStoredVibrantPalette(enabled);
  }, []);

  /** Theme builder URL seeded with the active theme's values. */
  const builderHref = useMemo(() => {
    const values = themeValuesById[active];

    if (!values) return "/themes";

    const params = new URLSearchParams({
      chroma: String(values.chroma),
      hue: String(values.hue),
      lightness: String(values.lightness),
    });

    return `/themes?${params.toString()}`;
  }, [active]);

  const current = DESIGN_THEMES.find((theme) => theme.id === active) ?? DESIGN_THEMES[0]!;

  return {active, builderHref, current, selectTheme, setVibrantPalette, vibrant};
}
