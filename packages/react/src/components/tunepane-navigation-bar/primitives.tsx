"use client";

import type {TunepaneUser} from "./navigation-data";
import type {AvatarProps} from "../avatar";

import {LogIn} from "lucide-react";
import {cn} from "tailwind-variants";

import {Avatar} from "../avatar";
import {LoadingButton} from "../button";

export interface TunepaneUserAvatarProps {
  className?: string;
  size?: AvatarProps["size"];
  user?: Pick<TunepaneUser, "avatarUrl" | "name">;
}

// Request the provider's high-resolution photo before the browser scales it to the avatar.
function navigationAvatarSource(source: string) {
  const url = URL.canParse(source) ? new URL(source) : null;

  if (!url || url.protocol !== "https:" || !/^lh[0-9]+\.googleusercontent\.com$/.test(url.hostname))
    return source;

  const enlarge = (match: string, size: string) =>
    Number(size) < 512 ? match.replace(size, "512") : match;

  url.pathname = url.pathname
    .replace(/=s(\d+)(?=-|$)/, enlarge)
    .replace(/\/s(\d+)(?=[-/])/, enlarge);
  const size = url.searchParams.get("sz");

  if (size && /^\d+$/.test(size) && Number(size) < 512) url.searchParams.set("sz", "512");

  return url.href;
}

export function TunepaneUserAvatar({className, size = "sm", user}: TunepaneUserAvatarProps) {
  return (
    <Avatar className={cn("tunepane-navigation-bar__avatar", className)} size={size}>
      {user?.avatarUrl ? (
        <Avatar.Image alt="" src={navigationAvatarSource(user.avatarUrl)} />
      ) : null}
      <Avatar.Fallback>{user?.name.trim().charAt(0) || "?"}</Avatar.Fallback>
    </Avatar>
  );
}

export interface AccountHeaderProps {
  className?: string;
  user?: TunepaneUser;
}

export function AccountHeader({className, user}: AccountHeaderProps) {
  if (!user) return null;

  return (
    <div className={cn("tunepane-navigation-bar__account-identity", className)}>
      <TunepaneUserAvatar user={user} />
      <div className="tunepane-navigation-bar__identity">
        <span className="tunepane-navigation-bar__name">{user.name}</span>
        <span className="tunepane-navigation-bar__slug">@{user.slug}</span>
      </div>
    </div>
  );
}

export interface SignInActionProps {
  onComplete: () => void;
  onSignIn?: () => void;
  signedIn: boolean;
  signingIn: boolean;
}

export function SignInAction({onComplete, onSignIn, signedIn, signingIn}: SignInActionProps) {
  return (
    <LoadingButton
      aria-label="Sign in"
      className={!signingIn && !signedIn ? "tunepane-navigation-bar__sign-in" : undefined}
      icon={<LogIn />}
      indicator="stroke"
      isPending={signingIn || signedIn}
      labels={{done: "Signed in", idle: "Sign in", loading: "Signing in"}}
      state={signedIn ? "done" : signingIn ? "loading" : "idle"}
      onDoneAnimationComplete={onComplete}
      onPress={onSignIn}
    />
  );
}
