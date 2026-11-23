"use client";

import type {NavigationViewProps} from "./navigation-types";
import type {ReactNode} from "react";

import {Bell, ChevronDown, Ellipsis, Mail, Upload} from "lucide-react";
import {motion, useReducedMotion} from "motion/react";
import {Fragment, useCallback, useLayoutEffect, useRef, useState} from "react";
import {cn} from "tailwind-variants";

import {Badge} from "../badge";
import {Button} from "../button";
import {Dropdown} from "../dropdown";
import {Label} from "../label";
import {Link} from "../link";
import {Popover} from "../popover";
import {SearchField} from "../search-field";
import {Separator} from "../separator";
import {Surface} from "../surface";
import {Tabs} from "../tabs";
import {TunepaneLogo} from "../tunepane-icons";

import {NavigationInbox} from "./inbox-panels";
import {renderCredits, renderMenuItems} from "./menu-items";
import {AccountHeader, SignInAction, TunepaneUserAvatar} from "./primitives";

function handleMenuTab(event: KeyboardEvent) {
  if (event.currentTarget instanceof HTMLElement) {
    delete event.currentTarget.dataset["pointerNavigation"];
  }
  if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
  if (!(event.target instanceof HTMLElement)) return;

  const menu = event.target.closest('[role="menu"]');

  if (!menu) return;

  const items = Array.from(
    menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])'),
  );
  const current = items.indexOf(event.target);
  const next = event.shiftKey
    ? (items[current - 1] ?? items.at(-1))
    : (items[current + 1] ?? items[0]);

  if (!next) return;
  event.preventDefault();
  event.stopPropagation();
  next.focus();
}

function handleMenuPointerMove(event: PointerEvent) {
  if (event.pointerType !== "mouse" || event.buttons || !(event.target instanceof Element)) return;
  const item = event.target.closest<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])');

  if (!item || !(event.currentTarget instanceof HTMLElement)) return;
  if (!event.currentTarget.dataset["pointerNavigation"]) {
    event.currentTarget.dataset["pointerNavigation"] = "true";
  }
  if (item.ownerDocument.activeElement !== item) item.focus({preventScroll: true});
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
    let menuWidth: number | undefined;
    const observer = new ResizeObserver((entries) => {
      // The vertical inbox resize leaves the horizontal popover offset unchanged.
      const reposition = entries.some((entry) => entry.target !== menu);
      const menuEntry = entries.find((entry) => entry.target === menu);
      const width = menuEntry?.borderBoxSize[0]?.inlineSize ?? menuEntry?.contentRect.width;

      if (reposition || (width !== undefined && width !== menuWidth)) update();
      if (width !== undefined) menuWidth = width;
    });

    observer.observe(nav);
    observer.observe(menu);
    observer.observe(trigger);

    if (menu.getAttribute("data-slot") === "dropdown-popover") {
      menu.addEventListener("keydown", handleMenuTab, true);
      menu.addEventListener("pointermove", handleMenuPointerMove, true);
    }

    return () => {
      menu.removeEventListener("keydown", handleMenuTab, true);
      menu.removeEventListener("pointermove", handleMenuPointerMove, true);
      observer.disconnect();
    };
  }, [menu, trigger]);

  return {crossOffset, setPopover, triggerRef};
}

function renderTextMenuItem(label: string) {
  return (
    <Dropdown.Item
      key={label}
      id={label}
      textValue={label}
      variant={label === "Sign out" ? "danger" : "default"}
    >
      <Label>{label}</Label>
    </Dropdown.Item>
  );
}

function InboxPopover({
  children,
  count = 0,
  icon: Icon,
  label,
  onOpen,
  portalContainer,
}: {
  count?: number;
  onOpen?: () => void;
  portalContainer?: Element | null;
  children: (close: () => void) => ReactNode;
  icon: typeof Bell;
  label: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const {crossOffset, setPopover, triggerRef} = useNavbarOverlay();

  return (
    <Popover
      isOpen={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (open) onOpen?.();
      }}
    >
      <Button
        ref={triggerRef}
        isIconOnly
        aria-label={count ? `${label}, ${count} unread` : label}
        variant="ghost"
      >
        <Badge.Anchor>
          <Icon />
          {count > 0 && (
            <Badge color="danger" size="sm">
              {count > 9 ? "9+" : count}
            </Badge>
          )}
        </Badge.Anchor>
      </Button>
      <Popover.Content
        ref={setPopover}
        className="tunepane-navigation-bar__inbox-popover"
        containerPadding={12}
        crossOffset={crossOffset}
        placement="bottom"
        UNSTABLE_portalContainer={portalContainer ?? undefined}
      >
        <Popover.Dialog aria-label={label} className="tunepane-navigation-bar__inbox-dialog">
          {children(() => setIsOpen(false))}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

const actionDuration = 0.16;
const actionVariants = {
  hidden: {opacity: 0, x: 6},
  visible: {opacity: 1, transition: {duration: actionDuration}, x: 0},
};
const actionStagger = 0.03;
const actionRevealDuration = actionDuration + 3 * actionStagger;

export function DesktopNavigation({
  accountItems,
  activeTab,
  classNames,
  guestUpload,
  logo,
  messages,
  moreGroups,
  notifications,
  onAction,
  onInboxOpen,
  onSearch,
  onSignIn,
  portalContainer,
  renderInbox,
  searchField,
  searchPlaceholder = "Search tracks, people, albums, playlist, mixsets",
  selectTab,
  signedIn,
  signingIn,
  tabs,
  unreadMessages,
  unreadNotifications,
  user,
  utilsItems,
}: NavigationViewProps) {
  const reduceMotion = useReducedMotion();
  const accountContent = useRef<HTMLDivElement>(null);
  const accountFrame = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"sign-in" | "fading" | "revealing" | "visible">(
    signedIn ? "visible" : "sign-in",
  );
  const finishStroke = useCallback(() => setPhase("fading"), []);
  const showActions = signedIn && (phase === "revealing" || phase === "visible");

  if (!signedIn && phase !== "sign-in") setPhase("sign-in");

  useLayoutEffect(() => {
    const content = accountContent.current;

    const frame = accountFrame.current;

    if (!content || !frame) return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        frame.style.width = `${entry.borderBoxSize[0]?.inlineSize ?? entry.contentRect.width}px`;
    });

    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  const {
    crossOffset: utilsOffset,
    setPopover: utilsPopover,
    triggerRef: utilsTrigger,
  } = useNavbarOverlay();
  const {
    crossOffset: accountOffset,
    setPopover: accountPopover,
    triggerRef: accountTrigger,
  } = useNavbarOverlay();
  const {
    crossOffset: moreOffset,
    setPopover: morePopover,
    triggerRef: moreTrigger,
  } = useNavbarOverlay();

  return (
    <div className="tunepane-navigation-bar__desktop">
      <Surface className="tunepane-navigation-bar__surface" data-slot="tunepane-navigation-surface">
        <nav
          aria-label="Tunepane"
          className={cn("tunepane-navigation-bar__bar", classNames?.bar)}
          data-slot="tunepane-navigation-desktop-bar"
        >
          <Button
            aria-label="Tunepane home"
            className="tunepane-navigation-bar__home"
            type="button"
            variant="ghost"
            onPress={() => tabs[0] && selectTab(tabs[0].id)}
          >
            {logo ?? <TunepaneLogo className="tunepane-navigation-bar__logo" />}
          </Button>

          <div className="tunepane-navigation-bar__sections">
            {tabs.every((tab) => tab.href) ? (
              <nav aria-label="Main navigation" className="tunepane-navigation-bar__routes">
                {tabs.map((tab) => (
                  <Link
                    key={tab.id}
                    aria-current={activeTab === tab.id ? "page" : undefined}
                    className="tunepane-navigation-bar__route"
                    href={tab.href}
                  >
                    {tab.label}
                  </Link>
                ))}
              </nav>
            ) : (
              <Tabs
                className="tunepane-navigation-bar__tabs"
                selectedKey={activeTab}
                variant="tertiary"
                onSelectionChange={(key) => selectTab(String(key))}
              >
                <Tabs.ListContainer>
                  <Tabs.List aria-label="Main navigation">
                    {tabs.map(({id, label}) => (
                      <Tabs.Tab key={id} id={id}>
                        {label}
                        <Tabs.Indicator className="tunepane-navigation-bar__indicator" />
                      </Tabs.Tab>
                    ))}
                  </Tabs.List>
                </Tabs.ListContainer>
              </Tabs>
            )}

            <Dropdown>
              <Button ref={utilsTrigger} variant="ghost">
                Utils <ChevronDown />
              </Button>
              <Dropdown.Popover
                ref={utilsPopover}
                containerPadding={12}
                crossOffset={utilsOffset}
                placement="bottom"
                UNSTABLE_portalContainer={portalContainer ?? undefined}
              >
                <Dropdown.Menu aria-label="Utils" onAction={(key) => onAction?.(String(key))}>
                  {renderMenuItems(Dropdown.Item, utilsItems, true)}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>

          {searchField != null ? (
            <div className="tunepane-navigation-bar__search">{searchField}</div>
          ) : (
            <SearchField
              aria-label="Search Tunepane"
              className="tunepane-navigation-bar__search"
              variant="secondary"
              onSubmit={onSearch}
            >
              <SearchField.Group className="tunepane-navigation-bar__search-group">
                <SearchField.SearchIcon />
                <SearchField.Input
                  className="tunepane-navigation-bar__search-input"
                  placeholder={searchPlaceholder}
                />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          )}

          <div className="tunepane-navigation-bar__account-actions">
            {!!guestUpload && !signedIn && (
              <Button variant="ghost" onPress={() => onAction?.("Upload")}>
                <Upload /> Upload
              </Button>
            )}
            <div
              ref={accountFrame}
              className="tunepane-navigation-bar__account-frame"
              style={{
                transitionDuration: phase === "revealing" ? `${actionRevealDuration}s` : "180ms",
              }}
            >
              <div ref={accountContent} className="tunepane-navigation-bar__account-content">
                {showActions ? (
                  <motion.div
                    key="actions"
                    animate="visible"
                    className="tunepane-navigation-bar__actions"
                    inert={phase === "revealing" && !reduceMotion}
                    initial={phase === "revealing" && !reduceMotion ? "hidden" : false}
                    variants={{
                      visible: {
                        transition: {
                          staggerChildren: reduceMotion ? 0 : actionStagger,
                          staggerDirection: -1,
                        },
                      },
                    }}
                    onAnimationComplete={() =>
                      setPhase((current) => (current === "revealing" ? "visible" : current))
                    }
                  >
                    <motion.div
                      className="tunepane-navigation-bar__action"
                      variants={actionVariants}
                    >
                      <Button variant="primary" onPress={() => onAction?.("Upload")}>
                        <Upload /> Upload
                      </Button>
                    </motion.div>
                    <motion.div
                      className="tunepane-navigation-bar__action"
                      variants={actionVariants}
                    >
                      <InboxPopover
                        count={unreadNotifications}
                        icon={Bell}
                        label="Notifications"
                        portalContainer={portalContainer}
                        onOpen={() => onInboxOpen?.("notifications")}
                      >
                        {(close) =>
                          renderInbox ? (
                            renderInbox("notifications", close)
                          ) : (
                            <NavigationInbox
                              className={classNames?.inbox}
                              close={close}
                              kind="notifications"
                              notifications={notifications}
                              onAction={onAction}
                            />
                          )
                        }
                      </InboxPopover>
                    </motion.div>
                    <motion.div
                      className="tunepane-navigation-bar__action"
                      variants={actionVariants}
                    >
                      <InboxPopover
                        count={unreadMessages}
                        icon={Mail}
                        label="Messages"
                        portalContainer={portalContainer}
                        onOpen={() => onInboxOpen?.("messages")}
                      >
                        {(close) =>
                          renderInbox ? (
                            renderInbox("messages", close)
                          ) : (
                            <NavigationInbox
                              className={classNames?.inbox}
                              close={close}
                              kind="messages"
                              messages={messages}
                              onAction={onAction}
                            />
                          )
                        }
                      </InboxPopover>
                    </motion.div>
                    <motion.div
                      className="tunepane-navigation-bar__action"
                      variants={actionVariants}
                    >
                      <Dropdown>
                        <Dropdown.Trigger
                          ref={accountTrigger}
                          aria-label="Account menu"
                          className="tunepane-navigation-bar__account-trigger"
                        >
                          <TunepaneUserAvatar user={user} />
                          <ChevronDown
                            aria-hidden="true"
                            className="tunepane-navigation-bar__chevron"
                          />
                        </Dropdown.Trigger>
                        <Dropdown.Popover
                          ref={accountPopover}
                          className="tunepane-navigation-bar__account-popover"
                          containerPadding={12}
                          crossOffset={accountOffset}
                          placement="bottom"
                          UNSTABLE_portalContainer={portalContainer ?? undefined}
                        >
                          <AccountHeader
                            className="tunepane-navigation-bar__account-header"
                            user={user}
                          />
                          <Dropdown.Menu
                            aria-label="Account"
                            onAction={(key) => onAction?.(String(key))}
                          >
                            <Dropdown.Section>
                              {renderCredits(Dropdown.Item, user?.credits)}
                            </Dropdown.Section>
                            <Separator variant="secondary" />
                            <Dropdown.Section>
                              {renderMenuItems(Dropdown.Item, accountItems)}
                            </Dropdown.Section>
                          </Dropdown.Menu>
                        </Dropdown.Popover>
                      </Dropdown>
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{opacity: phase === "fading" ? 0 : 1}}
                    transition={{duration: reduceMotion ? 0 : 0.12}}
                    onAnimationComplete={() => {
                      if (signedIn && phase === "fading")
                        setPhase(reduceMotion ? "visible" : "revealing");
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
            </div>

            <Dropdown>
              <Button ref={moreTrigger} isIconOnly aria-label="More options" variant="ghost">
                <Ellipsis />
              </Button>
              <Dropdown.Popover
                ref={morePopover}
                className="tunepane-navigation-bar__more-popover"
                containerPadding={12}
                crossOffset={moreOffset}
                placement="bottom"
                UNSTABLE_portalContainer={portalContainer ?? undefined}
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
