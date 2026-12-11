import type {TunepaneIconProps} from "@heroui/react";
import type {ComponentType} from "react";

import {TunepaneDjPro, TunepanePro, TunepaneProducer} from "@heroui/react";

export type TunePanePlan = "free" | "pro" | "dj-pro" | "producer";

export interface TunePaneProfileUser {
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  city?: string;
  country?: string;
  customBadge?: string | null;
  displayName: string;
  firstName?: string;
  lastName?: string;
  plan?: TunePanePlan;
}

function encodeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_TUNEPANE_AVATAR =
  "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg";

export const DEFAULT_TUNEPANE_BANNER = encodeSvgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320">
    <defs>
      <linearGradient id="wave" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="48%" stop-color="#7c3aed"/>
        <stop offset="100%" stop-color="#f97316"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="320" fill="url(#wave)"/>
    <circle cx="960" cy="80" r="180" fill="rgba(255,255,255,0.12)"/>
    <circle cx="240" cy="260" r="220" fill="rgba(0,0,0,0.18)"/>
  </svg>`,
);

export const MOCK_PROFILE_USER: TunePaneProfileUser = {
  avatarUrl: DEFAULT_TUNEPANE_AVATAR,
  bannerUrl: null,
  city: "Berlin",
  country: "Germany",
  customBadge: null,
  displayName: "Klangwerk",
  firstName: "Lukas",
  lastName: "Weber",
  plan: "pro",
};

export const EMPTY_PROFILE_USER: TunePaneProfileUser = {
  avatarUrl: null,
  bannerUrl: null,
  displayName: "Untitled Artist",
  plan: "free",
};

export const PLAN_LABELS: Record<Exclude<TunePanePlan, "free">, string> = {
  "dj-pro": "DJ Pro",
  pro: "Tunepane Pro",
  producer: "Producer",
};

export const PLAN_ICONS: Record<Exclude<TunePanePlan, "free">, ComponentType<TunepaneIconProps>> = {
  "dj-pro": TunepaneDjPro,
  pro: TunepanePro,
  producer: TunepaneProducer,
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();

  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}
