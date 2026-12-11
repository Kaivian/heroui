"use client";

import type {WaveformPhase} from "./waveform-utils";
import type {WaveformVariants} from "@heroui/styles";
import type {
  CSSProperties,
  ComponentPropsWithRef,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  ReactNode,
} from "react";

import {waveformVariants} from "@heroui/styles";
import {
  Children,
  createContext,
  isValidElement,
  use,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import {composeSlotClassName} from "../../utils/compose";

import {
  WAVEFORM_BAR_GAP,
  WAVEFORM_BAR_RADIUS,
  WAVEFORM_BAR_WIDTH,
  WAVEFORM_BASELINE_RATIO,
  WAVEFORM_LOADING_BARS,
  clamp,
  formatWaveformTime,
  getWaveformBarLayout,
  getWaveformEnvelope,
  resolveWaveformPhases,
  watchCanvasPixelRatio,
} from "./waveform-utils";

export type WaveformVariant = NonNullable<WaveformVariants["variant"]>;
export type WaveformSize = NonNullable<WaveformVariants["size"]>;
export type WaveformColor = NonNullable<WaveformVariants["color"]>;
export type WaveformLoadingVariant = NonNullable<WaveformVariants["loadingVariant"]>;
export type WaveformStatus = "ready" | "loading" | "empty" | "error";

/* -------------------------------------------------------------------------------------------------
 * Canvas Palette Resolution
 * -----------------------------------------------------------------------------------------------*/
interface WaveformCanvasPalette {
  hoverLeft: string;
  hoverLeftReflection: string;
  outside: string;
  outsideReflection: string;
  played: string;
  playedDim: string;
  playedDimReflection: string;
  playedReflection: string;
  unplayed: string;
  unplayedReflection: string;
  windowPlayed: string;
  windowPlayedReflection: string;
  windowUnplayed: string;
  windowUnplayedReflection: string;
}

const FALLBACK_PALETTE: WaveformCanvasPalette = {
  hoverLeft: "#ffffff",
  hoverLeftReflection: "rgba(255, 255, 255, 0.36)",
  outside: "rgba(255, 255, 255, 0.48)",
  outsideReflection: "rgba(255, 255, 255, 0.18)",
  played: "#94d9de",
  playedDim: "rgba(148, 217, 222, 0.42)",
  playedDimReflection: "rgba(148, 217, 222, 0.18)",
  playedReflection: "rgba(148, 217, 222, 0.42)",
  unplayed: "rgba(255, 255, 255, 0.48)",
  unplayedReflection: "rgba(255, 255, 255, 0.18)",
  windowPlayed: "#94d9de",
  windowPlayedReflection: "rgba(148, 217, 222, 0.45)",
  windowUnplayed: "#ffffff",
  windowUnplayedReflection: "rgba(255, 255, 255, 0.38)",
};

function resolveCssColor(
  probe: HTMLElement,
  hostStyles: CSSStyleDeclaration,
  varName: string,
  fallback: string,
): string {
  const raw = hostStyles.getPropertyValue(varName).trim();

  if (!raw) return fallback;

  probe.style.color = `var(${varName})`;
  const resolved = getComputedStyle(probe).color.trim();

  if (!resolved || resolved.startsWith("var(") || resolved.startsWith("color-mix(")) {
    return fallback;
  }

  return resolved;
}

function resolveCanvasPalette(
  host: HTMLElement | null,
  probe: HTMLElement | null,
): WaveformCanvasPalette {
  if (typeof window === "undefined" || !host || !probe) {
    return FALLBACK_PALETTE;
  }

  const hostStyles = getComputedStyle(host);
  const hasCssVars = hostStyles.getPropertyValue("--waveform-played").trim().length > 0;

  if (!hasCssVars) {
    return FALLBACK_PALETTE;
  }

  return {
    hoverLeft: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-hover-left",
      FALLBACK_PALETTE.hoverLeft,
    ),
    hoverLeftReflection: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-hover-left-reflection",
      FALLBACK_PALETTE.hoverLeftReflection,
    ),
    outside: resolveCssColor(probe, hostStyles, "--waveform-outside", FALLBACK_PALETTE.outside),
    outsideReflection: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-outside-reflection",
      FALLBACK_PALETTE.outsideReflection,
    ),
    played: resolveCssColor(probe, hostStyles, "--waveform-played", FALLBACK_PALETTE.played),
    playedDim: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-played-dim",
      FALLBACK_PALETTE.playedDim,
    ),
    playedDimReflection: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-played-dim-reflection",
      FALLBACK_PALETTE.playedDimReflection,
    ),
    playedReflection: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-played-reflection",
      FALLBACK_PALETTE.playedReflection,
    ),
    unplayed: resolveCssColor(probe, hostStyles, "--waveform-unplayed", FALLBACK_PALETTE.unplayed),
    unplayedReflection: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-unplayed-reflection",
      FALLBACK_PALETTE.unplayedReflection,
    ),
    windowPlayed: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-window-played",
      FALLBACK_PALETTE.windowPlayed,
    ),
    windowPlayedReflection: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-window-played-reflection",
      FALLBACK_PALETTE.windowPlayedReflection,
    ),
    windowUnplayed: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-window-unplayed",
      FALLBACK_PALETTE.windowUnplayed,
    ),
    windowUnplayedReflection: resolveCssColor(
      probe,
      hostStyles,
      "--waveform-window-unplayed-reflection",
      FALLBACK_PALETTE.windowUnplayedReflection,
    ),
  };
}

/* -------------------------------------------------------------------------------------------------
 * Helpers & Icons
 * -----------------------------------------------------------------------------------------------*/
function hasChildSlot(children: ReactNode, slotName: string): boolean {
  let found = false;

  Children.forEach(children, (child) => {
    if (found || !isValidElement(child)) return;

    const props = child.props as {"data-slot"?: string; children?: ReactNode};
    const displayName =
      typeof child.type === "function" || typeof child.type === "object"
        ? (child.type as {displayName?: string}).displayName
        : undefined;

    if (
      props["data-slot"] === slotName ||
      (slotName === "waveform-loading" && displayName === "HeroUI.Waveform.Loading") ||
      (slotName === "waveform-error" && displayName === "HeroUI.Waveform.Error") ||
      (slotName === "waveform-empty" && displayName === "HeroUI.Waveform.Empty")
    ) {
      found = true;

      return;
    }

    if (props.children && hasChildSlot(props.children, slotName)) {
      found = true;
    }
  });

  return found;
}

const EmptyWaveIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height={14}
    stroke="currentColor"
    strokeLinecap="round"
    strokeWidth={1.8}
    viewBox="0 0 24 24"
    width={14}
  >
    <path d="M4 12v0M8 8v8M12 5v14M16 9v6M20 12v0" />
  </svg>
);

const ErrorAlertIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height={14}
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    viewBox="0 0 24 24"
    width={14}
  >
    <circle cx={12} cy={12} r={9} />
    <path d="M12 8v5M12 16h.01" />
  </svg>
);

const CommentPlusIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height={12}
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2.75}
    viewBox="0 0 24 24"
    width={12}
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

/* -------------------------------------------------------------------------------------------------
 * Waveform Context
 * -----------------------------------------------------------------------------------------------*/
interface WaveformRegionBounds {
  start: number;
  end: number;
}

interface WaveformContextValue {
  allowCommentPin: boolean;
  barGap: number;
  barRadius: number;
  barWidth: number;
  canSeek: boolean;
  color: WaveformColor;
  commentAuthor: string;
  commentAvatarSrc?: string;
  commentTimestamp: number | null;
  currentTime: number;
  dimWhenPaused: boolean;
  duration: number;
  effectiveProgress: number;
  emitCommentTimestamp: (seconds: number) => void;
  emitSeek: (progressPct: number) => void;
  emptyLabel: string;
  errorLabel: string;
  getActiveRegionBounds: () => WaveformRegionBounds | null;
  isDisabled: boolean;
  isPlaying: boolean;
  isSeeking: boolean;
  loadingLabel: string;
  loadingVariant: WaveformLoadingVariant;
  progress: number;
  registerRedraw: (listener: () => void) => () => void;
  revealAnimation: boolean;
  samples: number[];
  seekPreviewProgress: number | null;
  setActiveRegionBounds: (bounds: WaveformRegionBounds | null) => void;
  setIsSeeking: (value: boolean) => void;
  setSeekPreviewProgress: (value: number | null) => void;
  size: WaveformSize;
  slots: ReturnType<typeof waveformVariants>;
  smoothing: number;
  status: WaveformStatus;
  variant: WaveformVariant;
}

const WaveformContext = createContext<WaveformContextValue | null>(null);

function useWaveformContext() {
  return use(WaveformContext);
}

/* -------------------------------------------------------------------------------------------------
 * Waveform Root
 * -----------------------------------------------------------------------------------------------*/
interface WaveformRootProps extends Omit<ComponentPropsWithRef<"div">, "color"> {
  /** Visual rendering style of the waveform. @default "mirrored" */
  variant?: WaveformVariant;
  /** Track height size preset. @default "md" */
  size?: WaveformSize;
  /** Color theme of played waveform bars. @default "accent" */
  color?: WaveformColor;
  /** Explicit lifecycle status. Auto-inferred from `isLoading` and `samples` when omitted. */
  status?: WaveformStatus;
  /** Convenience flag to put the waveform into loading state. @default false */
  isLoading?: boolean;
  /** Visual presentation used during the loading state. @default "baseline" */
  loadingVariant?: WaveformLoadingVariant;
  /** Normalized amplitude peaks (`0-1` or `0-100`). */
  samples?: number[];
  /** Total track duration in seconds. @default 0 */
  duration?: number;
  /** Playback progress percentage (`0-100`). Derived from `currentTime / duration` when omitted. */
  progress?: number;
  /** Current playback position in seconds. */
  currentTime?: number;
  /** Whether audio is currently playing (controls brightness dimming when paused). @default false */
  isPlaying?: boolean;
  /** Dim waveform slightly when paused (`brightness(0.82)`). @default true */
  dimWhenPaused?: boolean;
  /** Disable seeking, comment pinning, and interactive handles. @default false */
  isDisabled?: boolean;
  /** Animate bottom-to-top surge reveal when waveform samples become ready. @default true */
  revealAnimation?: boolean;
  /** Envelope smoothing factor (`0-1`). @default 0.1 */
  smoothing?: number;
  /** Custom container width (e.g. `420`, `"36rem"`, `"100%"`). */
  width?: number | string;
  /** Width of each waveform bar in CSS pixels. @default 2 */
  barWidth?: number;
  /** Horizontal gap between waveform bars in CSS pixels. @default 1 */
  barGap?: number;
  /** Tip corner radius of each waveform bar in CSS pixels. @default 1.5 */
  barRadius?: number;
  /** Enable hovering near the baseline/bottom to preview a `+` pin and clicking to place a user comment avatar. @default false */
  allowCommentPin?: boolean;
  /** Controlled timestamp (in seconds) for the user's placed comment avatar pin. */
  commentTimestamp?: number | null;
  /** Uncontrolled initial timestamp (in seconds) for the user's placed comment avatar pin. */
  defaultCommentTimestamp?: number | null;
  /** Avatar image URL displayed on the placed user comment pin. */
  commentAvatarSrc?: string;
  /** Display name/initial used on the placed user comment pin fallback. @default "You" */
  commentAuthor?: string;
  /** Called when the user places or drags their comment avatar pin along the waveform. */
  onCommentTimestampChange?: (seconds: number) => void;
  /** Default label shown in the loading overlay. @default "Analyzing audio waveform..." */
  loadingLabel?: string;
  /** Default label shown when no samples are present. @default "Select or upload audio to generate waveform" */
  emptyLabel?: string;
  /** Default label shown in the error state. @default "Unable to load audio waveform" */
  errorLabel?: string;
  /** Called with percentage (`0-100`) when seeking on the waveform. */
  onSeek?: (progressPct: number) => void;
  /** Called with target seconds when seeking on the waveform. */
  onSeekTime?: (seconds: number) => void;
}

const EMPTY_SAMPLES: number[] = [];

const WaveformRoot = ({
  allowCommentPin = false,
  barGap = WAVEFORM_BAR_GAP,
  barRadius = WAVEFORM_BAR_RADIUS,
  barWidth = WAVEFORM_BAR_WIDTH,
  children,
  className,
  color = "accent",
  commentAuthor = "You",
  commentAvatarSrc,
  commentTimestamp: commentTimestampProp,
  currentTime: currentTimeProp,
  defaultCommentTimestamp = null,
  dimWhenPaused = true,
  duration = 0,
  emptyLabel = "Select or upload audio to generate waveform",
  errorLabel = "Unable to load audio waveform",
  isDisabled = false,
  isLoading = false,
  isPlaying = false,
  loadingLabel = "Analyzing audio waveform...",
  loadingVariant = "baseline",
  onCommentTimestampChange,
  onSeek,
  onSeekTime,
  progress: progressProp,
  ref,
  revealAnimation = true,
  samples = EMPTY_SAMPLES,
  size = "md",
  smoothing = 0.1,
  status: statusProp,
  style,
  variant = "mirrored",
  width,
  ...props
}: WaveformRootProps) => {
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPreviewProgress, setSeekPreviewProgress] = useState<number | null>(null);
  const [uncontrolledCommentTimestamp, setUncontrolledCommentTimestamp] = useState<number | null>(
    defaultCommentTimestamp,
  );

  const activeRegionRef = useRef<WaveformRegionBounds | null>(null);
  const redrawListenersRef = useRef<Set<() => void>>(new Set());

  const registerRedraw = useCallback((listener: () => void) => {
    redrawListenersRef.current.add(listener);

    return () => {
      redrawListenersRef.current.delete(listener);
    };
  }, []);

  const getActiveRegionBounds = useCallback(() => activeRegionRef.current, []);

  const setActiveRegionBounds = useCallback((bounds: WaveformRegionBounds | null) => {
    activeRegionRef.current = bounds;
    redrawListenersRef.current.forEach((listener) => listener());
  }, []);

  const hasData = samples.length > 0;
  const resolvedStatus: WaveformStatus =
    statusProp ?? (isLoading ? "loading" : hasData ? "ready" : "empty");

  const resolvedDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const resolvedProgress =
    progressProp !== undefined
      ? clamp(progressProp, 0, 100)
      : currentTimeProp !== undefined && resolvedDuration > 0
        ? clamp((currentTimeProp / resolvedDuration) * 100, 0, 100)
        : 0;
  const resolvedCurrentTime =
    currentTimeProp !== undefined
      ? clamp(currentTimeProp, 0, resolvedDuration || currentTimeProp)
      : (resolvedProgress / 100) * resolvedDuration;

  const effectiveProgress =
    isSeeking && seekPreviewProgress !== null ? seekPreviewProgress : resolvedProgress;

  const isCommentTimestampControlled = commentTimestampProp !== undefined;
  const resolvedCommentTimestamp = isCommentTimestampControlled
    ? commentTimestampProp
    : uncontrolledCommentTimestamp;

  const canSeek = Boolean((onSeek || onSeekTime) && resolvedStatus === "ready" && !isDisabled);

  const emitSeek = useCallback(
    (progressPct: number) => {
      const clamped = clamp(progressPct, 0, 100);

      onSeek?.(clamped);
      if (onSeekTime) {
        onSeekTime(resolvedDuration > 0 ? (clamped / 100) * resolvedDuration : 0);
      }
    },
    [onSeek, onSeekTime, resolvedDuration],
  );

  const emitCommentTimestamp = useCallback(
    (seconds: number) => {
      const clampedSec =
        resolvedDuration > 0 ? clamp(seconds, 0, resolvedDuration) : Math.max(0, seconds);

      if (!isCommentTimestampControlled) {
        setUncontrolledCommentTimestamp(clampedSec);
      }
      onCommentTimestampChange?.(clampedSec);
    },
    [isCommentTimestampControlled, onCommentTimestampChange, resolvedDuration],
  );

  const resolvedBarWidth = Math.max(1, barWidth);
  const resolvedBarGap = Math.max(0, barGap);
  const resolvedBarRadius = Math.max(0, barRadius);

  const slots = useMemo(
    () => waveformVariants({color, loadingVariant, size, variant}),
    [color, loadingVariant, size, variant],
  );

  const contextValue = useMemo<WaveformContextValue>(
    () => ({
      allowCommentPin,
      barGap: resolvedBarGap,
      barRadius: resolvedBarRadius,
      barWidth: resolvedBarWidth,
      canSeek,
      color,
      commentAuthor,
      commentAvatarSrc,
      commentTimestamp: resolvedCommentTimestamp,
      currentTime: resolvedCurrentTime,
      dimWhenPaused,
      duration: resolvedDuration,
      effectiveProgress,
      emitCommentTimestamp,
      emitSeek,
      emptyLabel,
      errorLabel,
      getActiveRegionBounds,
      isDisabled,
      isPlaying,
      isSeeking,
      loadingLabel,
      loadingVariant,
      progress: resolvedProgress,
      registerRedraw,
      revealAnimation,
      samples,
      seekPreviewProgress,
      setActiveRegionBounds,
      setIsSeeking,
      setSeekPreviewProgress,
      size,
      slots,
      smoothing,
      status: resolvedStatus,
      variant,
    }),
    [
      allowCommentPin,
      canSeek,
      color,
      commentAuthor,
      commentAvatarSrc,
      dimWhenPaused,
      effectiveProgress,
      emitCommentTimestamp,
      emitSeek,
      emptyLabel,
      errorLabel,
      getActiveRegionBounds,
      isDisabled,
      isPlaying,
      isSeeking,
      loadingLabel,
      loadingVariant,
      registerRedraw,
      resolvedBarGap,
      resolvedBarRadius,
      resolvedBarWidth,
      resolvedCommentTimestamp,
      resolvedCurrentTime,
      resolvedDuration,
      resolvedProgress,
      resolvedStatus,
      revealAnimation,
      samples,
      seekPreviewProgress,
      setActiveRegionBounds,
      size,
      slots,
      smoothing,
      variant,
    ],
  );

  const rootStyle: CSSProperties | undefined =
    width !== undefined || style
      ? {
          ...(width !== undefined ? {width} : {}),
          ...style,
        }
      : undefined;

  return (
    <WaveformContext value={contextValue}>
      <div
        ref={ref}
        className={composeSlotClassName(slots.base, className)}
        data-disabled={isDisabled ? "true" : undefined}
        data-playing={isPlaying ? "true" : undefined}
        data-slot="waveform"
        data-status={resolvedStatus}
        data-variant={variant}
        style={rootStyle}
        {...props}
      >
        {children ?? <WaveformTrack />}
      </div>
    </WaveformContext>
  );
};

WaveformRoot.displayName = "HeroUI.Waveform";

/* -------------------------------------------------------------------------------------------------
 * Waveform Header & Body & Controls
 * -----------------------------------------------------------------------------------------------*/
interface WaveformHeaderProps extends ComponentPropsWithRef<"div"> {}

const WaveformHeader = ({children, className, ref, ...props}: WaveformHeaderProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(slots.header, className)}
      data-slot="waveform-header"
      {...props}
    >
      {children}
    </div>
  );
};

WaveformHeader.displayName = "HeroUI.Waveform.Header";

interface WaveformBodyProps extends ComponentPropsWithRef<"div"> {}

const WaveformBody = ({children, className, ref, ...props}: WaveformBodyProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(slots.body, className)}
      data-slot="waveform-body"
      {...props}
    >
      {children}
    </div>
  );
};

WaveformBody.displayName = "HeroUI.Waveform.Body";

interface WaveformControlsProps extends ComponentPropsWithRef<"div"> {}

const WaveformControls = ({children, className, ref, ...props}: WaveformControlsProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(slots.controls, className)}
      data-slot="waveform-controls"
      {...props}
    >
      {children}
    </div>
  );
};

WaveformControls.displayName = "HeroUI.Waveform.Controls";

/* -------------------------------------------------------------------------------------------------
 * Waveform Loading / Error / Empty Overlays
 * -----------------------------------------------------------------------------------------------*/
interface WaveformLoadingProps extends ComponentPropsWithRef<"div"> {
  /** Override loading animation style (`baseline`, `bars`, `shimmer`). */
  variant?: WaveformLoadingVariant;
  /** Custom status label. */
  label?: string;
  /** Accessible label for screen readers. @default "Analyzing audio waveform" */
  "aria-label"?: string;
  /** Keep mounted even when root status is not `loading`. @default false */
  forceMount?: boolean;
}

const WaveformLoading = ({
  "aria-label": ariaLabel,
  children,
  className,
  forceMount = false,
  label,
  ref,
  variant: variantProp,
  ...props
}: WaveformLoadingProps) => {
  const ctx = useWaveformContext();
  const resolvedVariant = variantProp ?? ctx?.loadingVariant ?? "baseline";
  const slots = useMemo(() => {
    if (ctx && variantProp === undefined) return ctx.slots;

    return waveformVariants({
      color: ctx?.color ?? "accent",
      loadingVariant: resolvedVariant,
      size: ctx?.size ?? "md",
      variant: ctx?.variant ?? "mirrored",
    });
  }, [ctx, resolvedVariant, variantProp]);

  const shouldRender = forceMount || !ctx || ctx.status === "loading";

  if (!shouldRender) {
    return null;
  }

  const resolvedLabel = label ?? ctx?.loadingLabel ?? "Analyzing audio waveform...";

  return (
    <div
      ref={ref}
      aria-busy="true"
      aria-label={ariaLabel ?? resolvedLabel}
      className={composeSlotClassName(slots.loading, className)}
      data-slot="waveform-loading"
      data-variant={resolvedVariant}
      role="progressbar"
      {...props}
    >
      {resolvedVariant === "baseline" ? (
        <div aria-hidden="true" className={slots.loadingScan()} />
      ) : (
        <div aria-hidden="true" className={slots.loadingBars()}>
          {WAVEFORM_LOADING_BARS.map((amp, index) => {
            const topPct = Math.max(8, Math.round(amp * 52));
            const bottomPct = Math.max(4, Math.round(topPct * 0.38));
            const reverseIndex = WAVEFORM_LOADING_BARS.length - 1 - index;

            return (
              <span key={index} className={slots.loadingColumn()}>
                <span
                  className={slots.loadingBarTop()}
                  style={
                    {
                      "--waveform-bar-index": index,
                      "--waveform-bar-reverse-index": reverseIndex,
                      "--waveform-bar-top-h": `${topPct}%`,
                    } as CSSProperties
                  }
                />
                <span
                  className={slots.loadingBarBottom()}
                  style={
                    {
                      "--waveform-bar-bottom-h": `${bottomPct}%`,
                      "--waveform-bar-index": index,
                      "--waveform-bar-reverse-index": reverseIndex,
                    } as CSSProperties
                  }
                />
              </span>
            );
          })}
        </div>
      )}

      {children ?? (
        <div className={slots.loadingIndicator()}>
          <span aria-hidden="true" className={slots.loadingEq()}>
            <span
              className={slots.loadingEqBar()}
              style={{"--waveform-eq-delay": "0ms", "--waveform-eq-rest": "0.55"} as CSSProperties}
            />
            <span
              className={slots.loadingEqBar()}
              style={
                {"--waveform-eq-delay": "180ms", "--waveform-eq-rest": "0.95"} as CSSProperties
              }
            />
            <span
              className={slots.loadingEqBar()}
              style={
                {"--waveform-eq-delay": "340ms", "--waveform-eq-rest": "0.65"} as CSSProperties
              }
            />
          </span>
          <span className={slots.loadingLabel()}>{resolvedLabel}</span>
        </div>
      )}
    </div>
  );
};

WaveformLoading.displayName = "HeroUI.Waveform.Loading";

interface WaveformErrorProps extends ComponentPropsWithRef<"div"> {
  /** Custom error text. */
  label?: string;
  /** Keep mounted even when root status is not `error`. @default false */
  forceMount?: boolean;
}

const WaveformError = ({
  children,
  className,
  forceMount = false,
  label,
  ref,
  ...props
}: WaveformErrorProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);
  const shouldRender = forceMount || !ctx || ctx.status === "error";

  if (!shouldRender) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={composeSlotClassName(slots.error, className)}
      data-slot="waveform-error"
      role="alert"
      {...props}
    >
      {children ?? (
        <div className={slots.errorPill()}>
          <ErrorAlertIcon />
          <span>{label ?? ctx?.errorLabel ?? "Unable to load audio waveform"}</span>
        </div>
      )}
    </div>
  );
};

WaveformError.displayName = "HeroUI.Waveform.Error";

interface WaveformEmptyProps extends ComponentPropsWithRef<"div"> {
  /** Custom empty text. */
  label?: string;
  /** Keep mounted even when root status is not `empty`. @default false */
  forceMount?: boolean;
}

const WaveformEmpty = ({
  children,
  className,
  forceMount = false,
  label,
  ref,
  ...props
}: WaveformEmptyProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);
  const shouldRender = forceMount || !ctx || ctx.status === "empty";

  if (!shouldRender) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={composeSlotClassName(slots.empty, className)}
      data-slot="waveform-empty"
      {...props}
    >
      {children ?? (
        <div className={slots.emptyPill()}>
          <EmptyWaveIcon />
          <span>{label ?? ctx?.emptyLabel ?? "Select or upload audio to generate waveform"}</span>
        </div>
      )}
    </div>
  );
};

WaveformEmpty.displayName = "HeroUI.Waveform.Empty";

/* -------------------------------------------------------------------------------------------------
 * Waveform Time
 * -----------------------------------------------------------------------------------------------*/
interface WaveformTimeProps extends ComponentPropsWithRef<"div"> {
  /** Layout orientation (`stacked` right edge column or `inline` text). @default "stacked" */
  orientation?: "stacked" | "inline";
  /** Display negative remaining time instead of elapsed time. @default false */
  showRemaining?: boolean;
}

const WaveformTime = ({
  children,
  className,
  orientation = "stacked",
  ref,
  showRemaining = false,
  ...props
}: WaveformTimeProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);
  const duration = ctx?.duration ?? 0;
  const effectiveProgress = ctx?.effectiveProgress ?? 0;
  const activeTime =
    ctx?.isSeeking && ctx.seekPreviewProgress !== null
      ? (ctx.seekPreviewProgress / 100) * duration
      : (ctx?.currentTime ?? (effectiveProgress / 100) * duration);

  const displayedCurrent = showRemaining
    ? `-${formatWaveformTime(Math.max(0, duration - activeTime))}`
    : formatWaveformTime(activeTime);
  const displayedTotal = formatWaveformTime(duration);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(slots.time, className)}
      data-orientation={orientation}
      data-slot="waveform-time"
      {...props}
    >
      {children ?? (
        <>
          <span className={slots.timeCurrent()}>{displayedCurrent}</span>
          {orientation === "inline" ? <span aria-hidden="true">/</span> : null}
          <span className={slots.timeTotal()}>{displayedTotal}</span>
        </>
      )}
    </div>
  );
};

WaveformTime.displayName = "HeroUI.Waveform.Time";

/* -------------------------------------------------------------------------------------------------
 * Waveform Track (Interactive Canvas Surface + Hover Split + Comment Avatar Pinning)
 * -----------------------------------------------------------------------------------------------*/
interface WaveformTrackProps extends ComponentPropsWithRef<"div"> {
  /** Show hover/scrub vertical cursor line and timestamp tooltip. @default true */
  showScrubLine?: boolean;
  /** Show horizontal baseline axis hairline. @default true */
  showBaseline?: boolean;
  /** Accessible label for the slider when interactive. @default "Audio playback position" */
  "aria-label"?: string;
}

interface TrackHoverState {
  pct: number;
  inCommentZone: boolean;
  overInteractiveChild: boolean;
}

const COMMENT_ZONE_THRESHOLD_RATIO = 0.45;
const INTERACTIVE_CHILD_SELECTOR =
  '[data-slot="waveform-marker"], [data-slot="waveform-comment-user-pin"], [data-slot="waveform-region"] button';

const WaveformTrack = ({
  "aria-label": ariaLabel = "Audio playback position",
  children,
  className,
  onBlur,
  onClick,
  onFocus,
  onKeyDown,
  onPointerCancel,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  onPointerMove,
  onPointerUp,
  ref,
  showBaseline = true,
  showScrubLine = true,
  ...props
}: WaveformTrackProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);

  const [hoverState, setHoverState] = useState<TrackHoverState | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isTrackFocused, setIsTrackFocused] = useState(false);
  const [isTrackFocusVisible, setIsTrackFocusVisible] = useState(false);
  const [isDraggingUserPin, setIsDraggingUserPin] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorProbeRef = useRef<HTMLSpanElement | null>(null);
  const paletteRef = useRef<WaveformCanvasPalette>(FALLBACK_PALETTE);
  const revealProgressRef = useRef<number>(1);
  const animFrameRef = useRef<number | null>(null);
  const pointerInteractingRef = useRef(false);
  const isSeekingRef = useRef(false);
  const pendingCommentPinRef = useRef(false);
  const justCommittedPinRef = useRef(false);
  const isDraggingUserPinRef = useRef(false);

  const hoverRafRef = useRef<number | null>(null);
  const pendingHoverRef = useRef<TrackHoverState | null>(null);
  const appliedHoverRef = useRef<TrackHoverState | null>(null);

  const envelopeCacheRef = useRef<{
    samples: number[];
    count: number;
    smoothing: number;
    envelope: number[];
  } | null>(null);

  const assignContainerRef = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  const getActiveRegionBounds = ctx?.getActiveRegionBounds;

  const drawStateRef = useRef({
    barGap: ctx?.barGap ?? WAVEFORM_BAR_GAP,
    barRadius: ctx?.barRadius ?? WAVEFORM_BAR_RADIUS,
    barWidth: ctx?.barWidth ?? WAVEFORM_BAR_WIDTH,
    duration: ctx?.duration ?? 0,
    effectiveProgress: ctx?.effectiveProgress ?? 0,
    hoverProgress: null as number | null,
    isHovered: false,
    samples: ctx?.samples ?? EMPTY_SAMPLES,
    smoothing: ctx?.smoothing ?? 0.1,
    status: ctx?.status ?? "empty",
    variant: ctx?.variant ?? ("mirrored" as WaveformVariant),
  });

  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;
    const context = canvas.getContext("2d");

    if (!context) return;

    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    if (width <= 0 || height <= 0) return;

    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const physicalW = Math.round(width * dpr);
    const physicalH = Math.round(height * dpr);

    if (canvas.width !== physicalW || canvas.height !== physicalH) {
      canvas.width = physicalW;
      canvas.height = physicalH;
    }

    context.clearRect(0, 0, physicalW, physicalH);

    const state = drawStateRef.current;
    const reveal = revealProgressRef.current;

    if (state.status !== "ready" || reveal <= 0 || state.samples.length === 0) return;

    const palette = paletteRef.current;
    const layout = getWaveformBarLayout(width, dpr, state.barWidth, state.barGap);
    const targetN = layout.count;
    const barWidthDev = layout.barWidth;
    const radiusDev = Math.min(Math.round(state.barRadius * dpr), Math.floor(barWidthDev / 2));

    let envelope: number[];

    if (
      envelopeCacheRef.current &&
      envelopeCacheRef.current.samples === state.samples &&
      envelopeCacheRef.current.count === targetN &&
      envelopeCacheRef.current.smoothing === state.smoothing
    ) {
      envelope = envelopeCacheRef.current.envelope;
    } else {
      envelope = getWaveformEnvelope(state.samples, targetN, state.smoothing);
      envelopeCacheRef.current = {
        count: targetN,
        envelope,
        samples: state.samples,
        smoothing: state.smoothing,
      };
    }

    const traceRoundRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      radii: [number, number, number, number] | number,
    ) => {
      if (h <= 0 || w <= 0) return;
      if (typeof context.roundRect === "function") {
        context.roundRect(x, y, w, h, radii);
      } else {
        context.rect(x, y, w, h);
      }
    };

    const currProgress = state.effectiveProgress;
    const hoverPct = state.isHovered ? state.hoverProgress : null;
    const scaleFactor = 0.98;

    type BarRect = {x: number; y: number; w: number; h: number; r: number};

    const drawBuckets = (
      buckets: Array<{fill: string; items: BarRect[]; isTop: boolean; uniformRadius?: boolean}>,
    ) => {
      for (const bucket of buckets) {
        if (bucket.items.length === 0) continue;
        context.fillStyle = bucket.fill;
        context.beginPath();
        for (const item of bucket.items) {
          if (bucket.uniformRadius) {
            traceRoundRect(item.x, item.y, item.w, item.h, item.r);
          } else {
            const radii: [number, number, number, number] = bucket.isTop
              ? [item.r, item.r, 0, 0]
              : [0, 0, item.r, item.r];

            traceRoundRect(item.x, item.y, item.w, item.h, item.r > 0 ? radii : 0);
          }
        }
        context.fill();
      }
    };

    if (state.variant === "bars") {
      const centerYDev = Math.round(physicalH * 0.5);
      const maxBarH = Math.max(Math.round(4 * dpr), physicalH - Math.round(6 * dpr));

      const playedBars: BarRect[] = [];
      const playedDimBars: BarRect[] = [];
      const hoverBars: BarRect[] = [];
      const unplayedBars: BarRect[] = [];

      for (let i = 0; i < targetN; i++) {
        const barReveal =
          reveal >= 1 ? 1 : clamp(reveal * 1.28 - (i / Math.max(1, targetN - 1)) * 0.28, 0, 1);

        if (barReveal <= 0) continue;

        const barProgress = ((i + 0.5) / targetN) * 100;
        const normalized = clamp((envelope[i] ?? 0) * scaleFactor, 0.08, 1);
        const barH = Math.max(Math.round(3 * dpr), Math.round(normalized * maxBarH * barReveal));
        const xDev = layout.offset + i * layout.pitch;
        const yDev = centerYDev - barH / 2;
        const r = Math.min(radiusDev, Math.floor(barH / 2));
        const item: BarRect = {h: barH, r, w: barWidthDev, x: xDev, y: yDev};

        if (hoverPct !== null) {
          if (hoverPct < currProgress) {
            if (barProgress <= hoverPct) {
              playedBars.push(item);
            } else if (barProgress <= currProgress) {
              playedDimBars.push(item);
            } else {
              unplayedBars.push(item);
            }
          } else if (barProgress <= currProgress) {
            playedBars.push(item);
          } else if (barProgress <= hoverPct) {
            hoverBars.push(item);
          } else {
            unplayedBars.push(item);
          }
        } else if (barProgress <= currProgress) {
          playedBars.push(item);
        } else {
          unplayedBars.push(item);
        }
      }

      drawBuckets([
        {fill: palette.played, isTop: true, items: playedBars, uniformRadius: true},
        {fill: palette.playedDim, isTop: true, items: playedDimBars, uniformRadius: true},
        {fill: palette.hoverLeft, isTop: true, items: hoverBars, uniformRadius: true},
        {fill: palette.unplayed, isTop: true, items: unplayedBars, uniformRadius: true},
      ]);

      return;
    }

    // Mirrored or Preview
    const centerYDev = Math.round(physicalH * WAVEFORM_BASELINE_RATIO);
    const gapDev = Math.max(1, Math.round(1 * dpr));
    const maxTopDev = Math.max(Math.round(2 * dpr), centerYDev - gapDev - Math.round(2 * dpr));
    const maxBottomDev = Math.max(Math.round(1.5 * dpr), Math.round(maxTopDev * 0.38));

    const region = getActiveRegionBounds?.() ?? null;
    const hasPreviewWindow = state.variant === "preview" && region !== null && state.duration > 0;
    const windowStartPct = hasPreviewWindow
      ? clamp((region.start / state.duration) * 100, 0, 100)
      : 0;
    const windowEndPct = hasPreviewWindow
      ? clamp((region.end / state.duration) * 100, windowStartPct, 100)
      : 100;

    const playedTop: BarRect[] = [];
    const playedBottom: BarRect[] = [];
    const playedDimTop: BarRect[] = [];
    const playedDimBottom: BarRect[] = [];
    const hoverTop: BarRect[] = [];
    const hoverBottom: BarRect[] = [];
    const unplayedTop: BarRect[] = [];
    const unplayedBottom: BarRect[] = [];
    const outsideTop: BarRect[] = [];
    const outsideBottom: BarRect[] = [];

    for (let i = 0; i < targetN; i++) {
      const barReveal =
        reveal >= 1 ? 1 : clamp(reveal * 1.28 - (i / Math.max(1, targetN - 1)) * 0.28, 0, 1);

      if (barReveal <= 0) continue;

      const barProgress = ((i + 0.5) / targetN) * 100;
      const normalized = clamp((envelope[i] ?? 0) * scaleFactor, 0.08, 1);
      const topH = Math.max(Math.round(2 * dpr), Math.round(normalized * maxTopDev * barReveal));
      const bottomH = Math.max(
        Math.round(1.5 * dpr),
        Math.round(normalized * maxBottomDev * barReveal),
      );
      const xDev = layout.offset + i * layout.pitch;
      const topY = centerYDev - gapDev - topH;
      const bottomY = centerYDev + gapDev;
      const rTop = Math.min(radiusDev, Math.floor(topH / 2));
      const rBottom = Math.min(radiusDev, Math.floor(bottomH / 2));

      const topRect: BarRect = {h: topH, r: rTop, w: barWidthDev, x: xDev, y: topY};
      const bottomRect: BarRect = {h: bottomH, r: rBottom, w: barWidthDev, x: xDev, y: bottomY};

      if (hasPreviewWindow) {
        if (barProgress < windowStartPct || barProgress > windowEndPct) {
          outsideTop.push(topRect);
          outsideBottom.push(bottomRect);
        } else {
          const isPlayedInWindow =
            currProgress >= windowStartPct &&
            currProgress <= windowEndPct &&
            barProgress <= currProgress;

          if (isPlayedInWindow) {
            if (hoverPct !== null && hoverPct < currProgress && barProgress > hoverPct) {
              playedDimTop.push(topRect);
              playedDimBottom.push(bottomRect);
            } else {
              playedTop.push(topRect);
              playedBottom.push(bottomRect);
            }
          } else {
            unplayedTop.push(topRect);
            unplayedBottom.push(bottomRect);
          }
        }
      } else if (hoverPct !== null) {
        if (hoverPct < currProgress) {
          if (barProgress <= hoverPct) {
            playedTop.push(topRect);
            playedBottom.push(bottomRect);
          } else if (barProgress <= currProgress) {
            playedDimTop.push(topRect);
            playedDimBottom.push(bottomRect);
          } else {
            unplayedTop.push(topRect);
            unplayedBottom.push(bottomRect);
          }
        } else if (barProgress <= currProgress) {
          playedTop.push(topRect);
          playedBottom.push(bottomRect);
        } else if (barProgress <= hoverPct) {
          hoverTop.push(topRect);
          hoverBottom.push(bottomRect);
        } else {
          unplayedTop.push(topRect);
          unplayedBottom.push(bottomRect);
        }
      } else if (barProgress <= currProgress) {
        playedTop.push(topRect);
        playedBottom.push(bottomRect);
      } else {
        unplayedTop.push(topRect);
        unplayedBottom.push(bottomRect);
      }
    }

    drawBuckets([
      {
        fill: hasPreviewWindow ? palette.windowPlayed : palette.played,
        isTop: true,
        items: playedTop,
      },
      {
        fill: hasPreviewWindow ? palette.windowPlayedReflection : palette.playedReflection,
        isTop: false,
        items: playedBottom,
      },
      {fill: palette.playedDim, isTop: true, items: playedDimTop},
      {fill: palette.playedDimReflection, isTop: false, items: playedDimBottom},
      {fill: palette.hoverLeft, isTop: true, items: hoverTop},
      {fill: palette.hoverLeftReflection, isTop: false, items: hoverBottom},
      {
        fill: hasPreviewWindow ? palette.windowUnplayed : palette.unplayed,
        isTop: true,
        items: unplayedTop,
      },
      {
        fill: hasPreviewWindow ? palette.windowUnplayedReflection : palette.unplayedReflection,
        isTop: false,
        items: unplayedBottom,
      },
      {fill: palette.outside, isTop: true, items: outsideTop},
      {fill: palette.outsideReflection, isTop: false, items: outsideBottom},
    ]);
  }, [getActiveRegionBounds]);

  // Resolve CSS custom properties into Canvas-compatible colors when theme or color/variant changes
  const refreshPaletteAndDraw = useCallback(() => {
    paletteRef.current = resolveCanvasPalette(canvasRef.current, colorProbeRef.current);
    drawWaveform();
  }, [drawWaveform]);

  useEffect(() => {
    refreshPaletteAndDraw();
  }, [ctx?.color, ctx?.variant, refreshPaletteAndDraw]);

  const hasCtx = Boolean(ctx);
  const ctxStatus = ctx?.status ?? "empty";
  const ctxSamples = ctx?.samples ?? EMPTY_SAMPLES;
  const revealAnim = ctx?.revealAnimation ?? true;

  // Effect A: Staggered bottom-to-top surge reveal animation (decoupled from playback ticks)
  useEffect(() => {
    if (!hasCtx) return;

    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (ctxStatus !== "ready") {
      revealProgressRef.current = 0;
      drawWaveform();

      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!revealAnim || prefersReducedMotion) {
      revealProgressRef.current = 1;
      drawWaveform();

      return;
    }

    let startTime: number | null = null;
    const durationMs = 520;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const p = Math.min(1, elapsed / durationMs);

      revealProgressRef.current = 1 - Math.pow(1 - p, 3);
      drawWaveform();

      if (p < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        revealProgressRef.current = 1;
        animFrameRef.current = null;
        drawWaveform();
      }
    };

    revealProgressRef.current = 0;
    drawWaveform();
    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [hasCtx, ctxStatus, ctxSamples, revealAnim, drawWaveform]);

  // Effect B: Sync render props and redraw smoothly on playback or geometry changes
  useEffect(() => {
    if (!ctx) return;

    drawStateRef.current = {
      barGap: ctx.barGap,
      barRadius: ctx.barRadius,
      barWidth: ctx.barWidth,
      duration: ctx.duration,
      effectiveProgress: ctx.effectiveProgress,
      hoverProgress: appliedHoverRef.current?.pct ?? null,
      isHovered,
      samples: ctx.samples,
      smoothing: ctx.smoothing,
      status: ctx.status,
      variant: ctx.variant,
    };

    if (ctx.status === "ready" && revealProgressRef.current <= 0 && animFrameRef.current === null) {
      revealProgressRef.current = 1;
    }

    drawWaveform();
  }, [
    ctx,
    ctx?.barGap,
    ctx?.barRadius,
    ctx?.barWidth,
    ctx?.duration,
    ctx?.effectiveProgress,
    ctx?.isPlaying,
    ctx?.samples,
    ctx?.smoothing,
    ctx?.status,
    ctx?.variant,
    isHovered,
    drawWaveform,
  ]);

  // Subscribe to region drag updates, ResizeObserver, DPR zoom, and HTML theme attribute mutations
  useEffect(() => {
    const unregisterRegion = ctx?.registerRedraw(drawWaveform);
    const stopPixelWatch = watchCanvasPixelRatio(drawWaveform);

    let ro: ResizeObserver | undefined;

    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      ro = new ResizeObserver(() => {
        drawWaveform();
      });
      ro.observe(containerRef.current);
    }

    let mo: MutationObserver | undefined;

    if (typeof MutationObserver !== "undefined" && typeof document !== "undefined") {
      mo = new MutationObserver(() => {
        refreshPaletteAndDraw();
      });
      mo.observe(document.documentElement, {
        attributeFilter: ["class", "data-theme", "data-design-theme"],
        attributes: true,
      });
    }

    return () => {
      unregisterRegion?.();
      stopPixelWatch();
      ro?.disconnect();
      mo?.disconnect();
      if (hoverRafRef.current !== null) {
        cancelAnimationFrame(hoverRafRef.current);
        hoverRafRef.current = null;
      }
    };
  }, [ctx, drawWaveform, refreshPaletteAndDraw]);

  const calculateRatioPct = useCallback((clientX: number) => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();

    if (rect.width <= 0) return 0;

    return clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
  }, []);

  const canSeek = ctx?.canSeek ?? false;
  const allowCommentPin = ctx?.allowCommentPin ?? false;
  const status = ctx?.status ?? "empty";
  const duration = ctx?.duration ?? 0;
  const effectiveProgress = ctx?.effectiveProgress ?? 0;
  const isPlaying = ctx?.isPlaying ?? false;
  const dimWhenPaused = ctx?.dimWhenPaused ?? true;
  const isDisabled = ctx?.isDisabled ?? false;
  const canPinComment = allowCommentPin && status === "ready" && !isDisabled;

  const isInCommentZone = useCallback(
    (clientY: number) => {
      if (!canPinComment || !containerRef.current) return false;
      const rect = containerRef.current.getBoundingClientRect();

      if (rect.height <= 0) return false;

      return clientY - rect.top >= rect.height * COMMENT_ZONE_THRESHOLD_RATIO;
    },
    [canPinComment],
  );

  const commitHoverState = useCallback(
    (next: TrackHoverState | null) => {
      appliedHoverRef.current = next;
      drawStateRef.current.hoverProgress = next?.pct ?? null;
      drawStateRef.current.isHovered = next !== null;
      setHoverState(next);
      drawWaveform();
    },
    [drawWaveform],
  );

  const scheduleHoverUpdate = useCallback(
    (next: TrackHoverState) => {
      const stateBoundaryChanged =
        appliedHoverRef.current?.inCommentZone !== next.inCommentZone ||
        appliedHoverRef.current?.overInteractiveChild !== next.overInteractiveChild;

      // Leading-edge rAF throttle: immediate first update or zone transition, coalesced within frame
      if (hoverRafRef.current === null || stateBoundaryChanged) {
        if (hoverRafRef.current !== null) {
          cancelAnimationFrame(hoverRafRef.current);
          hoverRafRef.current = null;
        }
        pendingHoverRef.current = null;
        commitHoverState(next);
        if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
          hoverRafRef.current = window.requestAnimationFrame(() => {
            hoverRafRef.current = null;
            const pending = pendingHoverRef.current;

            if (pending) {
              pendingHoverRef.current = null;
              commitHoverState(pending);
            }
          });
        }
      } else {
        pendingHoverRef.current = next;
      }
    },
    [commitHoverState],
  );

  const commitCommentPinAtPct = useCallback(
    (pct: number) => {
      if (!ctx) return;
      const targetDuration = duration > 0 ? duration : 100;
      const timeSec = (clamp(pct, 0, 100) / 100) * targetDuration;

      ctx.emitCommentTimestamp(timeSec);
    },
    [ctx, duration],
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerInteractingRef.current = true;
    onPointerDown?.(event);
    if (event.defaultPrevented || !ctx || status !== "ready" || isDisabled) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;

    const pct = calculateRatioPct(event.clientX);
    const overInteractiveChild = Boolean(
      (event.target as Element | null)?.closest?.(INTERACTIVE_CHILD_SELECTOR),
    );

    if (canPinComment && !overInteractiveChild && isInCommentZone(event.clientY)) {
      event.stopPropagation();
      pendingCommentPinRef.current = true;
      commitHoverState({inCommentZone: true, overInteractiveChild: false, pct});

      return;
    }

    if (!canSeek) return;

    event.stopPropagation();
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // ignore pointer capture failures in unsupported environments
    }

    isSeekingRef.current = true;
    ctx.setIsSeeking(true);
    ctx.setSeekPreviewProgress(pct);
    commitHoverState({inCommentZone: false, overInteractiveChild, pct});
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (!ctx || status !== "ready" || isDisabled) return;

    const pct = calculateRatioPct(event.clientX);

    if (isSeekingRef.current) {
      ctx.setSeekPreviewProgress(pct);
      scheduleHoverUpdate({inCommentZone: false, overInteractiveChild: false, pct});

      return;
    }

    if (canSeek || canPinComment) {
      const overInteractiveChild = Boolean(
        (event.target as Element | null)?.closest?.(INTERACTIVE_CHILD_SELECTOR),
      );
      const inCommentZone = !overInteractiveChild && isInCommentZone(event.clientY);

      setIsHovered(true);
      scheduleHoverUpdate({inCommentZone, overInteractiveChild, pct});
    }
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    pointerInteractingRef.current = false;
    onPointerUp?.(event);
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch {
      // ignore pointer capture release errors
    }

    if (pendingCommentPinRef.current) {
      pendingCommentPinRef.current = false;
      justCommittedPinRef.current = true;
      commitCommentPinAtPct(calculateRatioPct(event.clientX));

      return;
    }

    if (!isSeekingRef.current || !ctx) return;

    const pct = calculateRatioPct(event.clientX);

    isSeekingRef.current = false;
    ctx.setIsSeeking(false);
    ctx.setSeekPreviewProgress(null);
    ctx.emitSeek(pct);
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !ctx || status !== "ready" || isDisabled) return;

    if (justCommittedPinRef.current) {
      justCommittedPinRef.current = false;

      return;
    }

    const overInteractiveChild = Boolean(
      (event.target as Element | null)?.closest?.(INTERACTIVE_CHILD_SELECTOR),
    );

    if (canPinComment && !overInteractiveChild && isInCommentZone(event.clientY)) {
      event.stopPropagation();
      commitCommentPinAtPct(calculateRatioPct(event.clientX));
    }
  };

  const handlePointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    onPointerCancel?.(event);
    pendingCommentPinRef.current = false;
    if (!ctx) return;
    isSeekingRef.current = false;
    ctx.setIsSeeking(false);
    ctx.setSeekPreviewProgress(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !canSeek || !ctx) return;

    const stepPct = duration > 0 ? ((event.shiftKey ? 10 : 5) / duration) * 100 : 5;

    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      setIsTrackFocusVisible(true);
      ctx.emitSeek(clamp(effectiveProgress - stepPct, 0, 100));
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsTrackFocusVisible(true);
      ctx.emitSeek(clamp(effectiveProgress + stepPct, 0, 100));
    } else if (event.key === "Home") {
      event.preventDefault();
      setIsTrackFocusVisible(true);
      ctx.emitSeek(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setIsTrackFocusVisible(true);
      ctx.emitSeek(100);
    }
  };

  // Placed User Comment Avatar Pin handlers
  const handleUserPinPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (isDisabled || status !== "ready" || !ctx) return;
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // ignore pointer capture issues
    }
    isDraggingUserPinRef.current = true;
    setIsDraggingUserPin(true);
  };

  const handleUserPinPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isDraggingUserPinRef.current) return;
    event.stopPropagation();
    commitCommentPinAtPct(calculateRatioPct(event.clientX));
  };

  const handleUserPinPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isDraggingUserPinRef.current) return;
    event.stopPropagation();
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch {
      // ignore pointer release errors
    }
    isDraggingUserPinRef.current = false;
    setIsDraggingUserPin(false);
    commitCommentPinAtPct(calculateRatioPct(event.clientX));
  };

  const handleUserPinKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (isDisabled || status !== "ready" || !ctx) return;
    if (!["ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp", "End", "Home"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();

    const targetDuration = duration > 0 ? duration : 100;
    const currentPin = ctx.commentTimestamp ?? 0;
    const step = event.shiftKey ? 5 : 1;
    const isForward = event.key === "ArrowRight" || event.key === "ArrowUp";

    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? targetDuration
          : clamp(currentPin + (isForward ? step : -step), 0, targetDuration);

    ctx.emitCommentTimestamp(next);
  };

  const scrubPct =
    ctx?.isSeeking && ctx.seekPreviewProgress !== null
      ? ctx.seekPreviewProgress
      : (hoverState?.pct ?? null);

  const showCommentAddPin =
    canPinComment &&
    !ctx?.isSeeking &&
    isHovered &&
    Boolean(hoverState?.inCommentZone) &&
    !hoverState?.overInteractiveChild;

  const showScrubOverlay =
    showScrubLine &&
    canSeek &&
    !showCommentAddPin &&
    !hoverState?.overInteractiveChild &&
    scrubPct !== null &&
    (isHovered || ctx?.isSeeking);

  const scrubEdge =
    scrubPct !== null ? (scrubPct < 6 ? "start" : scrubPct > 94 ? "end" : undefined) : undefined;

  const currentSec = duration > 0 ? Math.round((effectiveProgress / 100) * duration) : 0;
  const currentTimeStr = formatWaveformTime((effectiveProgress / 100) * duration);
  const totalTimeStr = formatWaveformTime(duration);

  const hasCustomLoading = hasChildSlot(children, "waveform-loading");
  const hasCustomError = hasChildSlot(children, "waveform-error");
  const hasCustomEmpty = hasChildSlot(children, "waveform-empty");

  const canvasBrightness =
    status === "ready" && dimWhenPaused && !isPlaying ? "brightness(0.82)" : "brightness(1)";

  const commentPinTime = ctx?.commentTimestamp ?? null;
  const commentPinTargetDuration = duration > 0 ? duration : 100;
  const commentPinPct =
    commentPinTime !== null
      ? clamp((commentPinTime / commentPinTargetDuration) * 100, 1, 99)
      : null;
  const commentPinTimeStr = commentPinTime !== null ? formatWaveformTime(commentPinTime) : "";

  return (
    <div
      ref={assignContainerRef}
      aria-disabled={isDisabled ? "true" : undefined}
      aria-label={canSeek ? ariaLabel : undefined}
      aria-valuemax={canSeek ? Math.max(0, Math.round(duration || 100)) : undefined}
      aria-valuemin={canSeek ? 0 : undefined}
      className={composeSlotClassName(slots.track, className)}
      data-disabled={isDisabled ? "true" : undefined}
      data-focus-visible={isTrackFocusVisible ? "true" : undefined}
      data-focused={isTrackFocused ? "true" : undefined}
      data-interactive={canSeek || canPinComment ? "true" : undefined}
      data-seeking={ctx?.isSeeking ? "true" : undefined}
      data-slot="waveform-track"
      role={canSeek ? "slider" : undefined}
      tabIndex={canSeek ? 0 : undefined}
      aria-valuenow={
        canSeek ? (duration > 0 ? currentSec : Math.round(effectiveProgress)) : undefined
      }
      aria-valuetext={
        canSeek
          ? duration > 0
            ? `${currentTimeStr} of ${totalTimeStr}`
            : `${Math.round(effectiveProgress)}%`
          : undefined
      }
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerCancel={handlePointerCancel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onBlur={(event) => {
        setIsTrackFocused(false);
        setIsTrackFocusVisible(false);
        pointerInteractingRef.current = false;
        onBlur?.(event);
      }}
      onFocus={(event) => {
        setIsTrackFocused(true);
        setIsTrackFocusVisible(!pointerInteractingRef.current);
        pointerInteractingRef.current = false;
        onFocus?.(event);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        setIsHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setIsHovered(false);
        pendingCommentPinRef.current = false;
        if (hoverRafRef.current !== null) {
          cancelAnimationFrame(hoverRafRef.current);
          hoverRafRef.current = null;
        }
        pendingHoverRef.current = null;
        if (!isSeekingRef.current) {
          commitHoverState(null);
        }
      }}
      {...props}
    >
      <span
        ref={colorProbeRef}
        aria-hidden="true"
        className="pointer-events-none absolute size-0 overflow-hidden opacity-0"
      />

      {showBaseline ? <div aria-hidden="true" className={slots.baseline()} /> : null}

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={slots.canvas()}
        style={{filter: canvasBrightness}}
      />

      {status === "loading" && !hasCustomLoading ? <WaveformLoading /> : null}
      {status === "error" && !hasCustomError ? <WaveformError /> : null}
      {status === "empty" && !hasCustomEmpty ? <WaveformEmpty /> : null}

      {children}

      {showCommentAddPin && hoverState ? (
        <div
          aria-hidden="true"
          className={slots.commentAddPin()}
          data-slot="waveform-comment-add-pin"
          style={{left: `${hoverState.pct}%`}}
        >
          <CommentPlusIcon />
        </div>
      ) : null}

      {commentPinTime !== null && commentPinPct !== null ? (
        <button
          aria-label={`${ctx?.commentAuthor ?? "You"} comment pin at ${commentPinTimeStr}`}
          aria-valuemax={Math.round(commentPinTargetDuration)}
          aria-valuemin={0}
          aria-valuenow={Math.round(commentPinTime)}
          aria-valuetext={commentPinTimeStr}
          className={slots.commentUserPin()}
          data-dragging={isDraggingUserPin ? "true" : undefined}
          data-slot="waveform-comment-user-pin"
          disabled={isDisabled}
          role="slider"
          style={{left: `${commentPinPct}%`}}
          type="button"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={handleUserPinKeyDown}
          onPointerCancel={handleUserPinPointerUp}
          onPointerDown={handleUserPinPointerDown}
          onPointerMove={handleUserPinPointerMove}
          onPointerUp={handleUserPinPointerUp}
        >
          <span className={slots.commentUserAvatar()}>
            {ctx?.commentAvatarSrc ? (
              <img
                alt={ctx.commentAuthor}
                className="pointer-events-none size-full rounded-full object-cover"
                draggable={false}
                src={ctx.commentAvatarSrc}
              />
            ) : (
              (ctx?.commentAuthor || "You").charAt(0).toUpperCase()
            )}
          </span>
          <span className={slots.commentUserTime()}>{commentPinTimeStr}</span>
        </button>
      ) : null}

      {showScrubOverlay ? (
        <div
          aria-hidden="true"
          className={slots.scrubLine()}
          data-edge={scrubEdge}
          style={{left: `${scrubPct}%`}}
        >
          {duration > 0 ? (
            <span className={slots.scrubTooltip()}>
              {formatWaveformTime((scrubPct / 100) * duration)}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

WaveformTrack.displayName = "HeroUI.Waveform.Track";

/* -------------------------------------------------------------------------------------------------
 * Waveform Region (30s Preview Window or Dual-Handle Range Selector)
 * -----------------------------------------------------------------------------------------------*/
interface WaveformRegionProps extends Omit<ComponentPropsWithRef<"div">, "onChange"> {
  /** Region interaction mode (`window` = movable fixed clip, `range` = dual start/end handles). */
  mode?: "window" | "range";
  /** Start time in seconds. */
  start: number;
  /** End time in seconds. */
  end: number;
  /** Minimum allowed range length in seconds for `range` mode. @default 0.5 */
  minDuration?: number;
  /** Accessible label for the region overlay. @default "Audio selection region" */
  label?: string;
  /** Called whenever start or end bounds change (in seconds). */
  onChange?: (start: number, end: number) => void;
}

const WaveformRegion = ({
  children,
  className,
  end,
  label = "Audio selection region",
  minDuration = 0.5,
  mode: modeProp,
  onChange,
  ref,
  start,
  ...props
}: WaveformRegionProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<{
    type: "window" | "start" | "end";
    originX: number;
    originStart: number;
    originEnd: number;
  } | null>(null);

  const assignRef = useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  const duration = ctx?.duration ?? 0;
  const resolvedMode = modeProp ?? (ctx?.variant === "preview" ? "window" : "range");
  const safeStart = duration > 0 ? clamp(start, 0, duration) : Math.max(0, start);
  const safeEnd = duration > 0 ? clamp(end, safeStart, duration) : Math.max(safeStart, end);

  const setActiveRegionBounds = ctx?.setActiveRegionBounds;

  // Sync window bounds into context ref for canvas highlighting without re-rendering parent
  useEffect(() => {
    if (!setActiveRegionBounds) return;
    setActiveRegionBounds({end: safeEnd, start: safeStart});

    return () => {
      setActiveRegionBounds(null);
    };
  }, [setActiveRegionBounds, safeStart, safeEnd]);

  const startPct = duration > 0 ? (safeStart / duration) * 100 : 0;
  const widthPct = duration > 0 ? Math.max(0, ((safeEnd - safeStart) / duration) * 100) : 0;
  const endPct = startPct + widthPct;

  const isDisabled = ctx?.isDisabled ?? false;

  const handleDragStart = (
    type: "window" | "start" | "end",
    event: PointerEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    if (isDisabled || !onChange || duration <= 0) return;
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // ignore pointer capture issues
    }
    draggingRef.current = {
      originEnd: safeEnd,
      originStart: safeStart,
      originX: event.clientX,
      type,
    };
  };

  const handleDragMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = draggingRef.current;

    if (!drag || !onChange || duration <= 0 || !containerRef.current) return;
    event.stopPropagation();
    const rect = containerRef.current.getBoundingClientRect();

    if (rect.width <= 0) return;

    if (drag.type === "window") {
      const windowSpan = Math.max(0, drag.originEnd - drag.originStart);
      const deltaSec = ((event.clientX - drag.originX) / rect.width) * duration;
      const maxStart = Math.max(0, duration - windowSpan);
      const nextStart = clamp(drag.originStart + deltaSec, 0, maxStart);

      onChange(nextStart, nextStart + windowSpan);

      return;
    }

    const pointerTime = clamp(((event.clientX - rect.left) / rect.width) * duration, 0, duration);

    if (drag.type === "start") {
      onChange(Math.min(pointerTime, Math.max(0, safeEnd - minDuration)), safeEnd);
    } else {
      onChange(safeStart, Math.max(pointerTime, Math.min(duration, safeStart + minDuration)));
    }
  };

  const handleDragEnd = (event: PointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current) return;
    event.stopPropagation();
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch {
      // ignore release failure
    }
    draggingRef.current = null;
  };

  const handleKeyAdjust = (
    type: "window" | "start" | "end",
    event: KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (isDisabled || !onChange || duration <= 0) return;
    if (!["ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp", "End", "Home"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();

    const step = event.shiftKey ? 5 : 1;
    const isForward = event.key === "ArrowRight" || event.key === "ArrowUp";

    if (type === "window") {
      const span = Math.max(0, safeEnd - safeStart);
      const maxStart = Math.max(0, duration - span);
      const nextStart =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? maxStart
            : clamp(safeStart + (isForward ? step : -step), 0, maxStart);

      onChange(nextStart, nextStart + span);

      return;
    }

    if (type === "start") {
      const maxStart = Math.max(0, safeEnd - minDuration);
      const nextStart =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? maxStart
            : clamp(safeStart + (isForward ? step : -step), 0, maxStart);

      onChange(nextStart, safeEnd);

      return;
    }

    const minEnd = Math.min(duration, safeStart + minDuration);
    const nextEnd =
      event.key === "Home"
        ? minEnd
        : event.key === "End"
          ? duration
          : clamp(safeEnd + (isForward ? step : -step), minEnd, duration);

    onChange(safeStart, nextEnd);
  };

  if (duration <= 0) {
    return null;
  }

  return (
    <div
      ref={assignRef}
      aria-label={label}
      className={composeSlotClassName(slots.region, className)}
      data-mode={resolvedMode}
      data-slot="waveform-region"
      {...props}
    >
      <div className={slots.regionCurtain()} style={{left: 0, width: `${startPct}%`}} />
      <div
        className={slots.regionCurtain()}
        style={{left: `${endPct}%`, width: `${Math.max(0, 100 - endPct)}%`}}
      />

      <div className={slots.regionFrame()} style={{left: `${startPct}%`, width: `${widthPct}%`}}>
        {resolvedMode === "window" ? (
          <>
            <span className={slots.regionTimeStart()}>{formatWaveformTime(safeStart)}</span>
            <span className={slots.regionTimeEnd()}>{formatWaveformTime(safeEnd)}</span>
            <button
              aria-label="Preview clip position"
              aria-valuemax={Math.max(0, duration - (safeEnd - safeStart))}
              aria-valuemin={0}
              aria-valuenow={Math.round(safeStart)}
              aria-valuetext={`${formatWaveformTime(safeStart)} to ${formatWaveformTime(safeEnd)}`}
              className={slots.regionHandle()}
              data-mode="window"
              disabled={isDisabled}
              role="slider"
              type="button"
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => handleKeyAdjust("window", event)}
              onPointerCancel={handleDragEnd}
              onPointerDown={(event) => handleDragStart("window", event)}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
            >
              <svg
                aria-hidden="true"
                fill="none"
                height={12}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                viewBox="0 0 24 24"
                width={18}
              >
                <path d="m10 17-5-5 5-5" />
                <path d="m14 7 5 5-5 5" />
              </svg>
            </button>
          </>
        ) : null}
      </div>

      {resolvedMode === "range" ? (
        <>
          {(["start", "end"] as const).map((edge) => {
            const value = edge === "start" ? safeStart : safeEnd;
            const min = edge === "start" ? 0 : Math.min(duration, safeStart + minDuration);
            const max = edge === "start" ? Math.max(0, safeEnd - minDuration) : duration;
            const left = edge === "start" ? startPct : endPct;

            return (
              <button
                key={edge}
                aria-label={edge === "start" ? "Region start" : "Region end"}
                aria-valuemax={max}
                aria-valuemin={min}
                aria-valuenow={Math.round(value)}
                aria-valuetext={formatWaveformTime(value)}
                className={slots.regionHandle()}
                data-edge={edge}
                data-mode="range"
                disabled={isDisabled}
                role="slider"
                style={{left: `${left}%`}}
                type="button"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => handleKeyAdjust(edge, event)}
                onPointerCancel={handleDragEnd}
                onPointerDown={(event) => handleDragStart(edge, event)}
                onPointerMove={handleDragMove}
                onPointerUp={handleDragEnd}
              >
                <span className={slots.regionHandleLabel()}>{formatWaveformTime(value)}</span>
                <span aria-hidden="true" className="h-3.5 w-px bg-current" />
              </button>
            );
          })}
        </>
      ) : null}

      {children}
    </div>
  );
};

WaveformRegion.displayName = "HeroUI.Waveform.Region";

/* -------------------------------------------------------------------------------------------------
 * Waveform Phases (Song Structure Overlay)
 * -----------------------------------------------------------------------------------------------*/
interface WaveformPhasesProps extends ComponentPropsWithRef<"div"> {
  /** Ordered list of musical structure phases. */
  phases: WaveformPhase[];
  /** Show vertical diamond playhead line on top of phases. @default true */
  showPlayhead?: boolean;
}

const WaveformPhases = ({
  className,
  phases,
  ref,
  showPlayhead = true,
  ...props
}: WaveformPhasesProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);
  const duration = ctx?.duration ?? 0;
  const resolvedPhases = useMemo(() => resolveWaveformPhases(phases), [phases]);
  const effectiveProgress = ctx?.effectiveProgress ?? 0;

  if (duration <= 0 || resolvedPhases.length === 0) {
    return null;
  }

  return (
    <div
      ref={ref}
      aria-label="Track phases"
      className={composeSlotClassName(slots.phases, className)}
      data-slot="waveform-phases"
      {...props}
    >
      {resolvedPhases.map((phase, index) => {
        const next = resolvedPhases[index + 1];
        const endSec = clamp(phase.end ?? next?.start ?? duration, phase.start, duration);
        const startPct = clamp((phase.start / duration) * 100, 0, 100);
        const widthPct = Math.max(0, ((endSec - phase.start) / duration) * 100);

        return (
          <div
            key={phase.id}
            className={slots.phase()}
            data-phase-id={phase.id}
            style={{
              backgroundColor: `${phase.color}24`,
              borderColor: phase.color,
              left: `${startPct}%`,
              width: `${widthPct}%`,
            }}
          >
            <span className={slots.phaseLabel()} style={{color: phase.color}}>
              {phase.label}
            </span>
          </div>
        );
      })}
      {showPlayhead ? (
        <div
          aria-hidden="true"
          className={slots.playhead()}
          style={{left: `${clamp(effectiveProgress, 0, 100)}%`}}
        />
      ) : null}
    </div>
  );
};

WaveformPhases.displayName = "HeroUI.Waveform.Phases";

/* -------------------------------------------------------------------------------------------------
 * Waveform Markers & Marker (Comments / Cue Pins with Playback-Synced Tooltip)
 * -----------------------------------------------------------------------------------------------*/
interface WaveformMarkersProps extends ComponentPropsWithRef<"div"> {}

const WaveformMarkers = ({children, className, ref, ...props}: WaveformMarkersProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(slots.markers, className)}
      data-slot="waveform-markers"
      {...props}
    >
      {children}
    </div>
  );
};

WaveformMarkers.displayName = "HeroUI.Waveform.Markers";

interface WaveformMarkerProps extends ComponentPropsWithRef<"button"> {
  /** Timestamp in seconds along the waveform. */
  time?: number;
  /** Explicit horizontal percentage (`0-100`). Overrides `time` if provided. */
  position?: number;
  /** Marker appearance mode (`comment` avatar pin or `cue` flag). @default "comment" */
  kind?: "comment" | "cue";
  /** Text displayed inside tooltip or cue flag. */
  label?: string;
  /** Author display name for comment markers. */
  author?: string;
  /** Optional avatar image URL for comment markers. */
  avatarSrc?: string;
  /** Custom marker accent color. */
  color?: string;
  /** Highlight marker as actively selected. @default false */
  isActive?: boolean;
  /** Seconds after `time` during which playback automatically reveals this marker's tooltip & enlarges its avatar. @default 4 */
  activeWindow?: number;
  /** Render the floating tooltip when active, hovered, focused, or matched by playback. @default true */
  showTooltip?: boolean;
}

const WaveformMarker = ({
  activeWindow = 4,
  "aria-label": ariaLabelProp,
  author,
  avatarSrc,
  children,
  className,
  color,
  isActive = false,
  kind = "comment",
  label,
  onBlur,
  onClick,
  onFocus,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  position,
  ref,
  showTooltip = true,
  style,
  time,
  type = "button",
  ...props
}: WaveformMarkerProps) => {
  const ctx = useWaveformContext();
  const slots = useMemo(() => ctx?.slots ?? waveformVariants(), [ctx?.slots]);
  const tooltipId = useId();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const duration = ctx?.duration ?? 0;
  const activeTime =
    ctx?.isSeeking && ctx.seekPreviewProgress !== null
      ? (ctx.seekPreviewProgress / 100) * duration
      : (ctx?.currentTime ?? 0);

  const isPlaybackRevealed =
    time !== undefined &&
    duration > 0 &&
    (Boolean(ctx?.isPlaying) || activeTime > 0) &&
    activeTime >= time - 0.5 &&
    activeTime <= time + activeWindow;

  const isRevealed = isPlaybackRevealed || isActive;
  const shouldShowTooltip =
    showTooltip && Boolean(author || label) && (isRevealed || isHovered || isFocused);

  const pct =
    position !== undefined
      ? clamp(position, 1, 99)
      : time !== undefined && duration > 0
        ? clamp((time / duration) * 100, 1, 99)
        : 50;

  const edge = pct < 16 ? "start" : pct > 84 ? "end" : undefined;

  const timeLabel = time !== undefined ? formatWaveformTime(time) : undefined;
  const fallbackAriaLabel =
    ariaLabelProp ??
    (author && timeLabel
      ? `${author} at ${timeLabel}${label ? `: ${label}` : ""}`
      : (label ?? (timeLabel ? `Marker at ${timeLabel}` : "Waveform marker")));

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onClick?.(event);
  };

  return (
    <>
      <button
        ref={ref}
        aria-describedby={shouldShowTooltip ? tooltipId : undefined}
        aria-label={fallbackAriaLabel}
        className={composeSlotClassName(slots.marker, className)}
        data-active={isActive ? "true" : undefined}
        data-kind={kind}
        data-revealed={isRevealed ? "true" : undefined}
        data-slot="waveform-marker"
        type={type}
        style={{
          left: `${pct}%`,
          ...(color ? {backgroundColor: color, borderColor: color} : {}),
          ...style,
        }}
        onClick={handleClick}
        onBlur={(event) => {
          setIsFocused(false);
          onBlur?.(event);
        }}
        onFocus={(event) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onPointerDown={(event) => {
          event.stopPropagation();
          onPointerDown?.(event);
        }}
        onPointerEnter={(event) => {
          setIsHovered(true);
          onPointerEnter?.(event);
        }}
        onPointerLeave={(event) => {
          setIsHovered(false);
          onPointerLeave?.(event);
        }}
        {...props}
      >
        {children ??
          (avatarSrc ? (
            <img
              alt=""
              className="pointer-events-none size-full rounded-full object-cover"
              draggable={false}
              src={avatarSrc}
            />
          ) : kind === "cue" ? (
            (label ?? "CUE")
          ) : (
            (author || label || "M").charAt(0).toUpperCase()
          ))}
      </button>
      {shouldShowTooltip ? (
        <div
          className={slots.markerTooltip()}
          data-edge={edge}
          data-kind={kind}
          data-slot="waveform-marker-tooltip"
          id={tooltipId}
          role="tooltip"
          style={{left: `${pct}%`}}
        >
          {author || timeLabel ? (
            <div className={slots.markerTooltipAuthor()}>
              <span>{author ?? (kind === "cue" ? "Cue" : "Comment")}</span>
              {timeLabel ? <span className={slots.markerTooltipTime()}>{timeLabel}</span> : null}
            </div>
          ) : null}
          {label ? <div className={slots.markerTooltipText()}>{label}</div> : null}
        </div>
      ) : null}
    </>
  );
};

WaveformMarker.displayName = "HeroUI.Waveform.Marker";

/* -------------------------------------------------------------------------------------------------
 * Exports
 * -----------------------------------------------------------------------------------------------*/
export {
  WaveformBody,
  WaveformControls,
  WaveformEmpty,
  WaveformError,
  WaveformHeader,
  WaveformLoading,
  WaveformMarker,
  WaveformMarkers,
  WaveformPhases,
  WaveformRegion,
  WaveformRoot,
  WaveformTime,
  WaveformTrack,
};

export type {
  WaveformBodyProps,
  WaveformControlsProps,
  WaveformEmptyProps,
  WaveformErrorProps,
  WaveformHeaderProps,
  WaveformLoadingProps,
  WaveformMarkerProps,
  WaveformMarkersProps,
  WaveformPhasesProps,
  WaveformRegionProps,
  WaveformRootProps,
  WaveformTimeProps,
  WaveformTrackProps,
  WaveformVariants,
};
