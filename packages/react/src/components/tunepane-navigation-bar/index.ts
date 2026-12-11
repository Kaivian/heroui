import type {TunepaneNavigationBarProps} from "./navigation-types";

import {TunepaneNavigationBarRoot} from "./tunepane-navigation-bar";

export const TunepaneNavigationBar = Object.assign(TunepaneNavigationBarRoot, {
  Root: TunepaneNavigationBarRoot,
});
export type TunepaneNavigationBar = {
  Props: TunepaneNavigationBarProps;
  RootProps: TunepaneNavigationBarProps;
};
export {TunepaneNavigationBarRoot};
export type {
  TunepaneNavigationClassNames,
  TunepaneNavigationBarProps,
  TunepaneNavigationBarProps as TunepaneNavigationBarRootProps,
} from "./navigation-types";
export type {
  TunepaneUser,
  TunepaneMenuItem,
  TunepaneMenuGroup,
  TunepaneNavigationTab,
  TunepaneNowPlaying,
} from "./navigation-data";
export type {TunepaneNotificationItem, TunepaneMessageItem} from "./inbox-data";
export {tunepaneNavigationBarVariants, type TunepaneNavigationBarVariants} from "@heroui/styles";
