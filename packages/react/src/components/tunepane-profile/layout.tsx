"use client";

import type {ComponentPropsWithRef} from "react";

import {tunepaneProfileVariants} from "@heroui/styles";
import {use} from "react";

import {ProfileClasses} from "./context";

export type {TunepaneProfileClassNames} from "./context";
const slots = tunepaneProfileVariants();

export type TunepaneProfileToolbarProps = ComponentPropsWithRef<"div">;
export function TunepaneProfileToolbar({className, ...props}: TunepaneProfileToolbarProps) {
  const classes = use(ProfileClasses);

  return (
    <div
      {...props}
      className={slots.toolbar({className: [classes.toolbar, className]})}
      data-slot="tunepane-profile-toolbar"
    />
  );
}
TunepaneProfileToolbar.displayName = "HeroUI.TunepaneProfile.Toolbar";
export type TunepaneProfileNavigationProps = ComponentPropsWithRef<"nav">;
export function TunepaneProfileNavigation({className, ...props}: TunepaneProfileNavigationProps) {
  const classes = use(ProfileClasses);

  return (
    <nav
      {...props}
      className={slots.navigation({className: [classes.navigation, className]})}
      data-slot="tunepane-profile-navigation"
    />
  );
}
TunepaneProfileNavigation.displayName = "HeroUI.TunepaneProfile.Navigation";
export type TunepaneProfileActionsProps = ComponentPropsWithRef<"div">;
export function TunepaneProfileActions({className, ...props}: TunepaneProfileActionsProps) {
  const classes = use(ProfileClasses);

  return (
    <div
      {...props}
      className={slots.actions({className: [classes.actions, className]})}
      data-slot="tunepane-profile-actions"
    />
  );
}
TunepaneProfileActions.displayName = "HeroUI.TunepaneProfile.Actions";
export type TunepaneProfileBodyProps = ComponentPropsWithRef<"div">;
export function TunepaneProfileBody({className, ...props}: TunepaneProfileBodyProps) {
  const classes = use(ProfileClasses);

  return (
    <div
      {...props}
      className={slots.body({className: [classes.body, className]})}
      data-slot="tunepane-profile-body"
    />
  );
}
TunepaneProfileBody.displayName = "HeroUI.TunepaneProfile.Body";
export type TunepaneProfileFeedProps = ComponentPropsWithRef<"div">;
export function TunepaneProfileFeed({className, ...props}: TunepaneProfileFeedProps) {
  const classes = use(ProfileClasses);

  return (
    <div
      {...props}
      className={slots.feed({className: [classes.feed, className]})}
      data-slot="tunepane-profile-feed"
    />
  );
}
TunepaneProfileFeed.displayName = "HeroUI.TunepaneProfile.Feed";
export type TunepaneProfileSidebarProps = ComponentPropsWithRef<"aside">;
export function TunepaneProfileSidebar({className, ...props}: TunepaneProfileSidebarProps) {
  const classes = use(ProfileClasses);

  return (
    <aside
      {...props}
      className={slots.sidebar({className: [classes.sidebar, className]})}
      data-slot="tunepane-profile-sidebar"
    />
  );
}
TunepaneProfileSidebar.displayName = "HeroUI.TunepaneProfile.Sidebar";
