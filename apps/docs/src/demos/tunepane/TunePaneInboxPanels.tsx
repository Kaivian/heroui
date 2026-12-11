"use client";

import type {TunePaneMessageItem, TunePaneNotificationItem} from "./shared/inbox-data";
import type {ReactNode} from "react";

import {Avatar, Button, EmptyState, Separator, Skeleton, TunepaneLogo} from "@heroui/react";
import {BadgeCheck, Bell, Mail, UserRound} from "lucide-react";
import {Fragment, useState} from "react";

import {MOCK_MESSAGES, MOCK_NOTIFICATIONS} from "./shared/inbox-data";

export type {TunePaneMessageItem, TunePaneNotificationItem} from "./shared/inbox-data";

export interface TunePaneInboxPanelProps {
  embedded?: boolean;
  footerLabel?: string;
  isLoading?: boolean;
  mockData?: boolean;
  onAction?: (action: string) => void;
}

export interface TunePaneNotificationsPanelProps extends TunePaneInboxPanelProps {
  items?: readonly TunePaneNotificationItem[];
  onToggleFollow?: (id: string, nextFollowing: boolean) => void;
}

export interface TunePaneMessagesPanelProps extends TunePaneInboxPanelProps {
  items?: readonly TunePaneMessageItem[];
}

const SKELETON_COUNT = 5;
const ROW_CLASS_NAME =
  "flex w-full cursor-pointer items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-default/50 focus-visible:outline-2 focus-visible:outline-focus";

interface InboxPanelLayoutProps {
  children: ReactNode;
  embedded: boolean;
  emptyDescription: string;
  emptyIcon: ReactNode;
  emptyTitle: string;
  footerLabel: string;
  headerAction?: ReactNode;
  isEmpty: boolean;
  isLoading: boolean;
  onFooterPress: () => void;
  renderSkeleton: () => ReactNode;
  scrollClassName: string;
  title: string;
}

function InboxPanelLayout({
  children,
  embedded,
  emptyDescription,
  emptyIcon,
  emptyTitle,
  footerLabel,
  headerAction,
  isEmpty,
  isLoading,
  onFooterPress,
  renderSkeleton,
  scrollClassName,
  title,
}: InboxPanelLayoutProps) {
  const listClassName = embedded ? "space-y-0.5" : scrollClassName;

  return (
    <div className="flex flex-col text-foreground">
      {embedded ? null : (
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <h3 className="text-base font-semibold tracking-tight text-(--focus)">{title}</h3>
          {headerAction}
        </div>
      )}

      {isLoading ? (
        <div className={listClassName}>
          {Array.from({length: SKELETON_COUNT}, (_, index) => (
            <Fragment key={index}>{renderSkeleton()}</Fragment>
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
          <span className="flex size-10 items-center justify-center rounded-md border border-separator/70 bg-default/50 text-(--focus)">
            {emptyIcon}
          </span>
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
            <p className="text-xs text-muted">{emptyDescription}</p>
          </div>
        </EmptyState>
      ) : (
        <div className={listClassName}>{children}</div>
      )}

      <Separator className={embedded ? "mt-2" : undefined} variant="secondary" />
      <div className={embedded ? "pt-1" : "p-1"}>
        <Button fullWidth size="sm" variant="ghost" onPress={onFooterPress}>
          {footerLabel}
        </Button>
      </div>
    </div>
  );
}

function NotificationSkeletonRow() {
  return (
    <div className="flex min-h-[72px] items-center gap-3 px-2 py-2">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-[92%]" />
        <Skeleton className="h-3.5 w-[68%]" />
        <div className="flex items-center gap-1.5 pt-0.5">
          <Skeleton className="size-3 shrink-0 rounded-full" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="size-10 shrink-0 rounded-md" />
    </div>
  );
}

function MessageSkeletonRow() {
  return (
    <div className="flex min-h-[64px] items-center gap-3 px-2 py-2.5">
      <Skeleton className="size-11 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-3.5 w-[88%]" />
      </div>
    </div>
  );
}

function TunepaneAvatarMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-separator/70 bg-[#131415]"
    >
      <TunepaneLogo className="h-5 text-[#f0f2f3]" />
    </span>
  );
}

function getNotificationActionText(item: TunePaneNotificationItem): string {
  if (item.type === "follow") return `${item.actor} started following you`;
  if (item.type === "mention") return `${item.actor} mentioned you: "${item.comment}"`;

  return `${item.actor} ${item.action} "${item.track}"`;
}

function NotificationRow({
  isFollowing,
  item,
  onSelect,
  onToggleFollow,
}: {
  isFollowing: boolean;
  item: TunePaneNotificationItem;
  onSelect: () => void;
  onToggleFollow: () => void;
}) {
  const details = (
    <>
      <Avatar className="size-10 shrink-0 rounded-full [--avatar-radius:9999px]">
        <Avatar.Image alt="" src={item.actorAvatarUrl} />
        <Avatar.Fallback>{item.actor.charAt(0)}</Avatar.Fallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-[13px] leading-snug text-muted">
          <span className="font-semibold text-foreground">{item.actor}</span>{" "}
          {item.type === "follow" ? (
            "started following you"
          ) : item.type === "mention" ? (
            <>mentioned you: &ldquo;{item.comment}&rdquo;</>
          ) : (
            <>
              {item.action} &ldquo;{item.track}&rdquo;
            </>
          )}
        </p>
        <div className="mt-1 flex items-center gap-1 text-xs text-muted">
          <UserRound aria-hidden="true" className="size-3 shrink-0" />
          <span>{item.time}</span>
        </div>
      </div>
    </>
  );

  if (item.type === "follow") {
    return (
      <div className="flex min-h-[72px] w-full items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-default/50">
        <button
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-focus"
          type="button"
          onClick={onSelect}
        >
          {details}
        </button>
        <Button
          className="shrink-0"
          size="sm"
          variant={isFollowing ? "secondary" : "primary"}
          onPress={onToggleFollow}
        >
          {isFollowing ? "Following" : "Follow back"}
        </Button>
      </div>
    );
  }

  return (
    <button className={`min-h-[72px] ${ROW_CLASS_NAME}`} type="button" onClick={onSelect}>
      {details}
      <img
        alt=""
        className="size-10 shrink-0 rounded-md border border-separator/50 object-cover"
        decoding="async"
        src={item.artworkUrl}
      />
    </button>
  );
}

export function TunePaneNotificationsPanel({
  embedded = false,
  footerLabel = "View all notifications",
  isLoading = false,
  items,
  mockData = true,
  onAction,
  onToggleFollow,
}: TunePaneNotificationsPanelProps) {
  const [followingOverrides, setFollowingOverrides] = useState<Record<string, boolean>>({});
  const resolvedItems = items ?? (mockData ? MOCK_NOTIFICATIONS : []);

  return (
    <InboxPanelLayout
      embedded={embedded}
      emptyDescription="Likes, reposts, and activity will show up here."
      emptyIcon={<Bell aria-hidden="true" className="size-4" />}
      emptyTitle="No notifications yet"
      footerLabel={footerLabel}
      isEmpty={resolvedItems.length === 0}
      isLoading={isLoading}
      renderSkeleton={() => <NotificationSkeletonRow />}
      scrollClassName="max-h-[376px] [scrollbar-gutter:stable] space-y-0.5 overflow-y-auto px-2 py-1"
      title="Notifications"
      headerAction={
        <Button size="sm" variant="ghost" onPress={() => onAction?.("Notification settings")}>
          Settings
        </Button>
      }
      onFooterPress={() => onAction?.("View all notifications")}
    >
      {resolvedItems.map((item) => {
        const isFollowing =
          item.type === "follow" ? (followingOverrides[item.id] ?? item.initialFollowing) : false;

        return (
          <NotificationRow
            key={item.id}
            isFollowing={isFollowing}
            item={item}
            onSelect={() => onAction?.(getNotificationActionText(item))}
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

export function TunePaneMessagesPanel({
  embedded = false,
  footerLabel = "View all messages",
  isLoading = false,
  items,
  mockData = true,
  onAction,
}: TunePaneMessagesPanelProps) {
  const resolvedItems = items ?? (mockData ? MOCK_MESSAGES : []);

  return (
    <InboxPanelLayout
      embedded={embedded}
      emptyDescription="Your conversations will appear here."
      emptyIcon={<Mail aria-hidden="true" className="size-4" />}
      emptyTitle="No messages yet"
      footerLabel={footerLabel}
      isEmpty={resolvedItems.length === 0}
      isLoading={isLoading}
      renderSkeleton={() => <MessageSkeletonRow />}
      scrollClassName="max-h-[336px] [scrollbar-gutter:stable] space-y-0.5 overflow-y-auto px-2 py-1"
      title="Messages"
      onFooterPress={() => onAction?.("View all messages")}
    >
      {resolvedItems.map((item) => (
        <button
          key={item.id}
          className={`min-h-[64px] py-2.5 ${ROW_CLASS_NAME}`}
          type="button"
          onClick={() => onAction?.(`Message from ${item.sender}`)}
        >
          {item.isOfficial ? (
            <TunepaneAvatarMark />
          ) : (
            <Avatar className="size-11 shrink-0 rounded-full [--avatar-radius:9999px]">
              <Avatar.Fallback className="bg-linear-to-br from-[#e0937e] via-[#c78d8a] to-[#87858c] text-transparent">
                {item.sender.charAt(0)}
              </Avatar.Fallback>
            </Avatar>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[13px] font-semibold text-foreground">
                <span className="truncate">{item.sender}</span>
                {item.verified ? (
                  <BadgeCheck aria-hidden="true" className="size-3.5 shrink-0 text-(--focus)" />
                ) : null}
              </span>
              <span className="shrink-0 text-xs text-muted">{item.date}</span>
            </div>
            <p className="mt-0.5 truncate text-[13px] text-muted">{item.preview}</p>
          </div>
        </button>
      ))}
    </InboxPanelLayout>
  );
}
