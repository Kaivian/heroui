"use client";

import type {ReactNode} from "react";

import {
  Avatar,
  Button,
  Dropdown,
  Label,
  LoadingButton,
  Popover,
  SearchField,
  Separator,
  Surface,
  TArtistStudio,
  TBenefits,
  TDistribute,
  TLikes,
  TProfile,
  TTracks,
  TWhoToFollow,
  Tabs,
  TunepaneCredit,
  TunepanePro,
} from "@heroui/react";
import {Bell, ChevronDown, Ellipsis, LogIn, Mail, Plus, Upload} from "lucide-react";
import {motion, useReducedMotion} from "motion/react";
import {Fragment, useCallback, useLayoutEffect, useRef, useState} from "react";

import {TunePaneMessagesPanel, TunePaneNotificationsPanel} from "./TunePaneInboxPanels";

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
const moreGroups = [
  ["About us", "Legal", "Copyright"],
  ["Mobile apps", "Artist Membership", "Newsroom", "Jobs", "Developers", "Tunepane Store"],
  ["Support", "Keyboard shortcuts"],
  ["Subscription", "Settings", "Sign out"],
];

function menuItem(label: string) {
  return (
    <Dropdown.Item key={label} id={label} textValue={label}>
      <Label>{label}</Label>
    </Dropdown.Item>
  );
}

type NavigationUser = {name: string; slug: string; avatarUrl?: string; credits?: number};

function useNavbarOverlay() {
  const [trigger, triggerRef] = useState<HTMLButtonElement | null>(null);
  const [crossOffset, setCrossOffset] = useState(0);

  const setPopover = useCallback(
    (menu: HTMLElement | null) => {
      const nav = trigger?.closest("nav");

      if (!menu || !trigger || !nav) return;

      const update = () => {
        const bounds = nav.getBoundingClientRect();
        const button = trigger.getBoundingClientRect();

        menu.style.maxWidth = `${bounds.width}px`;
        if (menu.getAttribute("data-slot") === "dropdown-popover") {
          menu.style.minWidth = `min(13.75rem, ${bounds.width}px)`;
        }
        const centered = button.left + (button.width - menu.offsetWidth) / 2;
        const left = Math.max(bounds.left, Math.min(centered, bounds.right - menu.offsetWidth));

        setCrossOffset(left - centered);
      };

      update();
      const lastWidths = new WeakMap<Element, number>();
      const observer = new ResizeObserver((entries) => {
        let widthChanged = false;

        for (const entry of entries) {
          const nextWidth = entry.contentRect.width;

          if (!lastWidths.has(entry.target)) {
            lastWidths.set(entry.target, nextWidth);
            continue;
          }

          if (lastWidths.get(entry.target) !== nextWidth) {
            lastWidths.set(entry.target, nextWidth);
            widthChanged = true;
          }
        }

        if (widthChanged) {
          update();
        }
      });

      observer.observe(nav);
      observer.observe(menu);
      observer.observe(trigger);

      return () => observer.disconnect();
    },
    [trigger],
  );

  return {crossOffset, setPopover, triggerRef};
}

export interface TunePaneNavigationBarProps {
  signedIn?: boolean;
  signingIn?: boolean;
  onSignIn?: () => void;
  user?: NavigationUser;
  onAction?: (item: string) => void;
  onSearch?: (query: string) => void;
  mockData?: boolean;
  notifications?: ReactNode;
  messages?: ReactNode;
}

function UserAvatar({user}: {user: NavigationUser}) {
  return (
    <Avatar className="rounded-full" size="sm">
      {!!user.avatarUrl && <Avatar.Image alt="" src={user.avatarUrl} />}
      <Avatar.Fallback>{user.name.trim().charAt(0)}</Avatar.Fallback>
    </Avatar>
  );
}

function InboxPopover({
  children,
  icon: Icon,
  label,
  popoverClassName,
  renderPanel,
}: {
  children?: ReactNode;
  label: string;
  icon: typeof Bell;
  popoverClassName?: string;
  renderPanel?: (close: () => void) => ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    crossOffset: overlayOffset,
    setPopover: overlayPopover,
    triggerRef: overlayTrigger,
  } = useNavbarOverlay();
  const close = useCallback(() => setIsOpen(false), []);
  const useCustomPanel = children === undefined && renderPanel !== undefined;

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button ref={overlayTrigger} isIconOnly aria-label={label} variant="ghost">
        <Icon />
      </Button>
      <Popover.Content
        ref={overlayPopover}
        className={useCustomPanel ? popoverClassName : undefined}
        crossOffset={overlayOffset}
        placement="bottom"
      >
        <Popover.Dialog
          aria-label={useCustomPanel ? label : undefined}
          className={useCustomPanel ? "p-0" : undefined}
        >
          {useCustomPanel ? (
            renderPanel(close)
          ) : (
            <>
              <Popover.Heading>{label}</Popover.Heading>
              <div>{children}</div>
            </>
          )}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

export function TunePaneNavigationBar({
  messages,
  mockData = true,
  notifications,
  onAction,
  onSearch,
  onSignIn,
  signedIn = true,
  signingIn = false,
  user = {
    avatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
    name: "Jane Doe",
    slug: "janedoe",
  },
}: TunePaneNavigationBarProps = {}) {
  const [active, setActive] = useState("Discover");
  const reduceMotion = useReducedMotion();
  const accountContent = useRef<HTMLDivElement>(null);
  const [accountWidth, setAccountWidth] = useState<number>();

  useLayoutEffect(() => {
    const content = accountContent.current;

    if (!content) return;
    const measure = () => setAccountWidth(content.getBoundingClientRect().width);

    measure();
    const observer = new ResizeObserver(measure);

    observer.observe(content);

    return () => observer.disconnect();
  }, []);
  const [accountVisible, setAccountVisible] = useState(signedIn);
  const [fading, setFading] = useState(false);
  const finishStroke = useCallback(() => setFading(true), []);

  if (!signedIn && (accountVisible || fading)) {
    setAccountVisible(false);
    setFading(false);
  }
  const {
    crossOffset: accountMenuOffset,
    setPopover: accountMenuPopover,
    triggerRef: accountMenuTrigger,
  } = useNavbarOverlay();
  const {
    crossOffset: moreMenuOffset,
    setPopover: moreMenuPopover,
    triggerRef: moreMenuTrigger,
  } = useNavbarOverlay();

  function select(label: string) {
    setActive(label);
    onAction?.(label);
  }

  return (
    <div className="@container">
      <Surface className="py-3">
        <nav
          aria-label="Tunepane"
          className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-1.5"
        >
          <Button
            isIconOnly
            aria-label="Tunepane home"
            className="[transform:none] cursor-pointer bg-transparent transition-none hover:bg-transparent active:[transform:none] active:bg-transparent active:will-change-auto data-[hovered=true]:bg-transparent data-[pressed=true]:[transform:none] data-[pressed=true]:bg-transparent data-[pressed=true]:will-change-auto"
            variant="ghost"
            onPress={() => select("Discover")}
          >
            <svg aria-hidden="true" className="h-9! w-auto!" viewBox="0 -8 97 123">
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
          <div className="flex max-w-full items-center gap-2">
            <Tabs
              className="w-auto min-w-0"
              selectedKey={active}
              variant="tertiary"
              onSelectionChange={(key) => select(String(key))}
            >
              <Tabs.ListContainer>
                <Tabs.List aria-label="Main navigation">
                  {["Discover", "Chart", "Library"].map((label) => (
                    <Tabs.Tab key={label} id={label}>
                      {label}
                      <Tabs.Indicator />
                    </Tabs.Tab>
                  ))}
                </Tabs.List>
              </Tabs.ListContainer>
            </Tabs>
            <Dropdown>
              <Button variant="ghost">
                Utils <ChevronDown />
              </Button>
              <Dropdown.Popover>
                <Dropdown.Menu aria-label="Utils" onAction={(key) => onAction?.(String(key))}>
                  {["Watermark", "Chord Analysis"].map(menuItem)}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
          <SearchField
            aria-label="Search Tunepane"
            className="order-last w-full min-w-0 @min-[64rem]:order-none @min-[64rem]:w-auto @min-[64rem]:flex-1"
            variant="secondary"
            onSubmit={(value) => {
              if (value.trim()) onSearch?.(value.trim());
            }}
          >
            <SearchField.Group className="w-full">
              <SearchField.SearchIcon />
              <SearchField.Input
                className="min-w-0 flex-1"
                placeholder="Search tracks, people, albums, playlist, mixsets"
              />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
          <div className="ms-auto flex max-w-full flex-wrap items-center gap-3">
            <Button variant="primary" onPress={() => onAction?.("Upload")}>
              <Upload /> Upload
            </Button>
            <InboxPopover
              icon={Bell}
              label="Notifications"
              popoverClassName="w-[min(24rem,calc(100vw-2rem))]"
              renderPanel={(close) => (
                <TunePaneNotificationsPanel
                  mockData={mockData}
                  onAction={(action) => {
                    close();
                    onAction?.(action);
                  }}
                />
              )}
            >
              {notifications}
            </InboxPopover>
            <InboxPopover
              icon={Mail}
              label="Messages"
              popoverClassName="w-[min(24rem,calc(100vw-2rem))]"
              renderPanel={(close) => (
                <TunePaneMessagesPanel
                  mockData={mockData}
                  onAction={(action) => {
                    close();
                    onAction?.(action);
                  }}
                />
              )}
            >
              {messages}
            </InboxPopover>
            <motion.div
              animate={{width: accountWidth}}
              className="flex shrink-0 justify-end"
              initial={false}
              transition={{duration: reduceMotion ? 0 : 0.22, ease: "easeOut"}}
            >
              <div ref={accountContent} className="flex w-max shrink-0">
                {signedIn && accountVisible ? (
                  <Dropdown>
                    <Dropdown.Trigger
                      ref={accountMenuTrigger}
                      aria-label="Account menu"
                      className="flex items-center gap-2"
                    >
                      <motion.span
                        animate={{opacity: 1}}
                        initial={reduceMotion ? false : {opacity: 0}}
                        transition={{duration: 0.18}}
                      >
                        <UserAvatar user={user} />
                      </motion.span>
                      <motion.span
                        aria-hidden
                        animate={{opacity: 1}}
                        initial={reduceMotion ? false : {opacity: 0}}
                        transition={{duration: 0.18}}
                      >
                        <ChevronDown className="size-4" />
                      </motion.span>
                    </Dropdown.Trigger>
                    <Dropdown.Popover
                      ref={accountMenuPopover}
                      crossOffset={accountMenuOffset}
                      placement="bottom"
                    >
                      <div className="flex items-center gap-2.5 px-3 pt-2.5 pb-1.5">
                        <UserAvatar user={user} />
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {user.name}
                          </span>
                          <span className="truncate text-xs text-muted">@{user.slug}</span>
                        </div>
                      </div>
                      <Dropdown.Menu
                        aria-label="Account"
                        onAction={(key) => onAction?.(String(key))}
                      >
                        <Dropdown.Section>
                          <Dropdown.Item
                            className="gap-3 py-2"
                            id={`${user.credits ?? 0} Credits`}
                            textValue={`${user.credits ?? 0} Credits`}
                          >
                            <TunepaneCredit className="size-5 shrink-0 text-foreground" />
                            <Label>{`${user.credits ?? 0} Credits`}</Label>
                            <Plus aria-hidden className="ms-auto size-4 shrink-0 text-accent" />
                          </Dropdown.Item>
                        </Dropdown.Section>
                        <Separator variant="secondary" />
                        <Dropdown.Section>
                          {accountItems.map(({icon: ItemIcon, label}) => (
                            <Dropdown.Item
                              key={label}
                              className="gap-3 py-2"
                              id={label}
                              textValue={label}
                            >
                              <ItemIcon aria-hidden className="size-4 shrink-0 text-muted" />
                              <Label>{label}</Label>
                            </Dropdown.Item>
                          ))}
                        </Dropdown.Section>
                      </Dropdown.Menu>
                    </Dropdown.Popover>
                  </Dropdown>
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
              </div>
            </motion.div>
            <Dropdown>
              <Button ref={moreMenuTrigger} isIconOnly aria-label="More options" variant="ghost">
                <Ellipsis />
              </Button>
              <Dropdown.Popover
                ref={moreMenuPopover}
                crossOffset={moreMenuOffset}
                placement="bottom"
              >
                <Dropdown.Menu
                  aria-label="More options"
                  onAction={(key) => onAction?.(String(key))}
                >
                  {moreGroups.map((group, index) => (
                    <Fragment key={group[0]}>
                      {index > 0 ? <Separator variant="secondary" /> : null}
                      <Dropdown.Section>{group.map(menuItem)}</Dropdown.Section>
                    </Fragment>
                  ))}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </nav>
      </Surface>
    </div>
  );
}
