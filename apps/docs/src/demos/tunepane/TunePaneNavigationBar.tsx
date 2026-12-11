"use client";

import type {TunePaneMenuGroup, TunePaneMenuItem, TunePaneUser} from "./shared/navigation-data";
import type {ReactNode} from "react";

import {
  Button,
  Dropdown,
  Label,
  Popover,
  SearchField,
  Separator,
  Surface,
  Tabs,
  TunepaneCredit,
  TunepaneLogo,
} from "@heroui/react";
import {Bell, ChevronDown, Ellipsis, Mail, Plus, Upload} from "lucide-react";
import {motion, useReducedMotion} from "motion/react";
import {Fragment, useCallback, useLayoutEffect, useRef, useState} from "react";

import {
  DEFAULT_ACCOUNT_ITEMS,
  DEFAULT_DESKTOP_TABS,
  DEFAULT_MORE_GROUPS,
  DEFAULT_TUNEPANE_USER,
  DEFAULT_UTILS_ITEMS,
} from "./shared/navigation-data";
import {AccountHeader, SignInAction, TunePaneUserAvatar} from "./shared/primitives";
import {TunePaneMessagesPanel, TunePaneNotificationsPanel} from "./TunePaneInboxPanels";

export type {TunePaneMenuGroup, TunePaneMenuItem, TunePaneUser} from "./shared/navigation-data";

export interface TunePaneNavigationBarProps {
  accountItems?: readonly TunePaneMenuItem[];
  activeTab?: string;
  defaultActiveTab?: string;
  logo?: ReactNode;
  messages?: ReactNode;
  mockData?: boolean;
  moreGroups?: readonly TunePaneMenuGroup[];
  notifications?: ReactNode;
  onAction?: (item: string) => void;
  onSearch?: (query: string) => void;
  onSignIn?: () => void;
  onTabChange?: (tab: string) => void;
  searchPlaceholder?: string;
  signedIn?: boolean;
  signingIn?: boolean;
  tabs?: readonly string[];
  user?: TunePaneUser;
  utilsItems?: readonly TunePaneMenuItem[];
}

function useNavbarOverlay() {
  const [trigger, triggerRef] = useState<HTMLButtonElement | null>(null);
  const [crossOffset, setCrossOffset] = useState(0);

  const [menu, setPopover] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const nav = trigger?.closest("nav");

    if (!menu || !trigger || !nav) return;

    const update = () => {
      const bounds = nav.getBoundingClientRect();
      const button = trigger.getBoundingClientRect();

      menu.style.setProperty("max-width", `${bounds.width}px`);
      if (menu.getAttribute("data-slot") === "dropdown-popover") {
        menu.style.setProperty("min-width", `min(13.75rem, ${bounds.width}px)`);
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
  }, [menu, trigger]);

  return {crossOffset, setPopover, triggerRef};
}

function renderTextMenuItem(label: string) {
  return (
    <Dropdown.Item key={label} id={label} textValue={label}>
      <Label>{label}</Label>
    </Dropdown.Item>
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
  icon: typeof Bell;
  label: string;
  popoverClassName?: string;
  renderPanel?: (close: () => void) => ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    crossOffset: overlayOffset,
    setPopover: overlayPopoverRef,
    triggerRef: overlayTriggerRef,
  } = useNavbarOverlay();
  const close = useCallback(() => setIsOpen(false), []);
  const useCustomPanel = children === undefined && renderPanel !== undefined;

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button ref={overlayTriggerRef} isIconOnly aria-label={label} variant="ghost">
        <Icon />
      </Button>
      <Popover.Content
        ref={overlayPopoverRef}
        className={useCustomPanel ? popoverClassName : undefined}
        containerPadding={12}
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
  accountItems = DEFAULT_ACCOUNT_ITEMS,
  activeTab,
  defaultActiveTab,
  logo,
  messages,
  mockData = true,
  moreGroups = DEFAULT_MORE_GROUPS,
  notifications,
  onAction,
  onSearch,
  onSignIn,
  onTabChange,
  searchPlaceholder = "Search tracks, people, albums, playlist, mixsets",
  signedIn = true,
  signingIn = false,
  tabs = DEFAULT_DESKTOP_TABS,
  user = DEFAULT_TUNEPANE_USER,
  utilsItems = DEFAULT_UTILS_ITEMS,
}: TunePaneNavigationBarProps = {}) {
  const [internalTab, setInternalTab] = useState(() => defaultActiveTab ?? tabs[0] ?? "");
  const selectedTab = activeTab ?? internalTab;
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
    crossOffset: utilsOffset,
    setPopover: utilsPopoverRef,
    triggerRef: utilsTriggerRef,
  } = useNavbarOverlay();
  const {
    crossOffset: accountOffset,
    setPopover: accountPopoverRef,
    triggerRef: accountTriggerRef,
  } = useNavbarOverlay();
  const {
    crossOffset: moreOffset,
    setPopover: morePopoverRef,
    triggerRef: moreTriggerRef,
  } = useNavbarOverlay();

  const selectTab = useCallback(
    (label: string) => {
      if (activeTab === undefined) {
        setInternalTab(label);
      }
      onTabChange?.(label);
      onAction?.(label);
    },
    [activeTab, onAction, onTabChange],
  );

  const creditsLabel = `${user.credits ?? 0} Credits`;

  return (
    <div className="@container">
      <Surface className="py-3">
        <nav
          aria-label="Tunepane"
          className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-1.5"
        >
          <button
            aria-label="Tunepane home"
            className="inline-flex shrink-0 cursor-pointer items-center rounded-sm p-1 text-foreground focus-visible:outline-2 focus-visible:outline-focus"
            type="button"
            onClick={() => selectTab(tabs[0] ?? "Discover")}
          >
            {logo ?? <TunepaneLogo className="h-9" />}
          </button>

          <div className="flex max-w-full items-center gap-2">
            <Tabs
              className="w-auto min-w-0"
              selectedKey={selectedTab}
              variant="tertiary"
              onSelectionChange={(key) => selectTab(String(key))}
            >
              <Tabs.ListContainer>
                <Tabs.List aria-label="Main navigation">
                  {tabs.map((label) => (
                    <Tabs.Tab key={label} id={label}>
                      {label}
                      <Tabs.Indicator />
                    </Tabs.Tab>
                  ))}
                </Tabs.List>
              </Tabs.ListContainer>
            </Tabs>

            <Dropdown>
              <Button ref={utilsTriggerRef} variant="ghost">
                Utils <ChevronDown />
              </Button>
              <Dropdown.Popover
                ref={utilsPopoverRef}
                containerPadding={12}
                crossOffset={utilsOffset}
                placement="bottom"
              >
                <Dropdown.Menu aria-label="Utils" onAction={(key) => onAction?.(String(key))}>
                  {utilsItems.map(({icon: ItemIcon, id, label}) => {
                    const itemId = id ?? label;

                    return (
                      <Dropdown.Item key={itemId} id={itemId} textValue={label}>
                        {ItemIcon ? (
                          <ItemIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
                        ) : null}
                        <Label>{label}</Label>
                      </Dropdown.Item>
                    );
                  })}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>

          <SearchField
            aria-label="Search Tunepane"
            className="order-last w-full min-w-0 @min-[64rem]:order-none @min-[64rem]:w-auto @min-[64rem]:flex-1"
            variant="secondary"
            onSubmit={(value) => {
              const trimmed = value.trim();

              if (trimmed) onSearch?.(trimmed);
            }}
          >
            <SearchField.Group className="w-full">
              <SearchField.SearchIcon />
              <SearchField.Input className="min-w-0 flex-1" placeholder={searchPlaceholder} />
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
                      ref={accountTriggerRef}
                      aria-label="Account menu"
                      className="flex items-center gap-2"
                    >
                      <motion.span
                        animate={{opacity: 1}}
                        className="flex items-center gap-2"
                        initial={reduceMotion ? false : {opacity: 0}}
                        transition={{duration: 0.18}}
                      >
                        <TunePaneUserAvatar user={user} />
                        <ChevronDown aria-hidden="true" className="size-4" />
                      </motion.span>
                    </Dropdown.Trigger>
                    <Dropdown.Popover
                      ref={accountPopoverRef}
                      className="min-w-56"
                      containerPadding={12}
                      crossOffset={accountOffset}
                      placement="bottom"
                    >
                      <AccountHeader className="px-3 pt-2.5 pb-1.5" user={user} />
                      <Dropdown.Menu
                        aria-label="Account"
                        onAction={(key) => onAction?.(String(key))}
                      >
                        <Dropdown.Section>
                          <Dropdown.Item
                            className="gap-3 py-2"
                            id={creditsLabel}
                            textValue={creditsLabel}
                          >
                            <TunepaneCredit className="size-5 shrink-0 text-foreground" />
                            <Label>{creditsLabel}</Label>
                            <Plus
                              aria-hidden="true"
                              className="ms-auto size-4 shrink-0 text-accent"
                            />
                          </Dropdown.Item>
                        </Dropdown.Section>
                        <Separator variant="secondary" />
                        <Dropdown.Section>
                          {accountItems.map(({icon: ItemIcon, id, label}) => {
                            const itemId = id ?? label;

                            return (
                              <Dropdown.Item
                                key={itemId}
                                className="gap-3 py-2"
                                id={itemId}
                                textValue={label}
                              >
                                {ItemIcon ? (
                                  <ItemIcon
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-muted"
                                  />
                                ) : null}
                                <Label>{label}</Label>
                              </Dropdown.Item>
                            );
                          })}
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
                    <SignInAction
                      signedIn={signedIn}
                      signingIn={signingIn}
                      onComplete={finishStroke}
                      onSignIn={onSignIn}
                    />
                  </motion.div>
                )}
              </div>
            </motion.div>

            <Dropdown>
              <Button ref={moreTriggerRef} isIconOnly aria-label="More options" variant="ghost">
                <Ellipsis />
              </Button>
              <Dropdown.Popover
                ref={morePopoverRef}
                className="min-w-52"
                containerPadding={12}
                crossOffset={moreOffset}
                placement="bottom"
              >
                <Dropdown.Menu
                  aria-label="More options"
                  onAction={(key) => onAction?.(String(key))}
                >
                  {moreGroups.map((group, index) => (
                    <Fragment key={group[0] ?? index}>
                      {index > 0 ? <Separator variant="secondary" /> : null}
                      <Dropdown.Section>{group.map(renderTextMenuItem)}</Dropdown.Section>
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
