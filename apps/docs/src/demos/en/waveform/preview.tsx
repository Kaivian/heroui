"use client";

import {Button, Waveform, formatWaveformTime} from "@heroui/react";
import {useEffect, useState} from "react";

import {DEMO_WAVEFORM_PEAKS} from "./sample-data";

export function Preview() {
  const duration = 210;
  const [range, setRange] = useState<[number, number]>([48, 78]);
  const [currentTime, setCurrentTime] = useState(52);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;

    let frameId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = (now - lastTime) / 1000;

      lastTime = now;
      setCurrentTime((prev) => {
        const next = prev + dtSec;

        if (next < range[0] || next >= range[1]) {
          return range[0];
        }

        return next;
      });

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, range]);

  return (
    <Waveform
      className="w-full max-w-xl"
      currentTime={currentTime}
      duration={duration}
      isPlaying={isPlaying}
      samples={DEMO_WAVEFORM_PEAKS}
      size="lg"
      variant="preview"
      onSeekTime={setCurrentTime}
    >
      <Waveform.Header>
        <span className="font-medium text-foreground">30s Highlight Clip</span>
        <span className="font-mono">
          {formatWaveformTime(range[0])} – {formatWaveformTime(range[1])}
        </span>
      </Waveform.Header>
      <Waveform.Track>
        <Waveform.Region
          end={range[1]}
          mode="window"
          start={range[0]}
          onChange={(start, end) => setRange([start, end])}
        />
      </Waveform.Track>
      <Waveform.Time />
      <Waveform.Controls>
        <Button size="sm" variant="secondary" onPress={() => setIsPlaying((prev) => !prev)}>
          {isPlaying ? "Pause Preview" : "Play Preview"}
        </Button>
      </Waveform.Controls>
    </Waveform>
  );
}
