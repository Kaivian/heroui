"use client";

import type {
  TunePaneMenuGroup,
  TunePaneMenuItem,
  TunePaneMobileTab,
  TunePaneMobileTabItem,
  TunePaneNowPlaying,
  TunePaneUser,
} from "./shared/navigation-data";
import type {Key, ReactNode} from "react";

import {
  Badge,
  Button,
  Drawer,
  Label,
  ListBox,
  ProgressBar,
  SearchField,
  Separator,
  TunepaneCredit,
  TunepaneLogo,
} from "@heroui/react";
import {Bell, Ellipsis, Mail, Pause, Play, Plus, Upload, Wrench} from "lucide-react";
import {AnimatePresence, motion, useReducedMotion} from "motion/react";
import {Fragment, useCallback, useEffect, useMemo, useState} from "react";

import {
  DEFAULT_ACCOUNT_ITEMS,
  DEFAULT_MOBILE_TABS,
  DEFAULT_MORE_GROUPS,
  DEFAULT_TUNEPANE_USER,
  DEFAULT_UTILS_ITEMS,
} from "./shared/navigation-data";
import {
  AccountHeader,
  SignInAction,
  TunePaneUserAvatar,
  useSignInReveal,
} from "./shared/primitives";
import {TunePaneMessagesPanel, TunePaneNotificationsPanel} from "./TunePaneInboxPanels";

export type {
  TunePaneMenuGroup,
  TunePaneMenuItem,
  TunePaneMobileTab,
  TunePaneMobileTabItem,
  TunePaneNowPlaying,
  TunePaneUser,
} from "./shared/navigation-data";

type SheetId = "account" | "messages" | "more" | "notifications" | "utils";

const SHEET_TITLES: Record<SheetId, string> = {
  account: "Account",
  messages: "Messages",
  more: "More",
  notifications: "Notifications",
  utils: "Utils",
};

export interface TunePaneMobileNavigationProps {
  accountItems?: readonly TunePaneMenuItem[];
  children?: (tab: TunePaneMobileTab) => ReactNode;
  logo?: ReactNode;
  messages?: ReactNode;
  mockData?: boolean;
  moreGroups?: readonly TunePaneMenuGroup[];
  notifications?: ReactNode;
  nowPlaying?: TunePaneNowPlaying;
  onAction?: (item: string) => void;
  onSearch?: (query: string) => void;
  onSignIn?: () => void;
  portalContainer?: Element | null;
  signedIn?: boolean;
  signingIn?: boolean;
  tabs?: readonly TunePaneMobileTabItem[];
  unreadMessages?: number;
  unreadNotifications?: number;
  user?: TunePaneUser;
  utilsItems?: readonly TunePaneMenuItem[];
}

function formatUnreadCount(count: number) {
  return count > 9 ? "9+" : count;
}

function BadgedIconButton({
  count,
  icon,
  label,
  onPress,
}: {
  count: number;
  icon: ReactNode;
  label: string;
  onPress: () => void;
}) {
  return (
    <Badge.Anchor>
      <Button isIconOnly aria-label={label} variant="ghost" onPress={onPress}>
        {icon}
      </Button>
      {count > 0 ? (
        <Badge className="pointer-events-none" color="danger" size="sm">
          {formatUnreadCount(count)}
        </Badge>
      ) : null}
    </Badge.Anchor>
  );
}

function BottomSheet({
  children,
  headerAction,
  isOpen,
  onOpenChange,
  portalContainer,
  title,
}: {
  children: ReactNode;
  headerAction?: ReactNode;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  portalContainer?: Element | null;
  title: string;
}) {
  return (
    <Drawer.Backdrop
      className="h-full"
      isOpen={isOpen}
      UNSTABLE_portalContainer={portalContainer ?? undefined}
      onOpenChange={onOpenChange}
    >
      <Drawer.Content className="h-full" placement="bottom">
        <Drawer.Dialog className="max-h-[85%] pb-[max(var(--safe-bottom,0px),env(safe-area-inset-bottom))]">
          <Drawer.Handle />
          <Drawer.Header
            className={headerAction ? "flex-row items-center justify-between gap-2" : undefined}
          >
            <Drawer.Heading>{title}</Drawer.Heading>
            {headerAction}
          </Drawer.Header>
          <Drawer.Body className="scrollbar-none [&::-webkit-scrollbar]:hidden">
            {children}
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

function MobileMiniPlayer({
  isPlaying,
  nowPlaying,
  onTogglePlayback,
}: {
  isPlaying: boolean;
  nowPlaying: TunePaneNowPlaying;
  onTogglePlayback: () => void;
}) {
  return (
    <div className="shrink-0 border-t border-separator bg-surface">
      <ProgressBar
        aria-label="Playback progress"
        className="w-full gap-0"
        value={nowPlaying.progress}
      >
        <ProgressBar.Track className="h-0.5 rounded-none">
          <ProgressBar.Fill className="rounded-none" />
        </ProgressBar.Track>
      </ProgressBar>
      <div className="flex items-center gap-3 px-3 py-2">
        <img
          alt=""
          className="size-10 shrink-0 rounded-md object-cover"
          decoding="async"
          src={nowPlaying.artworkUrl}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{nowPlaying.title}</p>
          <p className="truncate text-xs text-muted">{nowPlaying.artist}</p>
        </div>
        <Button
          isIconOnly
          aria-label={isPlaying ? "Pause" : "Play"}
          variant="ghost"
          onPress={onTogglePlayback}
        >
          {isPlaying ? <Pause /> : <Play />}
        </Button>
      </div>
    </div>
  );
}

export function TunePaneMobileNavigation({
  accountItems = DEFAULT_ACCOUNT_ITEMS,
  children,
  logo,
  messages,
  mockData = true,
  moreGroups = DEFAULT_MORE_GROUPS,
  notifications,
  nowPlaying,
  onAction,
  onSearch,
  onSignIn,
  portalContainer,
  signedIn = true,
  signingIn = false,
  tabs = DEFAULT_MOBILE_TABS,
  unreadMessages = mockData ? 2 : 0,
  unreadNotifications = mockData ? 6 : 0,
  user = DEFAULT_TUNEPANE_USER,
  utilsItems = DEFAULT_UTILS_ITEMS,
}: TunePaneMobileNavigationProps = {}) {
  const [active, setActive] = useState<TunePaneMobileTab>(() => tabs[0]?.id ?? "Home");
  const [activeSheet, setActiveSheet] = useState<SheetId | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const reducedMotion = useReducedMotion();
  const fadeDuration = reducedMotion ? 0 : 0.18;
  const {revealAccount, showAccount} = useSignInReveal(signedIn);

  useEffect(() => {
    if (!signedIn && activeSheet === "account") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsSheetOpen(false);
    }
  }, [activeSheet, signedIn]);

  const openSheet = useCallback((sheet: SheetId) => {
    setActiveSheet(sheet);
    setIsSheetOpen(true);
  }, []);

  const closeSheet = useCallback(() => {
    setIsSheetOpen(false);
  }, []);

  const selectTab = useCallback(
    (tab: TunePaneMobileTab) => {
      setActive(tab);
      onAction?.(tab);
    },
    [onAction],
  );

  const togglePlayback = useCallback(() => {
    const next = !isPlaying;

    setIsPlaying(next);
    onAction?.(next ? "Play" : "Pause");
  }, [isPlaying, onAction]);

  const handleSheetAction = useCallback(
    (key: Key) => {
      closeSheet();
      onAction?.(String(key));
    },
    [closeSheet, onAction],
  );

  const handleSearchSubmit = useCallback(
    (value: string) => {
      const trimmed = value.trim();

      if (trimmed) onSearch?.(trimmed);
    },
    [onSearch],
  );

  const visibleMoreGroups = useMemo(
    () =>
      moreGroups
        .map((group) => (signedIn ? group : group.filter((label) => label !== "Sign out")))
        .filter((group) => group.length > 0),
    [moreGroups, signedIn],
  );

  const creditsLabel = `${user.credits ?? 0} Credits`;

  const renderSheetBody = () => {
    switch (activeSheet) {
      case "notifications":
        return notifications !== undefined ? (
          <div className="text-sm text-muted">{notifications}</div>
        ) : (
          <TunePaneNotificationsPanel
            embedded
            mockData={mockData}
            onAction={(action) => {
              closeSheet();
              onAction?.(action);
            }}
          />
        );
      case "messages":
        return messages !== undefined ? (
          <div className="text-sm text-muted">{messages}</div>
        ) : (
          <TunePaneMessagesPanel
            embedded
            mockData={mockData}
            onAction={(action) => {
              closeSheet();
              onAction?.(action);
            }}
          />
        );
      case "account":
        return (
          <div className="flex flex-col gap-3">
            <AccountHeader className="gap-3 px-2 py-2" user={user} />
            <ListBox
              aria-label="Account menu"
              className="w-full p-0"
              selectionMode="none"
              onAction={handleSheetAction}
            >
              <ListBox.Section>
                <ListBox.Item className="gap-3 py-2" id={creditsLabel} textValue={creditsLabel}>
                  <TunepaneCredit className="size-5 shrink-0 text-foreground" />
                  <Label>{creditsLabel}</Label>
                  <Plus aria-hidden="true" className="ms-auto size-4 shrink-0 text-accent" />
                </ListBox.Item>
              </ListBox.Section>
              <Separator variant="secondary" />
              <ListBox.Section>
                {accountItems.map(({icon: ItemIcon, id, label}) => {
                  const itemId = id ?? label;

                  return (
                    <ListBox.Item key={itemId} className="gap-3 py-2" id={itemId} textValue={label}>
                      {ItemIcon ? (
                        <ItemIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
                      ) : null}
                      <Label>{label}</Label>
                    </ListBox.Item>
                  );
                })}
              </ListBox.Section>
            </ListBox>
          </div>
        );
      case "utils":
        return (
          <ListBox
            aria-label="Utils"
            className="w-full p-0"
            selectionMode="none"
            onAction={handleSheetAction}
          >
            {utilsItems.map(({icon: ItemIcon, id, label}) => {
              const itemId = id ?? label;

              return (
                <ListBox.Item key={itemId} className="gap-3 py-2" id={itemId} textValue={label}>
                  {ItemIcon ? (
                    <ItemIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
                  ) : null}
                  <Label>{label}</Label>
                </ListBox.Item>
              );
            })}
          </ListBox>
        );
      case "more":
        return (
          <ListBox
            aria-label="More options"
            className="w-full p-0"
            selectionMode="none"
            onAction={handleSheetAction}
          >
            {visibleMoreGroups.map((group, index) => (
              <Fragment key={group[0] ?? index}>
                {index > 0 ? <Separator variant="secondary" /> : null}
                <ListBox.Section>
                  {group.map((label) => (
                    <ListBox.Item
                      key={label}
                      className="gap-3 py-2"
                      id={label}
                      textValue={label}
                      variant={label === "Sign out" ? "danger" : "default"}
                    >
                      <Label>{label}</Label>
                    </ListBox.Item>
                  ))}
                </ListBox.Section>
              </Fragment>
            ))}
          </ListBox>
        );
      default:
        return null;
    }
  };

  const sheetHeaderAction =
    activeSheet === "notifications" && notifications === undefined ? (
      <Button
        size="sm"
        variant="ghost"
        onPress={() => {
          closeSheet();
          onAction?.("Notification settings");
        }}
      >
        Settings
      </Button>
    ) : null;

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-separator bg-surface px-3">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={showAccount ? "account" : "home"}
            animate={{opacity: 1}}
            className="flex h-full items-center"
            exit={{opacity: 0}}
            initial={{opacity: 0}}
            transition={{duration: fadeDuration}}
          >
            {showAccount ? (
              <Button
                isIconOnly
                aria-label="Account"
                className="rounded-full"
                variant="ghost"
                onPress={() => openSheet("account")}
              >
                <TunePaneUserAvatar user={user} />
              </Button>
            ) : (
              <button
                aria-label="Tunepane home"
                className="inline-flex shrink-0 cursor-pointer items-center rounded-sm p-1 text-foreground focus-visible:outline-2 focus-visible:outline-focus"
                type="button"
                onClick={() => selectTab(tabs[0]?.id ?? "Home")}
              >
                {logo ?? <TunepaneLogo className="h-8" />}
              </button>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-1">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={showAccount ? "actions" : "sign-in"}
              animate={{opacity: 1}}
              className="flex items-center gap-1"
              exit={{opacity: 0}}
              initial={{opacity: 0}}
              transition={{duration: fadeDuration}}
            >
              {showAccount ? (
                <>
                  <Button
                    isIconOnly
                    aria-label="Upload"
                    variant="ghost"
                    onPress={() => onAction?.("Upload")}
                  >
                    <Upload />
                  </Button>
                  <BadgedIconButton
                    count={unreadNotifications}
                    icon={<Bell />}
                    label="Notifications"
                    onPress={() => openSheet("notifications")}
                  />
                  <BadgedIconButton
                    count={unreadMessages}
                    icon={<Mail />}
                    label="Messages"
                    onPress={() => openSheet("messages")}
                  />
                </>
              ) : (
                <SignInAction
                  signedIn={signedIn}
                  signingIn={signingIn}
                  onComplete={revealAccount}
                  onSignIn={onSignIn}
                />
              )}
            </motion.div>
          </AnimatePresence>
          <Button
            isIconOnly
            aria-label="More options"
            variant="ghost"
            onPress={() => openSheet("more")}
          >
            <Ellipsis />
          </Button>
        </div>
      </header>

      <main className="flex-1 scrollbar-none overflow-y-auto overscroll-contain [contain:layout_paint_style] [&::-webkit-scrollbar]:hidden">
        {active === "Search" ? (
          <div className="sticky top-0 z-10 border-b border-separator bg-background px-3 py-2.5">
            <SearchField
              autoFocus
              aria-label="Search Tunepane"
              className="w-full"
              variant="secondary"
              onSubmit={handleSearchSubmit}
            >
              <SearchField.Group className="w-full">
                <SearchField.SearchIcon />
                <SearchField.Input
                  className="min-w-0 flex-1"
                  placeholder="Search tracks, people, playlists"
                />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          </div>
        ) : null}
        {children ? (
          children(active)
        ) : (
          <div className="p-4">
            <h1 className="text-lg font-semibold text-foreground">{active}</h1>
          </div>
        )}
      </main>

      {nowPlaying ? (
        <MobileMiniPlayer
          isPlaying={isPlaying}
          nowPlaying={nowPlaying}
          onTogglePlayback={togglePlayback}
        />
      ) : null}

      <nav
        aria-label="Primary"
        className="flex shrink-0 items-stretch border-t border-separator bg-surface px-1 pb-[max(var(--safe-bottom,0px),env(safe-area-inset-bottom))]"
      >
        {tabs.map(({icon: Icon, id, label}) => {
          const isActive = active === id;

          return (
            <Button
              key={id}
              aria-current={isActive ? "page" : undefined}
              className={`h-14 flex-1 flex-col gap-0.5 rounded-none px-0 text-[11px] ${isActive ? "text-foreground" : "text-muted"}`}
              variant="ghost"
              onPress={() => selectTab(id)}
            >
              <Icon aria-hidden="true" className="size-6" />
              <span className="leading-none">{label}</span>
            </Button>
          );
        })}

        <Button
          aria-expanded={!!isSheetOpen && activeSheet === "utils"}
          className={`h-14 flex-1 flex-col gap-0.5 rounded-none px-0 text-[11px] ${isSheetOpen && activeSheet === "utils" ? "text-foreground" : "text-muted"}`}
          variant="ghost"
          onPress={() => openSheet("utils")}
        >
          <Wrench aria-hidden="true" className="size-6" />
          <span className="leading-none">Utils</span>
        </Button>
      </nav>

      <BottomSheet
        headerAction={sheetHeaderAction}
        isOpen={!!isSheetOpen && !(!signedIn && activeSheet === "account")}
        portalContainer={portalContainer}
        title={activeSheet ? SHEET_TITLES[activeSheet] : ""}
        onOpenChange={setIsSheetOpen}
      >
        {renderSheetBody()}
      </BottomSheet>
    </div>
  );
}
