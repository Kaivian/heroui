"use client";

import {Button, Waveform} from "@heroui/react";
import {useEffect, useState} from "react";

import {DEMO_WAVEFORM_PEAKS} from "./sample-data";

export function Default() {
  const duration = 204;
  const [progress, setProgress] = useState(32);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;

    let frameId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = (now - lastTime) / 1000;

      lastTime = now;
      setProgress((prev) => {
        const next = prev + (dtSec / duration) * 100;

        return next >= 100 ? 0 : next;
      });

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, duration]);

  return (
    <Waveform
      className="w-full max-w-xl"
      duration={duration}
      isPlaying={isPlaying}
      progress={progress}
      samples={DEMO_WAVEFORM_PEAKS}
      onSeek={setProgress}
    >
      <Waveform.Header>
        <span className="font-medium text-foreground">Tidal Resonance (Original Mix)</span>
        <span className="font-mono">128 BPM</span>
      </Waveform.Header>
      <Waveform.Track />
      <Waveform.Time />
      <Waveform.Controls>
        <Button size="sm" variant="secondary" onPress={() => setIsPlaying((prev) => !prev)}>
          {isPlaying ? "Pause" : "Play"}
        </Button>
      </Waveform.Controls>
    </Waveform>
  );
}
