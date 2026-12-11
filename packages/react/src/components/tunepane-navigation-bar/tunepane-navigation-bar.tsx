"use client";

import type {TunepaneNavigationBarProps} from "./navigation-types";

import {tunepaneNavigationBarVariants} from "@heroui/styles";
import {useState} from "react";

import {useMediaQuery} from "../../hooks/use-media-query";

import {DesktopNavigation} from "./desktop-navigation";
import {MobileNavigation} from "./mobile-navigation";
import {
  DEFAULT_ACCOUNT_ITEMS,
  DEFAULT_MORE_GROUPS,
  DEFAULT_TABS,
  DEFAULT_UTILS_ITEMS,
} from "./navigation-data";

export function TunepaneNavigationBarRoot({
  accountItems = DEFAULT_ACCOUNT_ITEMS,
  activeTab,
  children,
  className,
  classNames,
  defaultActiveTab,
  layout = "auto",
  logo,
  messages,
  mobileQuery = "(width < 48rem)",
  moreGroups = DEFAULT_MORE_GROUPS,
  notifications,
  nowPlaying,
  onAction,
  onInboxOpen,
  onSearch,
  onSignIn,
  onTabChange,
  portalContainer,
  ref,
  guestUpload,
  renderInbox,
  searchField,
  searchPlaceholder,
  user,
  signedIn = !!user,
  signingIn = false,
  tabs = DEFAULT_TABS,
  unreadMessages,
  unreadNotifications,
  utilsItems = DEFAULT_UTILS_ITEMS,
  ...domProps
}: TunepaneNavigationBarProps) {
  const matchesMobile = useMediaQuery(mobileQuery, {initializeWithValue: false});
  const mobile = layout === "mobile" || (layout === "auto" && matchesMobile);
  const [selection, setSelection] = useState(defaultActiveTab);
  const visibleTabs = mobile ? tabs : tabs.filter((tab) => !tab.mobileOnly);
  const requested = activeTab ?? selection;
  const selected =
    visibleTabs.every((tab) => tab.href) && activeTab !== undefined
      ? activeTab
      : (visibleTabs.find((tab) => tab.id === requested)?.id ?? visibleTabs[0]?.id ?? "");
  const selectTab = (id: string) => {
    if (activeTab === undefined) setSelection(id);
    onTabChange?.(id);
    onAction?.(id);
  };
  const content = typeof children === "function" ? children(selected) : children;
  const handleSearch = (value: string) => {
    const query = value.trim();

    if (query) onSearch?.(query);
  };
  const visibleGroups = signedIn
    ? moreGroups
    : moreGroups
        .map((group) => group.filter((item) => item !== "Sign out"))
        .filter((group) => group.length > 0);
  const viewProps = {
    accountItems,
    activeTab: selected,
    classNames,
    logo,
    messages,
    moreGroups: visibleGroups,
    notifications,
    onAction,
    onInboxOpen,
    onSearch: handleSearch,
    onSignIn,
    portalContainer,
    guestUpload,
    renderInbox,
    searchField,
    searchPlaceholder,
    unreadMessages,
    unreadNotifications,
    selectTab,
    signedIn,
    signingIn,
    tabs: visibleTabs,
    user,
    utilsItems,
  };

  return (
    <div
      {...domProps}
      ref={ref}
      className={tunepaneNavigationBarVariants({className, layout: mobile ? "mobile" : "desktop"})}
      data-layout={mobile ? "mobile" : "desktop"}
      data-slot="tunepane-navigation-bar"
      data-standalone={children == null || undefined}
    >
      {mobile ? (
        <MobileNavigation
          {...viewProps}
          nowPlaying={nowPlaying}
          unreadMessages={unreadMessages}
          unreadNotifications={unreadNotifications}
        >
          {content}
        </MobileNavigation>
      ) : (
        <>
          <DesktopNavigation {...viewProps} />
          {content}
        </>
      )}
    </div>
  );
}
TunepaneNavigationBarRoot.displayName = "HeroUI.TunepaneNavigationBar";
