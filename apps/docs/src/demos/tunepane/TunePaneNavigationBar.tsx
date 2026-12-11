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
import {Fragment, useCallback, useState} from "react";

import {
  DEFAULT_ACCOUNT_ITEMS,
  DEFAULT_DESKTOP_TABS,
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
  const close = useCallback(() => setIsOpen(false), []);
  const useCustomPanel = children === undefined && renderPanel !== undefined;

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button isIconOnly aria-label={label} variant="ghost">
        <Icon />
      </Button>
      <Popover.Content
        className={useCustomPanel ? popoverClassName : undefined}
        containerPadding={12}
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
  const {revealAccount, showAccount} = useSignInReveal(signedIn);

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
              <Button variant="ghost">
                Utils <ChevronDown />
              </Button>
              <Dropdown.Popover containerPadding={12} placement="bottom">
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

            {showAccount ? (
              <Dropdown>
                <Dropdown.Trigger aria-label="Account menu" className="flex items-center gap-2">
                  <TunePaneUserAvatar user={user} />
                  <ChevronDown aria-hidden="true" className="size-4" />
                </Dropdown.Trigger>
                <Dropdown.Popover className="min-w-56" containerPadding={12} placement="bottom end">
                  <AccountHeader className="px-3 pt-2.5 pb-1.5" user={user} />
                  <Dropdown.Menu aria-label="Account" onAction={(key) => onAction?.(String(key))}>
                    <Dropdown.Section>
                      <Dropdown.Item
                        className="gap-3 py-2"
                        id={creditsLabel}
                        textValue={creditsLabel}
                      >
                        <TunepaneCredit className="size-5 shrink-0 text-foreground" />
                        <Label>{creditsLabel}</Label>
                        <Plus aria-hidden="true" className="ms-auto size-4 shrink-0 text-accent" />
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
                              <ItemIcon aria-hidden="true" className="size-4 shrink-0 text-muted" />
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
              <SignInAction
                signedIn={signedIn}
                signingIn={signingIn}
                onComplete={revealAccount}
                onSignIn={onSignIn}
              />
            )}

            <Dropdown>
              <Button isIconOnly aria-label="More options" variant="ghost">
                <Ellipsis />
              </Button>
              <Dropdown.Popover className="min-w-52" containerPadding={12} placement="bottom end">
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
