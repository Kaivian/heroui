import type {ComponentProps} from "react";

import {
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
} from "./waveform";

/* -------------------------------------------------------------------------------------------------
 * Compound Component
 * -----------------------------------------------------------------------------------------------*/
export const Waveform = Object.assign(WaveformRoot, {
  Body: WaveformBody,
  Controls: WaveformControls,
  Empty: WaveformEmpty,
  Error: WaveformError,
  Header: WaveformHeader,
  Loading: WaveformLoading,
  Marker: WaveformMarker,
  Markers: WaveformMarkers,
  Phases: WaveformPhases,
  Region: WaveformRegion,
  Root: WaveformRoot,
  Time: WaveformTime,
  Track: WaveformTrack,
});

export type Waveform = {
  BodyProps: ComponentProps<typeof WaveformBody>;
  ControlsProps: ComponentProps<typeof WaveformControls>;
  EmptyProps: ComponentProps<typeof WaveformEmpty>;
  ErrorProps: ComponentProps<typeof WaveformError>;
  HeaderProps: ComponentProps<typeof WaveformHeader>;
  LoadingProps: ComponentProps<typeof WaveformLoading>;
  MarkerProps: ComponentProps<typeof WaveformMarker>;
  MarkersProps: ComponentProps<typeof WaveformMarkers>;
  PhasesProps: ComponentProps<typeof WaveformPhases>;
  Props: ComponentProps<typeof WaveformRoot>;
  RegionProps: ComponentProps<typeof WaveformRegion>;
  RootProps: ComponentProps<typeof WaveformRoot>;
  TimeProps: ComponentProps<typeof WaveformTime>;
  TrackProps: ComponentProps<typeof WaveformTrack>;
};

/* -------------------------------------------------------------------------------------------------
 * Named Component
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
  WaveformColor,
  WaveformControlsProps,
  WaveformEmptyProps,
  WaveformErrorProps,
  WaveformHeaderProps,
  WaveformLoadingProps,
  WaveformLoadingVariant,
  WaveformMarkerProps,
  WaveformMarkersProps,
  WaveformPhasesProps,
  WaveformRegionProps,
  WaveformRootProps,
  WaveformRootProps as WaveformProps,
  WaveformSize,
  WaveformStatus,
  WaveformTimeProps,
  WaveformTrackProps,
  WaveformVariant,
} from "./waveform";

/* -------------------------------------------------------------------------------------------------
 * Utilities
 * -----------------------------------------------------------------------------------------------*/
export {
  clamp,
  formatWaveformTime,
  getWaveformBarLayout,
  getWaveformEnvelope,
  getWaveformProgressColor,
  resolveWaveformPhases,
  watchCanvasPixelRatio,
  WAVEFORM_BAR_GAP,
  WAVEFORM_BAR_RADIUS,
  WAVEFORM_BAR_WIDTH,
  WAVEFORM_BASELINE_RATIO,
  WAVEFORM_LOADING_BARS,
  WAVEFORM_PHASE_PRESETS,
  WAVEFORM_SAMPLE_COUNT,
} from "./waveform-utils";

export type {WaveformBarLayout, WaveformPhase, WaveformPhaseType} from "./waveform-utils";

/* -------------------------------------------------------------------------------------------------
 * Variants
 * -----------------------------------------------------------------------------------------------*/
export {waveformVariants} from "@heroui/styles";

export type {WaveformVariants} from "@heroui/styles";
