"use client";

import type {TunePaneUser} from "./navigation-data";
import type {AvatarProps, DropdownPopoverProps} from "@heroui/react";

import {Avatar, Button, Dropdown, Label, LoadingButton, Separator} from "@heroui/react";
import {Camera, LogIn, Trash2, Upload} from "lucide-react";
import {useCallback, useEffect, useState} from "react";
import {cn} from "tailwind-variants";

export interface TunePaneUserAvatarProps {
  className?: string;
  size?: AvatarProps["size"];
  user: Pick<TunePaneUser, "avatarUrl" | "name">;
}

export function TunePaneUserAvatar({className, size = "sm", user}: TunePaneUserAvatarProps) {
  return (
    <Avatar className={cn("rounded-full [--avatar-radius:9999px]", className)} size={size}>
      {user.avatarUrl ? <Avatar.Image alt="" src={user.avatarUrl} /> : null}
      <Avatar.Fallback>{user.name.trim().charAt(0)}</Avatar.Fallback>
    </Avatar>
  );
}

export interface AccountHeaderProps {
  className?: string;
  user: Pick<TunePaneUser, "avatarUrl" | "name" | "slug">;
}

export function AccountHeader({className, user}: AccountHeaderProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <TunePaneUserAvatar user={user} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold text-foreground">{user.name}</span>
        <span className="truncate text-xs text-muted">@{user.slug}</span>
      </div>
    </div>
  );
}

export function useSignInReveal(signedIn: boolean) {
  const [revealed, setRevealed] = useState(signedIn);

  useEffect(() => {
    if (!signedIn) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRevealed(false);
    }
  }, [signedIn]);

  const revealAccount = useCallback(() => {
    setRevealed(true);
  }, []);

  return {revealAccount, showAccount: signedIn && revealed};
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
      className={!signingIn && !signedIn ? "w-26" : undefined}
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

export interface ImageActionMenuProps {
  ariaLabel: string;
  isOpen: boolean;
  onDelete: () => void;
  onOpenChange: (isOpen: boolean) => void;
  onReplace: () => void;
  placement?: DropdownPopoverProps["placement"];
}

export function ImageActionMenu({
  ariaLabel,
  isOpen,
  onDelete,
  onOpenChange,
  onReplace,
  placement = "bottom",
}: ImageActionMenuProps) {
  return (
    <Dropdown isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button size="sm" variant="secondary">
        <Camera className="size-3.5" />
        Update image
      </Button>
      <Dropdown.Popover placement={placement}>
        <Dropdown.Menu
          aria-label={ariaLabel}
          onAction={(key) => {
            if (key === "replace") {
              onReplace();
            } else if (key === "delete") {
              onDelete();
            }
          }}
        >
          <Dropdown.Item id="replace" textValue="Replace image">
            <Upload className="size-4 shrink-0 text-muted" />
            <Label>Replace image</Label>
          </Dropdown.Item>
          <Separator variant="secondary" />
          <Dropdown.Item id="delete" textValue="Delete image" variant="danger">
            <Trash2 className="size-4 shrink-0" />
            <Label>Delete image</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
