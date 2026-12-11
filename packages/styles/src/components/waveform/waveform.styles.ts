import type {VariantProps} from "tailwind-variants";

import {tv} from "tailwind-variants";

export const waveformVariants = tv({
  defaultVariants: {
    color: "accent",
    loadingVariant: "baseline",
    size: "md",
    variant: "mirrored",
  },
  slots: {
    base: "waveform",
    baseline: "waveform__baseline",
    body: "waveform__body",
    canvas: "waveform__canvas",
    commentAddPin: "waveform__comment-add-pin",
    commentUserAvatar: "waveform__comment-user-avatar",
    commentUserPin: "waveform__comment-user-pin",
    commentUserTime: "waveform__comment-user-time",
    controls: "waveform__controls",
    empty: "waveform__empty",
    emptyPill: "waveform__empty-pill",
    error: "waveform__error",
    errorPill: "waveform__error-pill",
    header: "waveform__header",
    loading: "waveform__loading",
    loadingBarBottom: "waveform__loading-bar-bottom",
    loadingBarTop: "waveform__loading-bar-top",
    loadingBars: "waveform__loading-bars",
    loadingColumn: "waveform__loading-column",
    loadingEq: "waveform__loading-eq",
    loadingEqBar: "waveform__loading-eq-bar",
    loadingIndicator: "waveform__loading-indicator",
    loadingLabel: "waveform__loading-label",
    loadingScan: "waveform__loading-scan",
    marker: "waveform__marker",
    markerTooltip: "waveform__marker-tooltip",
    markerTooltipAuthor: "waveform__marker-tooltip-author",
    markerTooltipText: "waveform__marker-tooltip-text",
    markerTooltipTime: "waveform__marker-tooltip-time",
    markers: "waveform__markers",
    phase: "waveform__phase",
    phaseLabel: "waveform__phase-label",
    phases: "waveform__phases",
    playhead: "waveform__playhead",
    region: "waveform__region",
    regionCurtain: "waveform__region-curtain",
    regionFrame: "waveform__region-frame",
    regionHandle: "waveform__region-handle",
    regionHandleLabel: "waveform__region-handle-label",
    regionTimeEnd: "waveform__region-time-end",
    regionTimeStart: "waveform__region-time-start",
    scrubLine: "waveform__scrub-line",
    scrubTooltip: "waveform__scrub-tooltip",
    time: "waveform__time",
    timeCurrent: "waveform__time-current",
    timeTotal: "waveform__time-total",
    track: "waveform__track",
  },
  variants: {
    color: {
      accent: {
        base: "waveform--accent",
      },
      danger: {
        base: "waveform--danger",
      },
      default: {
        base: "waveform--default",
      },
      success: {
        base: "waveform--success",
      },
      warning: {
        base: "waveform--warning",
      },
    },
    loadingVariant: {
      bars: {
        loading: "waveform__loading--bars",
      },
      baseline: {
        loading: "waveform__loading--baseline",
      },
      shimmer: {
        loading: "waveform__loading--shimmer",
      },
    },
    size: {
      hero: {
        base: "waveform--hero",
      },
      lg: {
        base: "waveform--lg",
      },
      md: {
        base: "waveform--md",
      },
      sm: {
        base: "waveform--sm",
      },
    },
    variant: {
      bars: {
        base: "waveform--bars",
      },
      mirrored: {
        base: "waveform--mirrored",
      },
      preview: {
        base: "waveform--preview",
      },
    },
  },
});

export type WaveformVariants = VariantProps<typeof waveformVariants>;
