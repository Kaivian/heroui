import type {TunepaneMessagesPanelProps, TunepaneNotificationsPanelProps} from "./inbox-panels";
import type {
  TunepaneMenuGroup,
  TunepaneMenuItem,
  TunepaneNavigationTab,
  TunepaneNowPlaying,
  TunepaneUser,
} from "./navigation-data";
import type {ComponentPropsWithRef, ReactNode} from "react";

export type TunepaneNavigationClassNames = Partial<
  Record<"bar" | "header" | "bottomBar" | "content" | "inbox", string>
>;

interface NavigationOptions {
  classNames?: TunepaneNavigationClassNames;
  /** Called when a user opens an inbox panel, for example to fetch its data. */
  onInboxOpen?: (panel: "messages" | "notifications") => void;
  accountItems?: readonly TunepaneMenuItem[];
  logo?: ReactNode;
  messages?: Omit<TunepaneMessagesPanelProps, "embedded" | "onAction">;
  moreGroups?: readonly TunepaneMenuGroup[];
  notifications?: Omit<TunepaneNotificationsPanelProps, "embedded" | "onAction">;
  nowPlaying?: TunepaneNowPlaying;
  onAction?: (action: string) => void;
  onSearch?: (query: string) => void;
  onSignIn?: () => void;
  portalContainer?: Element | null;
  /** Replaces the search field, including in the mobile Search section. */
  searchField?: ReactNode;
  /** Renders application inbox content inside the existing popover or drawer. */
  renderInbox?: (panel: "messages" | "notifications", close: () => void) => ReactNode;
  /** Exposes the upload action before sign-in, for apps with a public upload route. */
  guestUpload?: boolean;
  searchPlaceholder?: string;
  signingIn?: boolean;
  signedIn?: boolean;
  tabs?: readonly TunepaneNavigationTab[];
  unreadMessages?: number;
  unreadNotifications?: number;
  user?: TunepaneUser;
  utilsItems?: readonly TunepaneMenuItem[];
}

export interface TunepaneNavigationBarProps
  extends NavigationOptions, Omit<ComponentPropsWithRef<"div">, "children" | "onSearch"> {
  activeTab?: string;
  defaultActiveTab?: string;
  onTabChange?: (tab: string) => void;
  children?: ReactNode | ((tab: string) => ReactNode);
  /** Override the automatic layout for embedded previews. */
  layout?: "auto" | "desktop" | "mobile";
  /** The mobile layout is used when this media query matches. */
  mobileQuery?: string;
}

export interface NavigationViewProps extends NavigationOptions {
  accountItems: readonly TunepaneMenuItem[];
  activeTab: string;
  children?: ReactNode;
  moreGroups: readonly TunepaneMenuGroup[];
  signedIn: boolean;
  signingIn: boolean;
  tabs: readonly TunepaneNavigationTab[];
  selectTab: (id: string) => void;
  utilsItems: readonly TunepaneMenuItem[];
}
