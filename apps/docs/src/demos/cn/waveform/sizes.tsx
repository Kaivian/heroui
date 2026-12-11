"use client";

import {Waveform} from "@heroui/react";

import {DEMO_WAVEFORM_PEAKS} from "./sample-data";

export function Sizes() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      {(["sm", "md", "lg", "hero"] as const).map((size) => (
        <Waveform
          key={size}
          isPlaying
          duration={180}
          progress={45}
          samples={DEMO_WAVEFORM_PEAKS}
          size={size}
        >
          <Waveform.Header>
            <span className="font-mono uppercase">{size}</span>
          </Waveform.Header>
          <Waveform.Track />
          <Waveform.Time />
        </Waveform>
      ))}

      <Waveform
        isPlaying
        barGap={3}
        barRadius={2}
        barWidth={4}
        duration={180}
        progress={58}
        samples={DEMO_WAVEFORM_PEAKS}
        size="md"
        width={380}
      >
        <Waveform.Header>
          <span className="font-mono">自定义宽度与柱条几何（width=380, barWidth=4, barGap=3）</span>
        </Waveform.Header>
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>
    </div>
  );
}
