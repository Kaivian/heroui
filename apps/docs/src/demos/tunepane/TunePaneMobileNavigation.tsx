"use client";

import type {ReactNode} from "react";

import {
  Avatar,
  Badge,
  Button,
  Drawer,
  Label,
  ListBox,
  LoadingButton,
  ProgressBar,
  SearchField,
  Separator,
  TArtistStudio,
  TBenefits,
  TDistribute,
  TLikes,
  TProfile,
  TTracks,
  TWhoToFollow,
  TunepaneCredit,
  TunepanePro,
} from "@heroui/react";
import {
  Bell,
  ChartNoAxesColumn,
  Droplet,
  Ellipsis,
  House,
  Library,
  LogIn,
  Mail,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  Upload,
  Wrench,
} from "lucide-react";
import {motion, useReducedMotion} from "motion/react";
import {Fragment, memo, useCallback, useMemo, useState} from "react";

import {TunePaneMessagesPanel, TunePaneNotificationsPanel} from "./TunePaneInboxPanels";

export type TunePaneMobileTab = "Home" | "Chart" | "Search" | "Library";

type SheetId = "notifications" | "messages" | "account" | "utils" | "more";

type NavigationUser = {
  name: string;
  slug: string;
  avatarUrl?: string;
  credits?: number;
};

export interface TunePaneMobileNavigationProps {
  signedIn?: boolean;
  signingIn?: boolean;
  onSignIn?: () => void;
  user?: NavigationUser;
  onAction?: (item: string) => void;
  onSearch?: (query: string) => void;
  mockData?: boolean;
  unreadNotifications?: number;
  unreadMessages?: number;
  notifications?: ReactNode;
  messages?: ReactNode;
  nowPlaying?: {
    title: string;
    artist: string;
    artworkUrl: string;
    progress: number;
  };
  children?: (tab: TunePaneMobileTab) => ReactNode;
  portalContainer?: Element | null;
}

const accountItems = [
  {icon: TProfile, label: "Profile"},
  {icon: TArtistStudio, label: "Artist Studio"},
  {icon: TLikes, label: "Likes"},
  {icon: TWhoToFollow, label: "Who to follow"},
  {icon: TunepanePro, label: "Try Tunepane Pro"},
  {icon: TBenefits, label: "Benefits"},
  {icon: TTracks, label: "Tracks"},
  {icon: TDistribute, label: "Distribute"},
] as const;

const utilsItems = [
  {icon: Droplet, label: "Watermark"},
  {icon: Music, label: "Chord Analysis"},
] as const;

const moreGroups = [
  ["About us", "Legal", "Copyright"],
  ["Mobile apps", "Artist Membership", "Newsroom", "Jobs", "Developers", "Tunepane Store"],
  ["Support", "Keyboard shortcuts"],
  ["Subscription", "Settings", "Sign out"],
] as const;

const primaryTabs: {icon: typeof House; id: TunePaneMobileTab; label: string}[] = [
  {icon: House, id: "Home", label: "Home"},
  {icon: ChartNoAxesColumn, id: "Chart", label: "Chart"},
  {icon: Search, id: "Search", label: "Search"},
  {icon: Library, id: "Library", label: "Library"},
];

const mobileGhostButtonClassName =
  "touch-manipulation bg-transparent [transform:translate3d(0,0,0)_scale(1)] [backface-visibility:hidden] will-change-auto transition-[transform,opacity] duration-200 ease-out hover:bg-transparent active:opacity-70 active:bg-transparent active:duration-75 active:will-change-auto active:[transform:translate3d(0,0,0)_scale(0.92)] data-[hovered=true]:bg-transparent data-[pressed=true]:opacity-70 data-[pressed=true]:bg-transparent data-[pressed=true]:duration-75 data-[pressed=true]:will-change-auto data-[pressed=true]:[transform:translate3d(0,0,0)_scale(0.92)] motion-reduce:transition-none";

const mobileNavButtonClassName =
  "h-14 flex-1 touch-manipulation flex-col gap-0.5 rounded-none bg-transparent px-0 text-[11px] font-medium [transform:translate3d(0,0,0)_scale(1)] [backface-visibility:hidden] will-change-auto transition-[transform,opacity,color] duration-200 ease-out hover:bg-transparent active:opacity-75 active:bg-transparent active:duration-75 active:will-change-auto active:[transform:translate3d(0,0,0)_scale(0.92)] data-[hovered=true]:bg-transparent data-[pressed=true]:opacity-75 data-[pressed=true]:bg-transparent data-[pressed=true]:duration-75 data-[pressed=true]:will-change-auto data-[pressed=true]:[transform:translate3d(0,0,0)_scale(0.92)] motion-reduce:transition-none md:h-14";

const mobileSheetItemClassName =
  "origin-left touch-manipulation gap-3 bg-transparent py-2 [transform:scale(1)] transition-[transform,opacity] duration-200 ease-out hover:bg-transparent active:opacity-55 active:bg-transparent active:duration-75 active:[transform:scale(0.985)] data-[hovered=true]:bg-transparent data-[pressed=true]:opacity-55 data-[pressed=true]:bg-transparent data-[pressed=true]:duration-75 data-[pressed=true]:[transform:scale(0.985)] motion-reduce:transition-none";

const DEFAULT_USER: NavigationUser = {
  avatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
  name: "Jane Doe",
  slug: "janedoe",
};

function formatUnreadCount(count: number) {
  return count > 9 ? "9+" : count;
}

const UserAvatar = memo(function UserAvatar({
  className = "rounded-full",
  user,
}: {
  className?: string;
  user: NavigationUser;
}) {
  return (
    <Avatar className={className} size="sm">
      {!!user.avatarUrl && <Avatar.Image alt="" src={user.avatarUrl} />}
      <Avatar.Fallback>{user.name.trim().charAt(0)}</Avatar.Fallback>
    </Avatar>
  );
});

const BottomSheet = memo(function BottomSheet({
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
});

export function TunePaneMobileNavigation({
  children,
  messages,
  mockData = true,
  notifications,
  nowPlaying,
  onAction,
  onSearch,
  onSignIn,
  portalContainer,
  signedIn = true,
  signingIn = false,
  unreadMessages = mockData ? 2 : 0,
  unreadNotifications = mockData ? 6 : 0,
  user = DEFAULT_USER,
}: TunePaneMobileNavigationProps = {}) {
  const [active, setActive] = useState<TunePaneMobileTab>("Home");
  const [openSheet, setOpenSheet] = useState<SheetId | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const reduceMotion = useReducedMotion();

  const [accountVisible, setAccountVisible] = useState(signedIn);
  const [fading, setFading] = useState(false);
  const finishStroke = useCallback(() => setFading(true), []);

  if (!signedIn && (accountVisible || fading || openSheet === "account")) {
    setAccountVisible(false);
    setFading(false);
    if (openSheet === "account") setOpenSheet(null);
  }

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
    (key: React.Key) => {
      setOpenSheet(null);
      onAction?.(String(key));
    },
    [onAction],
  );

  const handleSearchSubmit = useCallback(
    (value: string) => {
      const trimmed = value.trim();

      if (trimmed) onSearch?.(trimmed);
    },
    [onSearch],
  );

  const handleNotificationsOpenChange = useCallback(
    (open: boolean) => setOpenSheet(open ? "notifications" : null),
    [],
  );
  const handleMessagesOpenChange = useCallback(
    (open: boolean) => setOpenSheet(open ? "messages" : null),
    [],
  );
  const handleAccountOpenChange = useCallback(
    (open: boolean) => setOpenSheet(open ? "account" : null),
    [],
  );
  const handleUtilsOpenChange = useCallback(
    (open: boolean) => setOpenSheet(open ? "utils" : null),
    [],
  );
  const handleMoreOpenChange = useCallback(
    (open: boolean) => setOpenSheet(open ? "more" : null),
    [],
  );

  const visibleMoreGroups = useMemo(
    () =>
      moreGroups
        .map((group) => (signedIn ? group : group.filter((label) => label !== "Sign out")))
        .filter((group) => group.length > 0),
    [signedIn],
  );

  const notificationsSheetBody = useMemo(
    () =>
      notifications !== undefined ? (
        <div className="text-sm text-muted">{notifications}</div>
      ) : (
        <TunePaneNotificationsPanel
          embedded
          mockData={mockData}
          onAction={(action) => {
            setOpenSheet(null);
            onAction?.(action);
          }}
        />
      ),
    [mockData, notifications, onAction],
  );

  const messagesSheetBody = useMemo(
    () =>
      messages !== undefined ? (
        <div className="text-sm text-muted">{messages}</div>
      ) : (
        <TunePaneMessagesPanel
          embedded
          mockData={mockData}
          onAction={(action) => {
            setOpenSheet(null);
            onAction?.(action);
          }}
        />
      ),
    [messages, mockData, onAction],
  );

  const accountSheetBody = useMemo(
    () => (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <UserAvatar user={user} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-foreground">{user.name}</span>
            <span className="truncate text-xs text-muted">@{user.slug}</span>
          </div>
        </div>

        <ListBox
          aria-label="Account menu"
          className="w-full p-0"
          selectionMode="none"
          onAction={handleSheetAction}
        >
          <ListBox.Section>
            <ListBox.Item
              className={mobileSheetItemClassName}
              id={`${user.credits ?? 0} Credits`}
              textValue={`${user.credits ?? 0} Credits`}
            >
              <TunepaneCredit className="size-5 shrink-0 text-foreground" />
              <Label>{`${user.credits ?? 0} Credits`}</Label>
              <Plus aria-hidden="true" className="ms-auto size-4 shrink-0 text-accent" />
            </ListBox.Item>
          </ListBox.Section>

          <Separator variant="secondary" />

          <ListBox.Section>
            {accountItems.map(({icon: ItemIcon, label}) => (
              <ListBox.Item
                key={label}
                className={mobileSheetItemClassName}
                id={label}
                textValue={label}
              >
                <ItemIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
                <Label>{label}</Label>
              </ListBox.Item>
            ))}
          </ListBox.Section>
        </ListBox>
      </div>
    ),
    [handleSheetAction, user],
  );

  const utilsSheetBody = useMemo(
    () => (
      <ListBox
        aria-label="Utils"
        className="w-full p-0"
        selectionMode="none"
        onAction={handleSheetAction}
      >
        {utilsItems.map(({icon: ItemIcon, label}) => (
          <ListBox.Item
            key={label}
            className={mobileSheetItemClassName}
            id={label}
            textValue={label}
          >
            <ItemIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
            <Label>{label}</Label>
          </ListBox.Item>
        ))}
      </ListBox>
    ),
    [handleSheetAction],
  );

  const moreSheetBody = useMemo(
    () => (
      <ListBox
        aria-label="More options"
        className="w-full p-0"
        selectionMode="none"
        onAction={handleSheetAction}
      >
        {visibleMoreGroups.map((group, index) => (
          <Fragment key={group[0]}>
            {index > 0 ? <Separator variant="secondary" /> : null}
            <ListBox.Section>
              {group.map((label) => (
                <ListBox.Item
                  key={label}
                  className={mobileSheetItemClassName}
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
    ),
    [handleSheetAction, visibleMoreGroups],
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-separator bg-surface px-3">
        {signedIn && accountVisible ? (
          <Button
            isIconOnly
            aria-label="Account"
            className={`rounded-full ${mobileGhostButtonClassName}`}
            variant="ghost"
            onPress={() => setOpenSheet("account")}
          >
            <UserAvatar user={user} />
          </Button>
        ) : (
          <Button
            isIconOnly
            aria-label="Tunepane home"
            className={mobileGhostButtonClassName}
            variant="ghost"
            onPress={() => selectTab("Home")}
          >
            <svg aria-hidden="true" className="h-8! w-auto!" viewBox="0 -8 97 123">
              <path
                className="fill-[#303437] dark:fill-[#f0f2f3]"
                d="M12 13 57 0C64-2 70 3 70 10v12L39 31c-7 2-10 6-10 13v42l-14 4C7 92 0 87 0 79V29c0-8 4-13 12-16Z"
              />
              <path
                d="m70 22 12-4c8-2 15 3 15 11v49c0 8-4 13-12 16l-43 13c-7 2-13-3-13-10V86l31-9c7-2 10-6 10-13Z"
                fill="#73d1ea"
              />
            </svg>
          </Button>
        )}

        <div className="flex items-center gap-1">
          {signedIn && accountVisible ? (
            <>
              <Button
                isIconOnly
                aria-label="Upload"
                className={mobileGhostButtonClassName}
                variant="ghost"
                onPress={() => onAction?.("Upload")}
              >
                <Upload />
              </Button>
              <Badge.Anchor>
                <Button
                  isIconOnly
                  aria-label="Notifications"
                  className={mobileGhostButtonClassName}
                  variant="ghost"
                  onPress={() => setOpenSheet("notifications")}
                >
                  <Bell />
                </Button>
                {unreadNotifications > 0 && (
                  <Badge className="pointer-events-none" color="danger" size="sm">
                    {formatUnreadCount(unreadNotifications)}
                  </Badge>
                )}
              </Badge.Anchor>
              <Badge.Anchor>
                <Button
                  isIconOnly
                  aria-label="Messages"
                  className={mobileGhostButtonClassName}
                  variant="ghost"
                  onPress={() => setOpenSheet("messages")}
                >
                  <Mail />
                </Button>
                {unreadMessages > 0 && (
                  <Badge className="pointer-events-none" color="danger" size="sm">
                    {formatUnreadCount(unreadMessages)}
                  </Badge>
                )}
              </Badge.Anchor>
            </>
          ) : (
            <motion.div
              animate={{opacity: fading ? 0 : 1}}
              transition={{duration: reduceMotion ? 0 : 0.22}}
              onAnimationComplete={() => {
                if (signedIn && fading) setAccountVisible(true);
              }}
            >
              <LoadingButton
                aria-label="Sign in"
                className={!signingIn && !signedIn ? "w-26" : undefined}
                icon={<LogIn />}
                indicator="stroke"
                isPending={signingIn || signedIn}
                labels={{done: "Signed in", idle: "Sign in", loading: "Signing in"}}
                state={signedIn ? "done" : signingIn ? "loading" : "idle"}
                onDoneAnimationComplete={finishStroke}
                onPress={onSignIn}
              />
            </motion.div>
          )}
          <Button
            isIconOnly
            aria-label="More options"
            className={mobileGhostButtonClassName}
            variant="ghost"
            onPress={() => setOpenSheet("more")}
          >
            <Ellipsis />
          </Button>
        </div>
      </header>

      <main className="flex-1 scrollbar-none overflow-y-auto overscroll-contain [contain:layout_paint_style] [&::-webkit-scrollbar]:hidden">
        {active === "Search" && (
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
        )}
        {children ? (
          children(active)
        ) : (
          <div className="p-4">
            <h1 className="text-lg font-semibold text-foreground">{active}</h1>
          </div>
        )}
      </main>

      {nowPlaying ? (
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
              className={mobileGhostButtonClassName}
              variant="ghost"
              onPress={togglePlayback}
            >
              {isPlaying ? <Pause /> : <Play />}
            </Button>
          </div>
        </div>
      ) : null}

      <nav
        aria-label="Primary"
        className="flex shrink-0 items-stretch border-t border-separator bg-surface px-1 pb-[max(var(--safe-bottom,0px),env(safe-area-inset-bottom))]"
      >
        {primaryTabs.map(({icon: Icon, id, label}) => {
          const isActive = active === id;

          return (
            <Button
              key={id}
              aria-current={isActive ? "page" : undefined}
              className={`${mobileNavButtonClassName} ${isActive ? "text-foreground" : "text-muted"}`}
              variant="ghost"
              onPress={() => selectTab(id)}
            >
              <span className="relative flex h-8 w-14 items-center justify-center">
                <Icon
                  aria-hidden="true"
                  className="relative z-10 mx-0 my-0 size-6 sm:my-0 sm:size-6"
                />
              </span>
              <span className="leading-none">{label}</span>
            </Button>
          );
        })}

        <Button
          aria-expanded={openSheet === "utils"}
          className={`${mobileNavButtonClassName} ${openSheet === "utils" ? "text-foreground" : "text-muted"}`}
          variant="ghost"
          onPress={() => setOpenSheet("utils")}
        >
          <span className="relative flex h-8 w-14 items-center justify-center">
            <Wrench
              aria-hidden="true"
              className="relative z-10 mx-0 my-0 size-6 sm:my-0 sm:size-6"
            />
          </span>
          <span className="leading-none">Utils</span>
        </Button>
      </nav>

      <BottomSheet
        isOpen={openSheet === "notifications"}
        portalContainer={portalContainer}
        title="Notifications"
        headerAction={
          notifications === undefined ? (
            <button
              className="cursor-pointer rounded-[0.2rem] px-1.5 py-0.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-secondary/70 hover:text-(--focus) focus-visible:outline-2 focus-visible:outline-focus"
              type="button"
              onClick={() => {
                setOpenSheet(null);
                onAction?.("Notification settings");
              }}
            >
              Settings
            </button>
          ) : null
        }
        onOpenChange={handleNotificationsOpenChange}
      >
        {openSheet === "notifications" ? notificationsSheetBody : null}
      </BottomSheet>

      <BottomSheet
        isOpen={openSheet === "messages"}
        portalContainer={portalContainer}
        title="Messages"
        onOpenChange={handleMessagesOpenChange}
      >
        {openSheet === "messages" ? messagesSheetBody : null}
      </BottomSheet>

      <BottomSheet
        isOpen={openSheet === "account"}
        portalContainer={portalContainer}
        title="Account"
        onOpenChange={handleAccountOpenChange}
      >
        {accountSheetBody}
      </BottomSheet>

      <BottomSheet
        isOpen={openSheet === "utils"}
        portalContainer={portalContainer}
        title="Utils"
        onOpenChange={handleUtilsOpenChange}
      >
        {utilsSheetBody}
      </BottomSheet>

      <BottomSheet
        isOpen={openSheet === "more"}
        portalContainer={portalContainer}
        title="More"
        onOpenChange={handleMoreOpenChange}
      >
        {moreSheetBody}
      </BottomSheet>
    </div>
  );
}
