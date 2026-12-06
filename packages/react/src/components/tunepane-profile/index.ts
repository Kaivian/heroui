import type {ComponentProps} from "react";

import {
  TunepaneProfileActions,
  TunepaneProfileBody,
  TunepaneProfileFeed,
  TunepaneProfileNavigation,
  TunepaneProfileSidebar,
  TunepaneProfileToolbar,
} from "./layout";
import {TunepaneProfileRoot} from "./tunepane-profile";

export const TunepaneProfile = Object.assign(TunepaneProfileRoot, {
  Root: TunepaneProfileRoot,
  Toolbar: TunepaneProfileToolbar,
  Navigation: TunepaneProfileNavigation,
  Actions: TunepaneProfileActions,
  Body: TunepaneProfileBody,
  Feed: TunepaneProfileFeed,
  Sidebar: TunepaneProfileSidebar,
});
export type TunepaneProfile = {
  Props: ComponentProps<typeof TunepaneProfileRoot>;
  RootProps: ComponentProps<typeof TunepaneProfileRoot>;
  ToolbarProps: ComponentProps<typeof TunepaneProfileToolbar>;
  NavigationProps: ComponentProps<typeof TunepaneProfileNavigation>;
  ActionsProps: ComponentProps<typeof TunepaneProfileActions>;
  BodyProps: ComponentProps<typeof TunepaneProfileBody>;
  FeedProps: ComponentProps<typeof TunepaneProfileFeed>;
  SidebarProps: ComponentProps<typeof TunepaneProfileSidebar>;
};
export * from "./tunepane-profile";
export type {TunepaneProfileRootProps as TunepaneProfileProps} from "./tunepane-profile";
export {tunepaneProfileVariants, type TunepaneProfileVariants} from "@heroui/styles";
export {
  TunepaneProfileToolbar,
  type TunepaneProfileToolbarProps,
  TunepaneProfileNavigation,
  type TunepaneProfileNavigationProps,
  TunepaneProfileActions,
  type TunepaneProfileActionsProps,
  TunepaneProfileBody,
  type TunepaneProfileBodyProps,
  TunepaneProfileFeed,
  type TunepaneProfileFeedProps,
  TunepaneProfileSidebar,
  type TunepaneProfileSidebarProps,
  type TunepaneProfileClassNames,
} from "./layout";
export type {TunepaneProfileUser, TunepaneProfilePlan} from "./profile-data";
