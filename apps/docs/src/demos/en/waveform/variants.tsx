"use client";

import {Waveform} from "@heroui/react";
import {useState} from "react";

import {DEMO_WAVEFORM_PEAKS} from "./sample-data";

export function Variants() {
  const [progress, setProgress] = useState(38);
  const [previewRange, setPreviewRange] = useState<[number, number]>([60, 90]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <Waveform
        isPlaying
        duration={195}
        progress={progress}
        samples={DEMO_WAVEFORM_PEAKS}
        variant="mirrored"
        onSeek={setProgress}
      >
        <Waveform.Header>
          <span className="font-medium text-foreground">Mirrored (67% Baseline)</span>
        </Waveform.Header>
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>

      <Waveform
        isPlaying
        duration={195}
        progress={progress}
        samples={DEMO_WAVEFORM_PEAKS}
        variant="bars"
        onSeek={setProgress}
      >
        <Waveform.Header>
          <span className="font-medium text-foreground">Symmetrical Bars</span>
        </Waveform.Header>
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>

      <Waveform
        isPlaying
        duration={195}
        progress={progress}
        samples={DEMO_WAVEFORM_PEAKS}
        variant="preview"
        onSeek={setProgress}
      >
        <Waveform.Header>
          <span className="font-medium text-foreground">Preview Highlight</span>
        </Waveform.Header>
        <Waveform.Track>
          <Waveform.Region
            end={previewRange[1]}
            mode="window"
            start={previewRange[0]}
            onChange={(start, end) => setPreviewRange([start, end])}
          />
        </Waveform.Track>
        <Waveform.Time />
      </Waveform>
    </div>
  );
}
