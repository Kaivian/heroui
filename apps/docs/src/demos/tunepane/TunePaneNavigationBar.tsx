"use client";

import type {ReactNode} from "react";

import {
  Avatar,
  Button,
  Description,
  Dropdown,
  Label,
  LoadingButton,
  Popover,
  SearchField,
  Separator,
  Surface,
  Tabs,
} from "@heroui/react";
import {Bell, ChevronDown, Ellipsis, LogIn, Mail, Upload} from "lucide-react";
import {motion, useReducedMotion} from "motion/react";
import {useCallback, useLayoutEffect, useRef, useState} from "react";

const accountItems = [
  "Tunepane Credits",
  "Profile",
  "Artist Studio",
  "Likes",
  "Who to follow",
  "Try Tunepane Pro",
  "Benefits",
  "Tracks",
  "Distribute",
];
const moreGroups = [
  ["About us", "Legal", "Copyright"],
  ["Mobile apps", "Artist Membership", "Newsroom", "Jobs", "Developers", "Tunepane Store"],
  ["Support", "Keyboard shortcuts"],
  ["Tunepane Pro & plans", "Settings", "Sign out"],
];

function menuItem(label: string) {
  return (
    <Dropdown.Item key={label} id={label} textValue={label}>
      <Label>{label}</Label>
    </Dropdown.Item>
  );
}

type NavigationUser = {name: string; slug: string; avatarUrl?: string};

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
      const observer = new ResizeObserver(update);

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
}: {
  children: ReactNode;
  label: string;
  icon: typeof Bell;
}) {
  const {
    crossOffset: overlayOffset,
    setPopover: overlayPopover,
    triggerRef: overlayTrigger,
  } = useNavbarOverlay();

  return (
    <Popover>
      <Button ref={overlayTrigger} isIconOnly aria-label={label} variant="ghost">
        <Icon />
      </Button>
      <Popover.Content ref={overlayPopover} crossOffset={overlayOffset} placement="bottom">
        <Popover.Dialog>
          <Popover.Heading>{label}</Popover.Heading>
          <div>{children}</div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

export function TunePaneNavigationBar({
  messages = "No messages yet.",
  notifications = "No notifications yet.",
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
              variant="secondary"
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
            <InboxPopover icon={Bell} label="Notifications">
              {notifications}
            </InboxPopover>
            <InboxPopover icon={Mail} label="Messages">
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
                      <div className="flex items-center gap-2 px-3 py-2">
                        <UserAvatar user={user} />
                        <div className="flex flex-col items-start">
                          <Label>{user.name}</Label>
                          <Description>@{user.slug}</Description>
                        </div>
                      </div>
                      <Separator />
                      <Dropdown.Menu
                        aria-label="Account"
                        onAction={(key) => onAction?.(String(key))}
                      >
                        {accountItems.map(menuItem)}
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
                  {moreGroups.map((group) => (
                    <Dropdown.Section key={group[0]}>{group.map(menuItem)}</Dropdown.Section>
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
