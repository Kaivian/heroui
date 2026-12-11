"use client";

import type {TunepaneMessageItem, TunepaneNotificationItem} from "./inbox-data";
import type {CSSProperties, ReactNode} from "react";

import {BadgeCheck, Bell, Mail, UserRound} from "lucide-react";
import {Children, useEffect, useLayoutEffect, useRef, useState} from "react";
import {cn} from "tailwind-variants";

import {Avatar} from "../avatar";
import {Button} from "../button";
import {EmptyState} from "../empty-state";
import {Separator} from "../separator";
import {Skeleton} from "../skeleton";
import {TunepaneLogo} from "../tunepane-icons";

import {TunepaneUserAvatar} from "./primitives";

export type {TunepaneMessageItem, TunepaneNotificationItem} from "./inbox-data";

export interface TunepaneInboxPanelProps {
  className?: string;
  embedded?: boolean;
  footerLabel?: string;
  isLoading?: boolean;
  onAction?: (action: string) => void;
}

export interface TunepaneNotificationsPanelProps extends TunepaneInboxPanelProps {
  items?: readonly TunepaneNotificationItem[];
  onSelect?: (item: TunepaneNotificationItem) => void;
  onToggleFollow?: (id: string, nextFollowing: boolean) => void;
}

export interface TunepaneMessagesPanelProps extends TunepaneInboxPanelProps {
  items?: readonly TunepaneMessageItem[];
  onSelect?: (item: TunepaneMessageItem) => void;
}

type Part = "avatar" | "title" | "preview" | "icon" | "time" | "end";

function InboxPart({
  children,
  className = "",
  part,
}: {
  children: ReactNode;
  className?: string;
  part: Part;
}) {
  return (
    <span className={`tunepane-navigation-bar__inbox-part ${className}`} data-inbox-part={part}>
      <span>{children}</span>
    </span>
  );
}

interface Placeholder {
  key: string;
  row: number;
  x: number | string;
  y: number;
  width: number | string;
  height: number;
  round: boolean;
}

type InboxKind = "messages" | "notifications";

const genericRowCount = 5;
const rowDelay = (index: number) => Math.min(index, genericRowCount - 1) * 24;
const exitStagger = 24;

function createLoadingLayout(rowHeight: number, template: Omit<Placeholder, "row">[]) {
  const gap = 2;
  const parts = Array.from({length: genericRowCount}, (_, row) =>
    template.map((part) => ({
      ...part,
      key: `${row}-${part.key}-0`,
      row,
      y: row * (rowHeight + gap) + part.y,
    })),
  ).flat();

  return {
    byKey: new Map(parts.map((part) => [part.key, part])),
    height: genericRowCount * (rowHeight + gap) - gap,
    parts,
  };
}

const loadingLayouts = {
  messages: createLoadingLayout(64, [
    {height: 44, key: "avatar", round: true, width: 44, x: 8, y: 10},
    {height: 13, key: "title", round: false, width: "calc((100% - 80px) * 0.42)", x: 64, y: 14},
    {height: 12, key: "time", round: false, width: "22%", x: "calc(78% - 8px)", y: 15},
    {height: 13, key: "preview", round: false, width: "calc((100% - 72px) * 0.86)", x: 64, y: 35},
  ]),
  notifications: createLoadingLayout(72, [
    {height: 40, key: "avatar", round: true, width: 40, x: 8, y: 16},
    {height: 14, key: "title", round: false, width: "calc((100% - 120px) * 0.9)", x: 60, y: 12},
    {height: 14, key: "preview", round: false, width: "calc((100% - 120px) * 0.7)", x: 60, y: 31},
    {height: 12, key: "time", round: false, width: "calc((100% - 120px) * 0.4)", x: 60, y: 51},
    {height: 40, key: "end", round: false, width: 40, x: "calc(100% - 48px)", y: 16},
  ]),
} satisfies Record<InboxKind, ReturnType<typeof createLoadingLayout>>;

function measureList(list: HTMLDivElement, overlay: HTMLDivElement, genericHeight: number) {
  const bounds = list.getBoundingClientRect();
  const scale = bounds.width / list.offsetWidth || 1;
  const parts: Placeholder[] = [];

  Array.from(list.children).forEach((row, index) => {
    const content = row.firstElementChild;

    if (!content) return;
    const rowTop = row.getBoundingClientRect().top;
    const contentTop = content.getBoundingClientRect().top;

    for (const element of content.querySelectorAll<HTMLElement>("[data-inbox-part]")) {
      const part = element.dataset["inboxPart"];
      const clip = element.closest("p")?.getBoundingClientRect() ?? element.getBoundingClientRect();
      const lines = new Map<number, {left: number; right: number; bottom: number}>();

      for (const rect of element.getClientRects()) {
        const top = Math.max(rect.top, clip.top);
        const bottom = Math.min(rect.bottom, clip.bottom);
        const left = Math.max(rect.left, clip.left);
        const right = Math.min(rect.right, clip.right);

        if (bottom <= top || right <= left) continue;
        const line = lines.get(top);

        lines.set(top, {
          bottom,
          left: Math.min(line?.left ?? left, left),
          right: Math.max(line?.right ?? right, right),
        });
      }

      Array.from(lines).forEach(([top, line], lineIndex) => {
        // The second notification line grows from the generic preview bar.
        const key = part === "title" && lineIndex === 1 ? "preview-0" : `${part}-${lineIndex}`;
        const lineHeight = (line.bottom - top) / scale;
        const isText = part === "title" || part === "preview" || part === "time";
        const insetY = isText ? Math.min(2, lineHeight / 4) : 0;

        parts.push({
          height: lineHeight - 2 * insetY,
          key: `${index}-${key}`,
          round: part === "avatar" || part === "icon",
          row: index,
          width: (line.right - line.left) / scale,
          x: (line.left - bounds.left) / scale,
          y: (rowTop - bounds.top + top - contentTop) / scale + insetY,
        });
      });
    }
  });

  // Keep the generic boxes in layout and move their painted layers to the measured rows.
  const origins = new Map<string, {x: number; y: number; width: number; height: number}>();

  for (const box of overlay.querySelectorAll<HTMLElement>("[data-origin]")) {
    const style = getComputedStyle(box);

    origins.set(box.dataset["origin"]!, {
      height: parseFloat(style.height),
      width: parseFloat(style.width),
      x: parseFloat(style.left),
      y: parseFloat(style.top),
    });
  }

  const viewport = list.parentElement?.parentElement;
  const height = list.offsetHeight;
  const style = viewport && getComputedStyle(viewport);
  const limit = style
    ? parseFloat(style.maxHeight) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    : NaN;

  return {capped: Math.min(height, genericHeight) >= limit, height, origins, parts};
}

interface InboxPanelLayoutProps {
  className?: string;
  children: ReactNode;
  embedded: boolean;
  emptyDescription: string;
  emptyIcon: ReactNode;
  emptyTitle: string;
  footerLabel: string;
  headerAction?: ReactNode;
  kind: InboxKind;
  isLoading: boolean;
  onFooterPress: () => void;
  scrollClassName: string;
  title: string;
}

function InboxPanelLayout({
  children,
  className,
  embedded,
  emptyDescription,
  emptyIcon,
  emptyTitle,
  footerLabel,
  headerAction,
  isLoading,
  kind,
  onFooterPress,
  scrollClassName,
  title,
}: InboxPanelLayoutProps) {
  const {byKey: genericByKey, height: genericHeight, parts: genericParts} = loadingLayouts[kind];
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setInitialLoading(false), 240);

    return () => window.clearTimeout(timer);
  }, []);
  const loading = isLoading || initialLoading;
  const itemCount = Children.count(children);
  const showEmpty = !loading && itemCount === 0;
  const overlayRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<ReturnType<typeof measureList> | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [cleared, setCleared] = useState(false);

  const emptyVisible = showEmpty && revealed;
  const [emptyHeight, setEmptyHeight] = useState<number | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;

    if (!emptyVisible || !list) return;
    const observer = new ResizeObserver(() => setEmptyHeight(list.offsetHeight));

    observer.observe(list);

    return () => observer.disconnect();
  }, [emptyVisible]);

  const rowDuration = embedded ? 200 : 160;
  const exitDuration = embedded ? 150 : 120;
  const resizeTime = embedded ? 250 : 200;
  const surplus = Math.max(0, genericRowCount - itemCount);
  const exitTime = surplus ? (surplus - 1) * exitStagger + exitDuration : 0;

  const resizeDuration = Math.max(resizeTime, exitTime);

  if (loading && (layout || revealed || cleared)) {
    setLayout(null);
    setRevealed(false);
    setCleared(false);
  }

  useLayoutEffect(() => {
    const list = listRef.current;

    const overlay = overlayRef.current;

    if (loading || showEmpty || revealed || !list || !overlay) return;
    const observer = new ResizeObserver(() => setLayout(measureList(list, overlay, genericHeight)));

    observer.observe(list);

    return () => observer.disconnect();
  }, [loading, revealed, children, genericHeight, showEmpty]);

  useEffect(() => {
    if (loading || revealed || (!showEmpty && !layout)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = showEmpty ? exitDuration : resizeDuration;
    const timer = window.setTimeout(() => setRevealed(true), reduced ? 0 : duration);

    return () => window.clearTimeout(timer);
  }, [loading, showEmpty, layout, revealed, resizeDuration, exitDuration]);

  useEffect(() => {
    if (!revealed || showEmpty) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => setCleared(true),
      reduced ? 0 : rowDelay(itemCount - 1) + rowDuration,
    );

    return () => window.clearTimeout(timer);
  }, [revealed, itemCount, showEmpty, rowDuration]);

  const targets = new Map(layout?.parts.map((part) => [part.key, part]));
  const parts = layout
    ? [
        ...genericParts.map((part) => targets.get(part.key) ?? part),
        ...layout.parts.filter((part) => !genericByKey.has(part.key)),
      ]
    : genericParts;
  const listClassName = embedded ? "tunepane-navigation-bar__inbox-list" : scrollClassName;

  return (
    <div
      className={cn("tunepane-navigation-bar__inbox", className)}
      data-slot="tunepane-navigation-inbox"
    >
      {embedded ? null : (
        <div className="tunepane-navigation-bar__inbox-header">
          <h3 className="tunepane-navigation-bar__inbox-title">{title}</h3>
          {headerAction}
        </div>
      )}

      <div aria-busy={!revealed} className={listClassName}>
        <div
          className="tunepane-navigation-bar__inbox-stage"
          data-capped={(!emptyVisible && layout?.capped) || undefined}
          data-shrinking={(surplus > 0 && layout && layout.height < genericHeight) || undefined}
          style={
            {
              "--inbox-resize-time": `${resizeDuration}ms`,
              "--inbox-row-time": `${rowDuration}ms`,
              height: emptyVisible
                ? (emptyHeight ?? genericHeight)
                : cleared
                  ? undefined
                  : (layout?.height ?? genericHeight),
            } as CSSProperties
          }
        >
          <div ref={listRef} className="tunepane-navigation-bar__inbox-list">
            {emptyVisible ? (
              <EmptyState
                className="tunepane-navigation-bar__empty"
                style={{animationDuration: `${rowDuration}ms`}}
              >
                <span className="tunepane-navigation-bar__empty-icon">{emptyIcon}</span>
                <div className="tunepane-navigation-bar__inbox-list">
                  <p className="tunepane-navigation-bar__empty-title">{emptyTitle}</p>
                  <p className="tunepane-navigation-bar__empty-description">{emptyDescription}</p>
                </div>
              </EmptyState>
            ) : (
              Children.map(children, (row, index) => (
                <div>
                  <div
                    className="tunepane-navigation-bar__inbox-item"
                    data-loading={!revealed || undefined}
                    inert={!revealed}
                    style={{transitionDelay: revealed ? `${rowDelay(index)}ms` : undefined}}
                  >
                    {row}
                  </div>
                </div>
              ))
            )}
          </div>
          {!cleared && !emptyVisible && (
            <div
              ref={overlayRef}
              inert
              aria-hidden="true"
              className="tunepane-navigation-bar__skeleton-layer"
              style={{opacity: showEmpty ? 0 : 1, transitionDuration: `${exitDuration}ms`}}
            >
              {parts.map((part) => {
                const removed = layout && !targets.has(part.key);

                const exitingRow = removed && part.row >= itemCount;
                const delay = exitingRow
                  ? (genericRowCount - 1 - part.row) * exitStagger
                  : revealed
                    ? rowDelay(part.row)
                    : 0;
                const base = genericByKey.get(part.key) ?? part;
                const origin = layout?.origins.get(part.key);
                let transform: string | undefined;

                if (removed) {
                  if (!exitingRow) transform = "scaleX(0)";
                } else if (
                  origin &&
                  typeof part.x === "number" &&
                  typeof part.width === "number" &&
                  origin.width > 0
                ) {
                  transform = `translate(${part.x - origin.x}px, ${part.y - origin.y}px) scale(${part.width / origin.width}, ${part.height / origin.height})`;
                }

                return (
                  <div
                    key={part.key}
                    className="tunepane-navigation-bar__inbox-placeholder"
                    data-entering={!genericByKey.has(part.key) || undefined}
                    data-exiting={exitingRow || undefined}
                    data-origin={genericByKey.has(part.key) ? part.key : undefined}
                    style={{
                      height: base.height,
                      left: base.x,
                      opacity: removed || revealed ? 0 : 1,
                      top: base.y,
                      transform,
                      transitionDelay: delay ? `${delay}ms` : undefined,
                      transitionDuration: exitingRow ? `${exitDuration}ms` : undefined,
                      width: base.width,
                    }}
                  >
                    <Skeleton
                      className="tunepane-navigation-bar__skeleton"
                      data-round={part.round || undefined}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Separator
        className={embedded ? "tunepane-navigation-bar__embedded-separator" : undefined}
        variant="secondary"
      />
      <div
        className={
          embedded ? "tunepane-navigation-bar__embedded-footer" : "tunepane-navigation-bar__footer"
        }
      >
        <Button fullWidth size="sm" variant="ghost" onPress={onFooterPress}>
          {footerLabel}
        </Button>
      </div>
    </div>
  );
}

function TunepaneAvatarMark() {
  return (
    <span aria-hidden="true" className="tunepane-navigation-bar__official-avatar">
      <TunepaneLogo className="tunepane-navigation-bar__official-logo" />
    </span>
  );
}

function NotificationRow({
  isFollowing,
  item,
  onSelect,
  onToggleFollow,
}: {
  isFollowing: boolean;
  item: TunepaneNotificationItem;
  onSelect: () => void;
  onToggleFollow: () => void;
}) {
  const details = (
    <>
      <InboxPart className="tunepane-navigation-bar__actor" part="avatar">
        <TunepaneUserAvatar
          className="tunepane-navigation-bar__actor-avatar"
          user={{avatarUrl: item.actorAvatarUrl, name: item.actor}}
        />
      </InboxPart>
      <div className="tunepane-navigation-bar__details">
        <p className="tunepane-navigation-bar__notification-title">
          <InboxPart part="title">
            <span className="tunepane-navigation-bar__actor-name">{item.actor}</span>{" "}
            {item.type === "follow" ? (
              "started following you"
            ) : item.type === "mention" ? (
              <>mentioned you: &ldquo;{item.comment}&rdquo;</>
            ) : (
              <>
                {item.action} &ldquo;{item.track}&rdquo;
              </>
            )}
          </InboxPart>
        </p>
        <div className="tunepane-navigation-bar__timestamp">
          <InboxPart className="tunepane-navigation-bar__user-icon" part="icon">
            <UserRound aria-hidden="true" className="tunepane-navigation-bar__user-glyph" />
          </InboxPart>
          <InboxPart part="time">{item.time}</InboxPart>
        </div>
      </div>
    </>
  );

  if (item.type === "follow") {
    return (
      <div className="tunepane-navigation-bar__follow-row">
        <Button
          className="tunepane-navigation-bar__follow-trigger"
          variant="ghost"
          onPress={onSelect}
        >
          {details}
        </Button>
        <InboxPart className="tunepane-navigation-bar__follow-action" part="end">
          <Button
            className="tunepane-navigation-bar__follow-button"
            size="sm"
            variant={isFollowing ? "secondary" : "primary"}
            onPress={onToggleFollow}
          >
            {isFollowing ? "Following" : "Follow back"}
          </Button>
        </InboxPart>
      </div>
    );
  }

  return (
    <Button
      className="tunepane-navigation-bar__notification-row"
      variant="ghost"
      onPress={onSelect}
    >
      {details}
      <InboxPart className="tunepane-navigation-bar__thumbnail" part="end">
        <img
          alt=""
          className="tunepane-navigation-bar__thumbnail-image"
          decoding="async"
          src={item.artworkUrl}
        />
      </InboxPart>
    </Button>
  );
}

export function TunepaneNotificationsPanel({
  className,
  embedded = false,
  footerLabel = "View all notifications",
  isLoading = false,
  items = [],
  onAction,
  onSelect,
  onToggleFollow,
}: TunepaneNotificationsPanelProps) {
  const [followingOverrides, setFollowingOverrides] = useState<Record<string, boolean>>({});

  return (
    <InboxPanelLayout
      className={className}
      embedded={embedded}
      emptyDescription="Likes, reposts, and activity will show up here."
      emptyIcon={<Bell aria-hidden="true" className="tunepane-navigation-bar__empty-glyph" />}
      emptyTitle="No notifications yet"
      footerLabel={footerLabel}
      isLoading={isLoading}
      kind="notifications"
      scrollClassName="tunepane-navigation-bar__notifications"
      title="Notifications"
      headerAction={
        <Button size="sm" variant="ghost" onPress={() => onAction?.("Notification settings")}>
          Settings
        </Button>
      }
      onFooterPress={() => onAction?.("View all notifications")}
    >
      {items.map((item) => {
        const isFollowing =
          item.type === "follow" ? (followingOverrides[item.id] ?? item.initialFollowing) : false;

        return (
          <NotificationRow
            key={item.id}
            isFollowing={isFollowing}
            item={item}
            onSelect={() => onSelect?.(item)}
            onToggleFollow={() => {
              const next = !isFollowing;

              setFollowingOverrides((prev) => ({...prev, [item.id]: next}));
              onToggleFollow?.(item.id, next);
            }}
          />
        );
      })}
    </InboxPanelLayout>
  );
}

export function TunepaneMessagesPanel({
  className,
  embedded = false,
  footerLabel = "View all messages",
  isLoading = false,
  items = [],
  onAction,
  onSelect,
}: TunepaneMessagesPanelProps) {
  return (
    <InboxPanelLayout
      className={className}
      embedded={embedded}
      emptyDescription="Your conversations will appear here."
      emptyIcon={<Mail aria-hidden="true" className="tunepane-navigation-bar__empty-glyph" />}
      emptyTitle="No messages yet"
      footerLabel={footerLabel}
      isLoading={isLoading}
      kind="messages"
      scrollClassName="tunepane-navigation-bar__messages"
      title="Messages"
      onFooterPress={() => onAction?.("View all messages")}
    >
      {items.map((item) => (
        <Button
          key={item.id}
          className="tunepane-navigation-bar__message-row"
          variant="ghost"
          onPress={() => onSelect?.(item)}
        >
          <InboxPart className="tunepane-navigation-bar__sender" part="avatar">
            {item.isOfficial ? (
              <TunepaneAvatarMark />
            ) : (
              <Avatar className="tunepane-navigation-bar__sender-avatar">
                <Avatar.Fallback className="tunepane-navigation-bar__sender-fallback">
                  {item.sender.charAt(0)}
                </Avatar.Fallback>
              </Avatar>
            )}
          </InboxPart>
          <div className="tunepane-navigation-bar__details">
            <div className="tunepane-navigation-bar__message-header">
              <span className="tunepane-navigation-bar__message-title">
                <InboxPart className="tunepane-navigation-bar__sender-name" part="title">
                  {item.sender}
                </InboxPart>
                {item.verified ? (
                  <InboxPart className="tunepane-navigation-bar__verified" part="icon">
                    <BadgeCheck
                      aria-hidden="true"
                      className="tunepane-navigation-bar__verified-icon"
                    />
                  </InboxPart>
                ) : null}
              </span>
              <InboxPart className="tunepane-navigation-bar__message-date" part="time">
                {item.date}
              </InboxPart>
            </div>
            <p className="tunepane-navigation-bar__preview">
              <InboxPart part="preview">{item.preview}</InboxPart>
            </p>
          </div>
        </Button>
      ))}
    </InboxPanelLayout>
  );
}

export function NavigationInbox({
  className,
  close,
  embedded,
  kind,
  messages,
  notifications,
  onAction,
}: {
  className?: string;
  close: () => void;
  embedded?: boolean;
  kind: InboxKind;
  messages?: TunepaneMessagesPanelProps;
  notifications?: TunepaneNotificationsPanelProps;
  onAction?: (action: string) => void;
}) {
  const handleAction = (action: string) => {
    close();
    onAction?.(action);
  };

  if (kind === "messages")
    return (
      <TunepaneMessagesPanel
        {...messages}
        className={cn(className, messages?.className)}
        embedded={embedded}
        onAction={handleAction}
        onSelect={(item) => {
          close();
          messages?.onSelect?.(item);
        }}
      />
    );

  return (
    <TunepaneNotificationsPanel
      {...notifications}
      className={cn(className, notifications?.className)}
      embedded={embedded}
      onAction={handleAction}
      onSelect={(item) => {
        close();
        notifications?.onSelect?.(item);
      }}
    />
  );
}
