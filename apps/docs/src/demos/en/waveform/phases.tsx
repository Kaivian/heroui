"use client";

import {Waveform} from "@heroui/react";
import {useState} from "react";

import {DEMO_TRACK_PHASES, DEMO_WAVEFORM_PEAKS} from "./sample-data";

export function Phases() {
  const [progress, setProgress] = useState(48);

  return (
    <Waveform
      isPlaying
      className="w-full max-w-xl"
      duration={204}
      progress={progress}
      samples={DEMO_WAVEFORM_PEAKS}
      size="lg"
      onSeek={setProgress}
    >
      <Waveform.Header>
        <span className="font-medium text-foreground">Song Structure Phases</span>
        <span>5 phases</span>
      </Waveform.Header>
      <Waveform.Track>
        <Waveform.Phases phases={DEMO_TRACK_PHASES} />
      </Waveform.Track>
      <Waveform.Time />
    </Waveform>
  );
}
