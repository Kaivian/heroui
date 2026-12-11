import type {WaveformPhase} from "@heroui/react";

export const DEMO_WAVEFORM_PEAKS: number[] = Array.from({length: 140}, (_, index) => {
  const dropBoost = index > 44 && index < 96 ? 0.22 : 0;
  const wave =
    Math.sin(index * 0.17) * 0.24 + Math.cos(index * 0.41) * 0.16 + Math.sin(index * 0.06) * 0.22;

  return Math.max(0.1, Math.min(1, 0.38 + dropBoost + wave));
});

export const DEMO_TRACK_PHASES: WaveformPhase[] = [
  {id: "intro", label: "前奏", start: 0, type: "intro"},
  {id: "build", label: "铺垫", start: 34, type: "build-up"},
  {id: "drop", label: "高潮", start: 68, type: "drop"},
  {id: "breakdown", label: "间奏", start: 122, type: "breakdown"},
  {id: "outro", label: "尾奏", start: 158, type: "outro"},
];
