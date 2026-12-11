"use client";

import type {TunepaneNowPlaying} from "./navigation-data";
import type {NavigationViewProps} from "./navigation-types";
import type {Key, ReactNode} from "react";

import {Bell, Ellipsis, Mail, Pause, Play, Upload, Wrench} from "lucide-react";
import {motion, useReducedMotion} from "motion/react";
import {Fragment, useCallback, useState} from "react";
import {cn} from "tailwind-variants";

import {Badge} from "../badge";
import {Button} from "../button";
import {Drawer} from "../drawer";
import {Label} from "../label";
import {Link} from "../link";
import {ListBox} from "../list-box";
import {ProgressBar} from "../progress-bar";
import {SearchField} from "../search-field";
import {Separator} from "../separator";
import {TunepaneLogo} from "../tunepane-icons";

import {NavigationInbox} from "./inbox-panels";
import {renderCredits, renderMenuItems} from "./menu-items";
import {AccountHeader, SignInAction, TunepaneUserAvatar} from "./primitives";

type SheetId = "account" | "messages" | "more" | "notifications" | "utils";

const SHEET_TITLES: Record<SheetId, string> = {
  account: "Account",
  messages: "Messages",
  more: "More",
  notifications: "Notifications",
  utils: "Utils",
};

function useSignInReveal(signedIn: boolean) {
  const [revealed, setRevealed] = useState(signedIn);

  if (!signedIn && revealed) setRevealed(false);

  const revealAccount = useCallback(() => {
    setRevealed(true);
  }, []);

  return {revealAccount, showAccount: signedIn && revealed};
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
      <Button
        isIconOnly
        aria-label={count ? `${label}, ${count} unread` : label}
        variant="ghost"
        onPress={onPress}
      >
        {icon}
      </Button>
      {count > 0 ? (
        <Badge className="tunepane-navigation-bar__badge" color="danger" size="sm">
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
      className="tunepane-navigation-bar__sheet-backdrop"
      isOpen={isOpen}
      UNSTABLE_portalContainer={portalContainer ?? undefined}
      onOpenChange={onOpenChange}
    >
      <Drawer.Content className="tunepane-navigation-bar__sheet-content" placement="bottom">
        <Drawer.Dialog className="tunepane-navigation-bar__sheet-dialog">
          <Drawer.Handle />
          <Drawer.Header
            className={headerAction ? "tunepane-navigation-bar__sheet-header" : undefined}
          >
            <Drawer.Heading>{title}</Drawer.Heading>
            {headerAction}
          </Drawer.Header>
          <Drawer.Body className="tunepane-navigation-bar__sheet-body">{children}</Drawer.Body>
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
  nowPlaying: TunepaneNowPlaying;
  onTogglePlayback: () => void;
}) {
  return (
    <div className="tunepane-navigation-bar__player" data-slot="tunepane-navigation-player">
      <ProgressBar
        aria-label="Playback progress"
        className="tunepane-navigation-bar__progress"
        value={nowPlaying.progress}
      >
        <ProgressBar.Track className="tunepane-navigation-bar__progress-track">
          <ProgressBar.Fill className="tunepane-navigation-bar__progress-fill" />
        </ProgressBar.Track>
      </ProgressBar>
      <div className="tunepane-navigation-bar__track">
        <img
          alt=""
          className="tunepane-navigation-bar__artwork"
          decoding="async"
          src={nowPlaying.artworkUrl}
        />
        <div className="tunepane-navigation-bar__track-info">
          <p className="tunepane-navigation-bar__track-title">{nowPlaying.title}</p>
          <p className="tunepane-navigation-bar__track-artist">{nowPlaying.artist}</p>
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

export function MobileNavigation({
  accountItems,
  activeTab: active,
  children,
  classNames,
  guestUpload,
  logo,
  messages,
  moreGroups,
  notifications,
  nowPlaying,
  onAction,
  onInboxOpen,
  onSearch,
  onSignIn,
  portalContainer,
  renderInbox,
  searchField,
  searchPlaceholder = "Search tracks, people, playlists",
  selectTab,
  signedIn,
  signingIn,
  tabs,
  unreadMessages = 0,
  unreadNotifications = 0,
  user,
  utilsItems,
}: NavigationViewProps) {
  const [activeSheet, setActiveSheet] = useState<SheetId | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [localPlaying, setIsPlaying] = useState(true);
  const isPlaying = nowPlaying?.isPlaying ?? localPlaying;
  const reducedMotion = useReducedMotion();
  const fadeDuration = reducedMotion ? 0 : 0.2;
  const {revealAccount, showAccount} = useSignInReveal(signedIn);

  const hideSheet =
    !signedIn &&
    (activeSheet === "account" || activeSheet === "notifications" || activeSheet === "messages");

  if (hideSheet && isSheetOpen) setIsSheetOpen(false);

  const openSheet = (sheet: SheetId) => {
    if (sheet === "messages" || sheet === "notifications") onInboxOpen?.(sheet);
    setActiveSheet(sheet);
    setIsSheetOpen(true);
  };

  const closeSheet = useCallback(() => {
    setIsSheetOpen(false);
  }, []);

  const togglePlayback = useCallback(() => {
    const next = !isPlaying;

    if (nowPlaying?.isPlaying === undefined) setIsPlaying(next);
    onAction?.(next ? "Play" : "Pause");
  }, [isPlaying, onAction, nowPlaying?.isPlaying]);

  const handleSheetAction = useCallback(
    (key: Key) => {
      closeSheet();
      onAction?.(String(key));
    },
    [closeSheet, onAction],
  );

  const renderSheetBody = () => {
    switch (activeSheet) {
      case "notifications":
      case "messages":
        if (renderInbox) return renderInbox(activeSheet, closeSheet);

        return (
          <NavigationInbox
            embedded
            className={classNames?.inbox}
            close={closeSheet}
            kind={activeSheet}
            messages={messages}
            notifications={notifications}
            onAction={onAction}
          />
        );
      case "account":
        return (
          <div className="tunepane-navigation-bar__account-sheet">
            <AccountHeader className="tunepane-navigation-bar__mobile-account-header" user={user} />
            <ListBox
              aria-label="Account menu"
              className="tunepane-navigation-bar__list"
              selectionMode="none"
              onAction={handleSheetAction}
            >
              <ListBox.Section>{renderCredits(ListBox.Item, user?.credits)}</ListBox.Section>
              <Separator variant="secondary" />
              <ListBox.Section>{renderMenuItems(ListBox.Item, accountItems)}</ListBox.Section>
            </ListBox>
          </div>
        );
      case "utils":
        return (
          <ListBox
            aria-label="Utils"
            className="tunepane-navigation-bar__list"
            selectionMode="none"
            onAction={handleSheetAction}
          >
            {renderMenuItems(ListBox.Item, utilsItems)}
          </ListBox>
        );
      case "more":
        return (
          <ListBox
            aria-label="More options"
            className="tunepane-navigation-bar__list"
            selectionMode="none"
            onAction={handleSheetAction}
          >
            {moreGroups.map((group, index) => (
              <Fragment key={group[0] ?? index}>
                {index > 0 ? <Separator variant="secondary" /> : null}
                <ListBox.Section>
                  {group.map((label) => (
                    <ListBox.Item
                      key={label}
                      className="tunepane-navigation-bar__menu-item"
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
    !renderInbox && signedIn && activeSheet === "notifications" ? (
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
    <div className="tunepane-navigation-bar__mobile">
      <header
        className={cn("tunepane-navigation-bar__header", classNames?.header)}
        data-slot="tunepane-navigation-header"
      >
        <motion.div
          key={showAccount ? "account" : "guest"}
          animate={{opacity: 1}}
          className="tunepane-navigation-bar__header-content"
          initial={showAccount && !reducedMotion ? {opacity: 0} : false}
          transition={{duration: fadeDuration}}
        >
          {showAccount ? (
            <Button
              isIconOnly
              aria-label="Account"
              className="tunepane-navigation-bar__avatar-trigger"
              variant="ghost"
              onPress={() => openSheet("account")}
            >
              <TunepaneUserAvatar user={user} />
            </Button>
          ) : (
            <Button
              aria-label="Tunepane home"
              className="tunepane-navigation-bar__home"
              type="button"
              variant="ghost"
              onPress={() => tabs[0] && selectTab(tabs[0].id)}
            >
              {logo ?? <TunepaneLogo className="tunepane-navigation-bar__mobile-logo" />}
            </Button>
          )}
          <div className="tunepane-navigation-bar__header-actions">
            {!!guestUpload && !signedIn && (
              <Button
                isIconOnly
                aria-label="Upload"
                variant="ghost"
                onPress={() => onAction?.("Upload")}
              >
                <Upload />
              </Button>
            )}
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
          </div>
        </motion.div>
        <Button
          isIconOnly
          aria-label="More options"
          variant="ghost"
          onPress={() => openSheet("more")}
        >
          <Ellipsis />
        </Button>
      </header>

      <div
        className={cn("tunepane-navigation-bar__content", classNames?.content)}
        data-slot="tunepane-navigation-content"
      >
        {tabs.some((tab) => tab.id === active && tab.isSearch) ? (
          <div className="tunepane-navigation-bar__mobile-search">
            {searchField ?? (
              <SearchField
                autoFocus
                aria-label="Search Tunepane"
                className="tunepane-navigation-bar__search-group"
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
          </div>
        ) : null}
        {children}
      </div>

      <div className="tunepane-navigation-bar__footer-dock">
        {nowPlaying ? (
          <MobileMiniPlayer
            isPlaying={isPlaying}
            nowPlaying={nowPlaying}
            onTogglePlayback={togglePlayback}
          />
        ) : null}

        <nav
          aria-label="Primary"
          className={cn("tunepane-navigation-bar__bottom-bar", classNames?.bottomBar)}
          data-slot="tunepane-navigation-bottom-bar"
        >
          {tabs.map(({href, icon: Icon, id, label, mobileLabel}) => {
            const isActive = active === id;

            const content = (
              <>
                {Icon ? (
                  <Icon aria-hidden="true" className="tunepane-navigation-bar__tab-icon" />
                ) : null}
                <span className="tunepane-navigation-bar__tab-label">{mobileLabel ?? label}</span>
              </>
            );

            if (href)
              return (
                <Link
                  key={id}
                  aria-current={isActive ? "page" : undefined}
                  className="button tunepane-navigation-bar__tab"
                  href={href}
                >
                  {content}
                </Link>
              );

            return (
              <Button
                key={id}
                aria-current={isActive ? "page" : undefined}
                className="tunepane-navigation-bar__tab"
                variant="ghost"
                onPress={() => selectTab(id)}
              >
                {content}
              </Button>
            );
          })}

          <Button
            aria-expanded={!!isSheetOpen && activeSheet === "utils"}
            className="tunepane-navigation-bar__tab"
            variant="ghost"
            onPress={() => openSheet("utils")}
          >
            <Wrench aria-hidden="true" className="tunepane-navigation-bar__tab-icon" />
            <span className="tunepane-navigation-bar__tab-label">Utils</span>
          </Button>
        </nav>
      </div>

      <BottomSheet
        headerAction={sheetHeaderAction}
        isOpen={!!isSheetOpen && !hideSheet}
        portalContainer={portalContainer}
        title={activeSheet ? SHEET_TITLES[activeSheet] : ""}
        onOpenChange={setIsSheetOpen}
      >
        {!hideSheet && renderSheetBody()}
      </BottomSheet>
    </div>
  );
}
