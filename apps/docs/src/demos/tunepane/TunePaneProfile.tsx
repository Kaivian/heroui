"use client";

import type {TunepaneProfileUser as TunePaneProfileUser} from "@heroui/react";

import {TunepaneProfile} from "@heroui/react";
import {useEffect, useState} from "react";

import {EMPTY_PROFILE_USER, MOCK_PROFILE_USER} from "./shared/profile-data";

export {DEFAULT_TUNEPANE_AVATAR, DEFAULT_TUNEPANE_BANNER} from "./shared/profile-data";
export type {
  TunepaneProfilePlan as TunePanePlan,
  TunepaneProfileUser as TunePaneProfileUser,
} from "@heroui/react";
export interface TunePaneProfileProps {
  editable?: boolean;
  maxBadgeLength?: number;
  mockData?: boolean;
  onAction?: (action: string) => void;
  onAvatarChange?: (url: string | null) => void;
  onBannerChange?: (url: string | null) => void;
  onCustomBadgeChange?: (badge: string | null) => void;
  user?: TunePaneProfileUser;
}

function usePreview(original?: string | null, onChange?: (url: string | null) => void) {
  const [override, setOverride] = useState<string | null>();

  useEffect(
    () => () => {
      if (override) URL.revokeObjectURL(override);
    },
    [override],
  );
  function change(file: File | null) {
    const next = file ? URL.createObjectURL(file) : null;

    setOverride(next);
    onChange?.(next);
  }

  return [override === undefined ? original : override, change] as const;
}

export function TunePaneProfile({mockData = true, user, ...props}: TunePaneProfileProps) {
  const initial = user ?? (mockData ? MOCK_PROFILE_USER : EMPTY_PROFILE_USER);

  return <Demo key={JSON.stringify(initial)} user={initial} {...props} />;
}
function Demo({
  editable = true,
  maxBadgeLength,
  onAction,
  onAvatarChange,
  onBannerChange,
  onCustomBadgeChange,
  user,
}: TunePaneProfileProps & {user: TunePaneProfileUser}) {
  const [avatarUrl, setAvatar] = usePreview(user.avatarUrl, onAvatarChange);
  const [bannerUrl, setBanner] = usePreview(user.bannerUrl, onBannerChange);
  const [customBadge, setBadge] = useState(user.customBadge);

  return (
    <TunepaneProfile
      editable={editable}
      maxBadgeLength={maxBadgeLength}
      user={{...user, avatarUrl, bannerUrl, customBadge}}
      onAvatarChange={(file) => {
        setAvatar(file);
        onAction?.(file ? "Update avatar image" : "Delete avatar image");
      }}
      onBannerChange={(file) => {
        setBanner(file);
        onAction?.(file ? "Update banner image" : "Delete banner image");
      }}
      onCustomBadgeChange={(value) => {
        setBadge(value);
        onCustomBadgeChange?.(value);
        onAction?.(value ? "Update badge: " + value : "Reset badge");
      }}
    />
  );
}
