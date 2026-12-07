"use client";

import type {ReactNode} from "react";

import {Avatar, Skeleton} from "@heroui/react";
import {BadgeCheck, Bell, Mail, UserRound} from "lucide-react";
import {useEffect, useLayoutEffect, useRef, useState} from "react";

export interface TunePaneInboxPanelProps {
  embedded?: boolean;
  mockData?: boolean;
  onAction?: (action: string) => void;
}

type InboxPhase = "loading" | "resizing" | "revealed";

interface AnimatedInboxListProps<T> {
  className: string;
  embedded: boolean;
  emptyState: ReactNode;
  getKey: (item: T) => string;
  items: readonly T[];
  mockData: boolean;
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
  mockData,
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
  }, [mockData]);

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

const NOTIFICATION_ITEMS = [
  {
    action: "liked your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/blue.jpg",
    id: "notif-1",
    time: "6 hours ago",
    track: "House Sang Chảnh - Style VAVH ...",
  },
  {
    action: "liked your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg",
    id: "notif-2",
    time: "6 hours ago",
    track: "Tiên Cảnh Trần Gian - VeeDee T...",
  },
  {
    action: "reposted your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/green.jpg",
    id: "notif-3",
    time: "6 hours ago",
    track: "Tiên Cảnh Trần Gian - VeeDee T...",
  },
  {
    action: "reposted your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/red.jpg",
    id: "notif-4",
    time: "6 hours ago",
    track: "174K Lộn Xộn - Vietmix Vinahou...",
  },
  {
    action: "liked your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/red.jpg",
    id: "notif-5",
    time: "6 hours ago",
    track: "174K Lộn Xộn - Vietmix Vinahou...",
  },
  {
    action: "liked your track",
    actor: "Theluc",
    actorAvatarUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/purple.jpg",
    artworkUrl: "https://heroui-assets.nyc3.cdn.digitaloceanspaces.com/avatars/orange.jpg",
    id: "notif-6",
    time: "6 hours ago",
    track: "Foreign Sound Vol.1 - Bass Tec...",
  },
] as const;

const NOTIFICATION_SKELETON_COUNT = 5;

const MESSAGE_ITEMS = [
  {
    date: "13 September 2026",
    id: "msg-1",
    isOfficial: true,
    preview: 'Hi PowD, It looks like your track "Girl Pho - Quynh Anh S...',
    sender: "Tunepane",
    verified: true,
  },
  {
    date: "26 July 2026",
    id: "msg-2",
    isOfficial: false,
    preview: "HI A&R, Thank you for your interest! I'm definitely open ...",
    sender: "Deleted user",
    verified: false,
  },
] as const;

const MESSAGE_SKELETON_COUNT = 5;

function renderNotificationSkeletonRow(animated: boolean) {
  const animationType = animated ? undefined : "none";

  return (
    <div className="flex min-h-[72px] items-center gap-3 rounded-[0.2rem] px-2 py-2">
      <Skeleton animationType={animationType} className="size-10 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton animationType={animationType} className="h-3.5 w-[92%]" />
        <Skeleton animationType={animationType} className="h-3.5 w-[68%]" />
        <div className="flex items-center gap-1.5 pt-0.5">
          <Skeleton animationType={animationType} className="size-3 shrink-0 rounded-full" />
          <Skeleton animationType={animationType} className="h-3 w-20" />
        </div>
      </div>
      <Skeleton animationType={animationType} className="size-10 shrink-0 rounded-[0.2rem]" />
    </div>
  );
}

function renderMessageSkeletonRow(animated: boolean) {
  const animationType = animated ? undefined : "none";

  return (
    <div className="flex min-h-[64px] items-center gap-3 rounded-[0.2rem] px-2 py-2.5">
      <Skeleton animationType={animationType} className="size-11 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <Skeleton animationType={animationType} className="h-3.5 w-24" />
          <Skeleton animationType={animationType} className="h-3 w-24" />
        </div>
        <Skeleton animationType={animationType} className="h-3.5 w-[88%]" />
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
      <svg className="h-5 w-auto" viewBox="0 -8 97 123">
        <path
          d="M12 13 57 0C64-2 70 3 70 10v12L39 31c-7 2-10 6-10 13v42l-14 4C7 92 0 87 0 79V29c0-8 4-13 12-16Z"
          fill="#f0f2f3"
        />
        <path
          d="m70 22 12-4c8-2 15 3 15 11v49c0 8-4 13-12 16l-43 13c-7 2-13-3-13-10V86l31-9c7-2 10-6 10-13Z"
          fill="#73d1ea"
        />
      </svg>
    </span>
  );
}

export function TunePaneNotificationsPanel({
  embedded = false,
  mockData = true,
  onAction,
}: TunePaneInboxPanelProps) {
  return (
    <div className="flex flex-col text-foreground">
      {embedded ? null : (
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <h3 className="text-base font-semibold tracking-tight text-(--focus)">Notifications</h3>
          <button
            className="cursor-pointer rounded-[0.2rem] px-1.5 py-0.5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-secondary/70 hover:text-(--focus) focus-visible:outline-2 focus-visible:outline-focus"
            type="button"
            onClick={() => onAction?.("Notification settings")}
          >
            Settings
          </button>
        </div>
      )}

      <AnimatedInboxList
        embedded={embedded}
        getKey={(item) => item.id}
        items={mockData ? NOTIFICATION_ITEMS : []}
        mockData={mockData}
        renderSkeletonRow={renderNotificationSkeletonRow}
        skeletonCount={NOTIFICATION_SKELETON_COUNT}
        className={
          embedded
            ? "space-y-0.5"
            : "max-h-[376px] [scrollbar-gutter:stable] space-y-0.5 overflow-y-auto px-2 py-1"
        }
        emptyState={
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
            <span className="flex size-10 items-center justify-center rounded-[0.2rem] border border-separator/70 bg-surface-secondary/60 text-(--focus)">
              <Bell aria-hidden="true" className="size-4" />
            </span>
            <div className="space-y-0.5">
              <p className="text-[13px] font-semibold text-foreground">No notifications yet</p>
              <p className="text-xs text-muted">Likes, reposts, and activity will show up here.</p>
            </div>
          </div>
        }
        renderItem={(item) => (
          <button
            className="flex min-h-[72px] w-full cursor-pointer items-center gap-3 rounded-[0.2rem] px-2 py-2 text-left transition-colors hover:bg-surface-secondary/70 focus-visible:outline-2 focus-visible:outline-focus"
            type="button"
            onClick={() => onAction?.(`${item.actor} ${item.action} "${item.track}"`)}
          >
            <Avatar className="size-10 shrink-0 rounded-full">
              <Avatar.Image alt="" src={item.actorAvatarUrl} />
              <Avatar.Fallback>{item.actor.charAt(0)}</Avatar.Fallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-[13px] leading-snug text-muted">
                <span className="font-semibold text-foreground">{item.actor}</span> {item.action}{" "}
                &ldquo;{item.track}&rdquo;
              </p>
              <div className="mt-1 flex items-center gap-1 text-xs text-muted">
                <UserRound aria-hidden="true" className="size-3 shrink-0" />
                <span>{item.time}</span>
              </div>
            </div>
            <img
              alt=""
              className="size-10 shrink-0 rounded-[0.2rem] border border-separator/50 object-cover"
              decoding="async"
              src={item.artworkUrl}
            />
          </button>
        )}
      />

      <div
        className={
          embedded ? "mt-2 border-t border-separator/60 pt-2" : "border-t border-separator/60"
        }
      >
        <button
          className={`w-full cursor-pointer px-3 py-2.5 text-center text-[13px] font-semibold text-foreground transition-colors hover:bg-surface-secondary/50 hover:text-(--focus) focus-visible:outline-2 focus-visible:outline-focus ${embedded ? "rounded-[0.2rem]" : "rounded-b-[0.375rem]"}`}
          type="button"
          onClick={() => onAction?.("View all notifications")}
        >
          View all notifications
        </button>
      </div>
    </div>
  );
}

export function TunePaneMessagesPanel({
  embedded = false,
  mockData = true,
  onAction,
}: TunePaneInboxPanelProps) {
  return (
    <div className="flex flex-col text-foreground">
      {embedded ? null : (
        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <h3 className="text-base font-semibold tracking-tight text-(--focus)">Messages</h3>
        </div>
      )}

      <AnimatedInboxList
        embedded={embedded}
        getKey={(item) => item.id}
        items={mockData ? MESSAGE_ITEMS : []}
        mockData={mockData}
        renderSkeletonRow={renderMessageSkeletonRow}
        skeletonCount={MESSAGE_SKELETON_COUNT}
        className={
          embedded
            ? "space-y-0.5"
            : "max-h-[336px] [scrollbar-gutter:stable] space-y-0.5 overflow-y-auto px-2 py-1"
        }
        emptyState={
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
            <span className="flex size-10 items-center justify-center rounded-[0.2rem] border border-separator/70 bg-surface-secondary/60 text-(--focus)">
              <Mail aria-hidden="true" className="size-4" />
            </span>
            <div className="space-y-0.5">
              <p className="text-[13px] font-semibold text-foreground">No messages yet</p>
              <p className="text-xs text-muted">Your conversations will appear here.</p>
            </div>
          </div>
        }
        renderItem={(item) => (
          <button
            className="flex min-h-[64px] w-full cursor-pointer items-center gap-3 rounded-[0.2rem] px-2 py-2.5 text-left transition-colors hover:bg-surface-secondary/70 focus-visible:outline-2 focus-visible:outline-focus"
            type="button"
            onClick={() => onAction?.(`Message from ${item.sender}`)}
          >
            {item.isOfficial ? (
              <TunepaneAvatarMark />
            ) : (
              <Avatar className="size-11 shrink-0 rounded-full">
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
        )}
      />

      <div
        className={
          embedded ? "mt-2 border-t border-separator/60 pt-2" : "border-t border-separator/60"
        }
      >
        <button
          className={`w-full cursor-pointer px-3 py-2.5 text-center text-[13px] font-semibold text-foreground transition-colors hover:bg-surface-secondary/50 hover:text-(--focus) focus-visible:outline-2 focus-visible:outline-focus ${embedded ? "rounded-[0.2rem]" : "rounded-b-[0.375rem]"}`}
          type="button"
          onClick={() => onAction?.("View all messages")}
        >
          View all messages
        </button>
      </div>
    </div>
  );
}
