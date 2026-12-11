export const WAVEFORM_SAMPLE_COUNT = 2048;
export const WAVEFORM_BAR_WIDTH = 2;
export const WAVEFORM_BAR_GAP = 1;
export const WAVEFORM_BAR_RADIUS = 1.5;
export const WAVEFORM_BASELINE_RATIO = 0.67;

export const WAVEFORM_LOADING_BARS: readonly number[] = [
  0.18, 0.24, 0.31, 0.27, 0.36, 0.45, 0.52, 0.48, 0.39, 0.44, 0.58, 0.72, 0.84, 0.76, 0.63, 0.51,
  0.42, 0.49, 0.61, 0.74, 0.88, 0.92, 0.81, 0.67, 0.54, 0.43, 0.36, 0.46, 0.59, 0.68, 0.77, 0.69,
  0.56, 0.44, 0.33, 0.29, 0.38, 0.51, 0.66, 0.79, 0.89, 0.95, 0.86, 0.73, 0.6, 0.47, 0.38, 0.32,
  0.41, 0.55, 0.69, 0.81, 0.74, 0.62, 0.5, 0.42, 0.35, 0.47, 0.63, 0.78, 0.87, 0.91, 0.8, 0.68,
  0.53, 0.41, 0.34, 0.45, 0.58, 0.71, 0.83, 0.76, 0.64, 0.52, 0.39, 0.31, 0.28, 0.37, 0.49, 0.61,
  0.73, 0.82, 0.74, 0.62, 0.48, 0.39, 0.33, 0.42, 0.54, 0.65, 0.57, 0.45, 0.36, 0.29, 0.23, 0.18,
];

export interface WaveformBarLayout {
  count: number;
  pitch: number;
  barWidth: number;
  offset: number;
  scale: number;
}

export type WaveformPhaseType =
  | "unassigned"
  | "extended-intro"
  | "intro"
  | "build-up"
  | "drop"
  | "melody"
  | "breakdown"
  | "bridge"
  | "outro"
  | "extended-outro";

export interface WaveformPhase {
  id: string;
  type: WaveformPhaseType | string;
  start: number;
  end?: number;
  color?: string;
  label?: string;
}

export const WAVEFORM_PHASE_PRESETS = [
  {color: "#a6adb5", id: "unassigned", label: "Choose phase"},
  {color: "#b6c9d8", id: "extended-intro", label: "Extended intro"},
  {color: "#a9d5ce", id: "intro", label: "Intro"},
  {color: "#e4cea3", id: "build-up", label: "Build-up"},
  {color: "#dfb3bc", id: "drop", label: "Drop"},
  {color: "#c7b9e3", id: "melody", label: "Melody"},
  {color: "#b4c6e6", id: "breakdown", label: "Breakdown"},
  {color: "#c8d5ae", id: "bridge", label: "Bridge"},
  {color: "#d1c2b5", id: "outro", label: "Outro"},
  {color: "#b9c3ce", id: "extended-outro", label: "Extended outro"},
] as const;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;

  return Math.max(min, Math.min(max, value));
}

/** Fixed CSS dimensions; the backing canvas scale only controls display sharpness. */
export function getWaveformBarLayout(
  cssWidth: number,
  devicePixelRatio = 1,
  barWidth = WAVEFORM_BAR_WIDTH,
  barGap = WAVEFORM_BAR_GAP,
): WaveformBarLayout {
  const width = Math.max(1, cssWidth);
  const scale = Math.max(1, Math.round(width * devicePixelRatio)) / width;
  const safeBarWidth = Math.max(1, barWidth);
  const safeBarGap = Math.max(0, barGap);
  const step = safeBarWidth + safeBarGap;
  const count = Math.max(1, Math.floor((width + safeBarGap) / step));
  const cssBarWidth = Math.min(safeBarWidth, width);
  const usedWidth = (count - 1) * step + cssBarWidth;

  return {
    barWidth: cssBarWidth * scale,
    count,
    offset: Math.max(0, ((width - usedWidth) * scale) / 2),
    pitch: step * scale,
    scale,
  };
}

/** Preserve transients when narrowing; interpolate only when the source has fewer samples. */
export function getWaveformEnvelope(samples: number[], count: number, smoothing = 0.1): number[] {
  if (!samples.length || count <= 0) return [];
  const percent = samples.some((value) => value > 1);
  const source = samples.map((value) =>
    Number.isFinite(value) ? clamp(percent ? value / 100 : value, 0, 1) : 0,
  );
  const peaks = Array.from({length: count}, (_, index) => {
    if (count > source.length) {
      const position = count === 1 ? 0 : (index * (source.length - 1)) / (count - 1);
      const start = Math.floor(position);
      const next = Math.min(source.length - 1, start + 1);

      return source[start]! + (source[next]! - source[start]!) * (position - start);
    }
    const start = Math.floor((index * source.length) / count);
    const end = Math.floor(((index + 1) * source.length) / count);
    let peak = 0;

    for (let i = start; i < end; i++) {
      peak = Math.max(peak, source[i]!);
    }

    return peak;
  });
  const amount = clamp(smoothing, 0, 1);
  const smoothed = peaks.map((peak, index) => {
    const prev = peaks[Math.max(0, index - 1)]!;
    const next = peaks[Math.min(peaks.length - 1, index + 1)]!;

    return peak * (1 - amount) + ((prev + next) / 2) * amount;
  });
  const max = smoothed.reduce((peak, value) => Math.max(peak, value), 0.05);

  return smoothed.map((value) => value / max);
}

/** Blend only one bar interval at the playhead without changing waveform geometry. */
export function getWaveformProgressColor(
  ctx: CanvasRenderingContext2D,
  layout: WaveformBarLayout,
  progress: number,
  played: string,
  remaining: string,
): string | CanvasGradient {
  if (progress <= 0) return remaining;
  if (progress >= 100) return played;
  if (typeof ctx.createLinearGradient !== "function") return played;
  const playhead = layout.offset + (progress / 100) * layout.count * layout.pitch;
  const halfTransition = layout.pitch / 2;
  const gradient = ctx.createLinearGradient(
    playhead - halfTransition,
    0,
    playhead + halfTransition,
    0,
  );

  gradient.addColorStop(0, played);
  gradient.addColorStop(1, remaining);

  return gradient;
}

/** CSS size can stay unchanged when browser zoom or display density changes. */
export function watchCanvasPixelRatio(redraw: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  let media: MediaQueryList | undefined;
  const update = () => {
    media?.removeEventListener("change", update);
    if (typeof window.matchMedia === "function") {
      media = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
      media.addEventListener("change", update);
    }
    redraw();
  };

  if (typeof window.matchMedia === "function") {
    media = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    media.addEventListener("change", update);
  }
  window.addEventListener("resize", update);

  return () => {
    media?.removeEventListener("change", update);
    window.removeEventListener("resize", update);
  };
}

/** Format seconds into `m:ss`. */
export function formatWaveformTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const totalSecs = Math.floor(seconds);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;

  return `${mins}:${String(secs).padStart(2, "0")}`;
}

/** Resolve label & color for a track phase item. */
export function resolveWaveformPhases(phases: WaveformPhase[]) {
  const sorted = [...phases].sort((a, b) => a.start - b.start);
  const counts = new Map<string, number>();

  return sorted.map((phase) => {
    const preset =
      WAVEFORM_PHASE_PRESETS.find((item) => item.id === phase.type) ?? WAVEFORM_PHASE_PRESETS[0];
    const sameTypeCount = sorted.filter((item) => item.type === phase.type).length;
    const nextCount = (counts.get(phase.type) ?? 0) + 1;

    counts.set(phase.type, nextCount);

    const baseLabel = phase.label ?? preset.label;
    const label =
      phase.label || phase.type === "unassigned" || sameTypeCount <= 1
        ? baseLabel
        : `${baseLabel} ${nextCount}`;

    return {
      ...phase,
      color: phase.color ?? preset.color,
      label,
    };
  });
}
