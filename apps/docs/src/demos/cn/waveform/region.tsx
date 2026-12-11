"use client";

import {Waveform, formatWaveformTime} from "@heroui/react";
import {useState} from "react";

import {DEMO_WAVEFORM_PEAKS} from "./sample-data";

export function Region() {
  const duration = 210;
  const [range, setRange] = useState<[number, number]>([32, 118]);
  const [progress, setProgress] = useState(42);

  return (
    <Waveform
      isPlaying
      className="w-full max-w-xl"
      duration={duration}
      progress={progress}
      samples={DEMO_WAVEFORM_PEAKS}
      size="lg"
      onSeek={setProgress}
    >
      <Waveform.Header>
        <span className="font-medium text-foreground">选择待分析音频区间</span>
        <span className="font-mono text-accent">
          {formatWaveformTime(range[0])} – {formatWaveformTime(range[1])}（已选{" "}
          {Math.round(range[1] - range[0])}秒）
        </span>
      </Waveform.Header>
      <Waveform.Track>
        <Waveform.Region
          end={range[1]}
          minDuration={5}
          mode="range"
          start={range[0]}
          onChange={(start, end) => setRange([start, end])}
        />
      </Waveform.Track>
      <Waveform.Time />
    </Waveform>
  );
}
