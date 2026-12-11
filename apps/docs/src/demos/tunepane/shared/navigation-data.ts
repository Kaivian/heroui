import type {ComponentType} from "react";

import {
  TArtistStudio,
  TBenefits,
  TDistribute,
  TLikes,
  TProfile,
  TTracks,
  TWhoToFollow,
  TunepanePro,
} from "@heroui/react";
import {ChartNoAxesColumn, Droplet, House, Library, Music, Search} from "lucide-react";

export interface TunePaneUser {
  avatarUrl?: string;
  credits?: number;
  name: string;
  slug: string;
}

export interface TunePaneMenuItem {
  icon?: ComponentType<{className?: string}>;
  id?: string;
  label: string;
}

export type TunePaneMenuGroup = readonly string[];

export type TunePaneMobileTab = "Home" | "Chart" | "Search" | "Library";

export interface TunePaneMobileTabItem {
  icon: ComponentType<{className?: string}>;
  id: TunePaneMobileTab;
  label: string;
}

export interface TunePaneNowPlaying {
  artist: string;
  artworkUrl: string;
  progress: number;
  title: string;
}

export const DEFAULT_TUNEPANE_USER: TunePaneUser = {
  avatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
  name: "Jane Doe",
  slug: "janedoe",
};

export const DEFAULT_DESKTOP_TABS = ["Discover", "Chart", "Library"] as const;

export const DEFAULT_MOBILE_TABS: readonly TunePaneMobileTabItem[] = [
  {icon: House, id: "Home", label: "Home"},
  {icon: ChartNoAxesColumn, id: "Chart", label: "Chart"},
  {icon: Search, id: "Search", label: "Search"},
  {icon: Library, id: "Library", label: "Library"},
];

export const DEFAULT_UTILS_ITEMS: readonly TunePaneMenuItem[] = [
  {icon: Droplet, label: "Watermark"},
  {icon: Music, label: "Chord Analysis"},
];

export const DEFAULT_ACCOUNT_ITEMS: readonly TunePaneMenuItem[] = [
  {icon: TProfile, label: "Profile"},
  {icon: TArtistStudio, label: "Artist Studio"},
  {icon: TLikes, label: "Likes"},
  {icon: TWhoToFollow, label: "Who to follow"},
  {icon: TunepanePro, label: "Try Tunepane Pro"},
  {icon: TBenefits, label: "Benefits"},
  {icon: TTracks, label: "Tracks"},
  {icon: TDistribute, label: "Distribute"},
];

export const DEFAULT_MORE_GROUPS: readonly TunePaneMenuGroup[] = [
  ["About us", "Legal", "Copyright"],
  ["Mobile apps", "Artist Membership", "Newsroom", "Jobs", "Developers", "Tunepane Store"],
  ["Support", "Keyboard shortcuts"],
  ["Subscription", "Settings", "Sign out"],
];
