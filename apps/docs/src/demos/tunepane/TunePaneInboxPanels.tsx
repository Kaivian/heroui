"use client";

import type {TunePaneMessageItem, TunePaneNotificationItem} from "./shared/inbox-data";
import type {ReactNode} from "react";

import {Avatar, Button, EmptyState, Separator, Skeleton, TunepaneLogo} from "@heroui/react";
import {BadgeCheck, Bell, Mail, UserRound} from "lucide-react";
import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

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

type InboxPhase = "loading" | "resizing" | "revealed";

interface AnimatedInboxListProps<T> {
  className: string;
  embedded: boolean;
  emptyState: ReactNode;
  getKey: (item: T) => string;
  items: readonly T[];
  renderItem: (item: T) => ReactNode;
  renderSkeletonRow: (animated: boolean) => ReactNode;
  skeletonCount: number;
}

const ITEM_REVEAL_TRANSITION =
  "transition-[opacity,transform] duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
const SKELETON_FADE_TRANSITION =
  "transition-opacity duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

function AnimatedInboxList<T>({
  className,
  embedded,
  emptyState,
  getKey,
  items,
  renderItem,
  renderSkeletonRow,
  skeletonCount,
}: AnimatedInboxListProps<T>) {
  const [phase, setPhase] = useState<InboxPhase>("loading");
  const [skeletonsCleared, setSkeletonsCleared] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const resizingOverlayRef = useRef<HTMLDivElement>(null);
  const prevHeightRef = useRef<number | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      const prevHeight = contentRef.current?.getBoundingClientRect().height ?? null;

      prevHeightRef.current = prevHeight;
      if (!prefersReducedMotion && wrapper && prevHeight !== null) {
        wrapper.style.transition = "none";
        wrapper.style.willChange = "height";
        wrapper.style.height = `${prevHeight}px`;
      }
      setSkeletonsCleared(prefersReducedMotion);
      setPhase(prefersReducedMotion ? "revealed" : "resizing");
    }, 400);

    return () => {
      window.clearTimeout(timer);
      prevHeightRef.current = null;
      if (wrapper) {
        wrapper.style.transition = "";
        wrapper.style.willChange = "";
        wrapper.style.height = "";
      }
      setSkeletonsCleared(false);
      setPhase("loading");
    };
  }, []);

  useLayoutEffect(() => {
    if (phase !== "resizing") return;

    const wrapper = wrapperRef.current;
    const el = contentRef.current;
    const overlay = resizingOverlayRef.current;

    if (!wrapper || !el) return;

    const nextHeight = el.getBoundingClientRect().height;
    const prevHeight = prevHeightRef.current ?? nextHeight;

    if (Math.abs(nextHeight - prevHeight) < 2) {
      wrapper.style.transition = "";
      wrapper.style.willChange = "";
      wrapper.style.height = "";
      const rafId = window.requestAnimationFrame(() => setPhase("revealed"));

      return () => window.cancelAnimationFrame(rafId);
    }

    void wrapper.offsetHeight;
    wrapper.style.transition = "height 340ms cubic-bezier(0.4, 0, 0.2, 1)";
    wrapper.style.height = `${nextHeight}px`;

    if (overlay) {
      overlay.style.transition = "opacity 240ms cubic-bezier(0.4, 0, 0.2, 1)";
      overlay.style.opacity = "0";
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      wrapper.removeEventListener("transitionend", handleTransitionEnd);
      window.clearTimeout(fallbackTimer);
      wrapper.style.transition = "";
      wrapper.style.willChange = "";
      wrapper.style.height = "";
      setPhase("revealed");
    };

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target === wrapper && event.propertyName === "height") {
        finish();
      }
    };

    wrapper.addEventListener("transitionend", handleTransitionEnd);
    const fallbackTimer = window.setTimeout(finish, 420);

    return () => {
      finished = true;
      wrapper.removeEventListener("transitionend", handleTransitionEnd);
      window.clearTimeout(fallbackTimer);
    };
  }, [phase]);

  const staggeredCount = Math.min(items.length, skeletonCount);

  useEffect(() => {
    if (phase !== "revealed" || staggeredCount === 0) return;

    const clearDelay = Math.max(0, staggeredCount - 1) * 45 + 220;
    const timer = window.setTimeout(() => setSkeletonsCleared(true), clearDelay);

    return () => window.clearTimeout(timer);
  }, [phase, staggeredCount]);

  const showContent = phase !== "loading";
  const isRevealed = phase === "revealed";
  const showEmptyResizingSkeletons = phase === "resizing" && items.length === 0;
  const extraSkeletonCount =
    phase === "resizing" && items.length > 0 ? Math.max(0, skeletonCount - items.length) : 0;

  return (
    <div ref={wrapperRef} className="relative overflow-hidden [contain:paint]">
      <div ref={contentRef} className={className}>
        {showContent ? (
          items.length > 0 ? (
            items.map((item, index) => {
              const hasSkeletonOverlay = index < skeletonCount;
              const delayStyle = isRevealed
                ? {transitionDelay: `${Math.min(index, 7) * 45}ms`}
                : undefined;

              return (
                <div key={getKey(item)} className="relative">
                  <div
                    style={delayStyle}
                    className={`${ITEM_REVEAL_TRANSITION} ${
                      isRevealed
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-2 opacity-0"
                    }`}
                  >
                    {renderItem(item)}
                  </div>
                  {hasSkeletonOverlay && !skeletonsCleared ? (
                    <div
                      aria-hidden="true"
                      style={delayStyle}
                      className={`pointer-events-none absolute inset-0 ${SKELETON_FADE_TRANSITION} ${
                        isRevealed ? "opacity-0" : "opacity-100"
                      }`}
                    >
                      {renderSkeletonRow(false)}
                    </div>
                  ) : null}
                </div>
              );
            })
          ) : (
            <div className="overflow-hidden">
              <div
                className={`${ITEM_REVEAL_TRANSITION} ${
                  isRevealed
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-2 opacity-0"
                }`}
              >
                {emptyState}
              </div>
            </div>
          )
        ) : (
          Array.from({length: skeletonCount}, (_, index) => (
            <div key={index}>{renderSkeletonRow(true)}</div>
          ))
        )}
      </div>
      {showEmptyResizingSkeletons ? (
        <div
          ref={resizingOverlayRef}
          aria-hidden="true"
          className={
            embedded
              ? "pointer-events-none absolute inset-x-0 top-0 space-y-0.5 opacity-100"
              : "pointer-events-none absolute inset-x-0 top-0 [scrollbar-gutter:stable] space-y-0.5 overflow-y-auto px-2 py-1 opacity-100"
          }
        >
          {Array.from({length: skeletonCount}, (_, index) => (
            <div key={index}>{renderSkeletonRow(false)}</div>
          ))}
        </div>
      ) : null}
      {extraSkeletonCount > 0 ? (
        <div
          ref={resizingOverlayRef}
          aria-hidden="true"
          className={
            embedded
              ? "pointer-events-none mt-0.5 space-y-0.5 opacity-100"
              : "pointer-events-none -mt-0.5 [scrollbar-gutter:stable] space-y-0.5 overflow-y-auto px-2 pb-1 opacity-100"
          }
        >
          {Array.from({length: extraSkeletonCount}, (_, index) => (
            <div key={index}>{renderSkeletonRow(false)}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

interface InboxPanelLayoutProps {
  children: ReactNode;
  embedded: boolean;
  emptyDescription: string;
  emptyIcon: ReactNode;
  emptyTitle: string;
  footerLabel: string;
  headerAction?: ReactNode;
  isLoading: boolean;
  onFooterPress: () => void;
  renderSkeleton: (animated: boolean) => ReactNode;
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
  isLoading,
  onFooterPress,
  renderSkeleton,
  scrollClassName,
  title,
}: InboxPanelLayoutProps) {
  const rows = Children.toArray(children);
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
            <Fragment key={index}>{renderSkeleton(true)}</Fragment>
          ))}
        </div>
      ) : (
        <AnimatedInboxList
          className={listClassName}
          embedded={embedded}
          getKey={(item) => (isValidElement(item) ? String(item.key) : String(item))}
          items={rows}
          renderItem={(item) => item}
          renderSkeletonRow={renderSkeleton}
          skeletonCount={embedded ? rows.length || 1 : SKELETON_COUNT}
          emptyState={
            <EmptyState className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
              <span className="flex size-10 items-center justify-center rounded-md border border-separator/70 bg-default/50 text-(--focus)">
                {emptyIcon}
              </span>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
                <p className="text-xs text-muted">{emptyDescription}</p>
              </div>
            </EmptyState>
          }
        />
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

function NotificationSkeletonRow({animated}: {animated: boolean}) {
  return (
    <div className="flex min-h-[72px] items-center gap-3 px-2 py-2">
      <Skeleton
        animationType={animated ? undefined : "none"}
        className="size-10 shrink-0 rounded-full"
      />
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton animationType={animated ? undefined : "none"} className="h-3.5 w-[92%]" />
        <Skeleton animationType={animated ? undefined : "none"} className="h-3.5 w-[68%]" />
        <div className="flex items-center gap-1.5 pt-0.5">
          <Skeleton
            animationType={animated ? undefined : "none"}
            className="size-3 shrink-0 rounded-full"
          />
          <Skeleton animationType={animated ? undefined : "none"} className="h-3 w-20" />
        </div>
      </div>
      <Skeleton
        animationType={animated ? undefined : "none"}
        className="size-10 shrink-0 rounded-md"
      />
    </div>
  );
}

function MessageSkeletonRow({animated}: {animated: boolean}) {
  return (
    <div className="flex min-h-[64px] items-center gap-3 px-2 py-2.5">
      <Skeleton
        animationType={animated ? undefined : "none"}
        className="size-11 shrink-0 rounded-full"
      />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Skeleton animationType={animated ? undefined : "none"} className="h-3.5 w-24" />
          <Skeleton animationType={animated ? undefined : "none"} className="h-3 w-24" />
        </div>
        <Skeleton animationType={animated ? undefined : "none"} className="h-3.5 w-[88%]" />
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
      isLoading={isLoading}
      renderSkeleton={(animated) => <NotificationSkeletonRow animated={animated} />}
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
      isLoading={isLoading}
      renderSkeleton={(animated) => <MessageSkeletonRow animated={animated} />}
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
