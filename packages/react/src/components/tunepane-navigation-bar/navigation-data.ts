import type {ComponentType} from "react";

import {ChartNoAxesColumn, House, Library, Search} from "lucide-react";

import {
  TArtistStudio,
  TBenefits,
  TChord3D,
  TDistribute,
  TLikes,
  TProfile,
  TTracks,
  TWatermark3D,
  TWhoToFollow,
  TunepanePro,
} from "../tunepane-icons";

export interface TunepaneUser {
  avatarUrl?: string;
  credits?: number;
  name: string;
  slug: string;
}

export interface TunepaneMenuItem {
  icon?: ComponentType<{className?: string}>;
  id?: string;
  label: string;
}

export type TunepaneMenuGroup = readonly string[];

export interface TunepaneNavigationTab {
  icon?: ComponentType<{className?: string}>;
  id: string;
  /** Provide hrefs for route navigation and control activeTab from the current URL. */
  href?: string;
  isSearch?: boolean;
  mobileLabel?: string;
  mobileOnly?: boolean;
  label: string;
}

export interface TunepaneNowPlaying {
  isPlaying?: boolean;
  artist: string;
  artworkUrl: string;
  progress: number;
  title: string;
}

export const DEFAULT_TABS: readonly TunepaneNavigationTab[] = [
  {icon: House, id: "Discover", label: "Discover", mobileLabel: "Home"},
  {icon: ChartNoAxesColumn, id: "Chart", label: "Chart"},
  {icon: Search, id: "Search", isSearch: true, label: "Search", mobileOnly: true},
  {icon: Library, id: "Library", label: "Library"},
];

export const DEFAULT_UTILS_ITEMS: readonly TunepaneMenuItem[] = [
  {icon: TWatermark3D, label: "Watermark"},
  {icon: TChord3D, label: "Chord Analysis"},
];

export const DEFAULT_ACCOUNT_ITEMS: readonly TunepaneMenuItem[] = [
  {icon: TProfile, label: "Profile"},
  {icon: TArtistStudio, label: "Artist Studio"},
  {icon: TLikes, label: "Likes"},
  {icon: TWhoToFollow, label: "Who to follow"},
  {icon: TunepanePro, label: "Try Tunepane Pro"},
  {icon: TBenefits, label: "Benefits"},
  {icon: TTracks, label: "Tracks"},
  {icon: TDistribute, label: "Distribute"},
];

export const DEFAULT_MORE_GROUPS: readonly TunepaneMenuGroup[] = [
  ["About us", "Legal", "Copyright"],
  ["Mobile apps", "Artist Membership", "Newsroom", "Jobs", "Developers", "Tunepane Store"],
  ["Support", "Keyboard shortcuts"],
  ["Subscription", "Settings", "Sign out"],
];
