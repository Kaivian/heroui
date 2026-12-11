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

export function TunepaneUserAvatar({className, size = "sm", user}: TunepaneUserAvatarProps) {
  return (
    <Avatar className={cn("tunepane-navigation-bar__avatar", className)} size={size}>
      {user?.avatarUrl ? <Avatar.Image alt="" src={user.avatarUrl} /> : null}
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
