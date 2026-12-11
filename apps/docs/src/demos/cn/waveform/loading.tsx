"use client";

import type {WaveformLoadingVariant, WaveformStatus} from "@heroui/react";

import {Button, Waveform} from "@heroui/react";
import {useState} from "react";

import {DEMO_WAVEFORM_PEAKS} from "./sample-data";

export function Loading() {
  const [status, setStatus] = useState<WaveformStatus>("loading");
  const [loadingVariant, setLoadingVariant] = useState<WaveformLoadingVariant>("baseline");
  const [progress, setProgress] = useState(25);

  const simulateLoad = (variant: WaveformLoadingVariant) => {
    setLoadingVariant(variant);
    setStatus("loading");
    window.setTimeout(() => {
      setStatus("ready");
    }, 900);
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {(["baseline", "bars", "shimmer"] as const).map((variant) => (
          <Button
            key={variant}
            size="sm"
            variant={status === "loading" && loadingVariant === variant ? "primary" : "secondary"}
            onPress={() => {
              setLoadingVariant(variant);
              setStatus("loading");
            }}
          >
            加载样式：{variant}
          </Button>
        ))}
        <Button
          size="sm"
          variant={status === "empty" ? "primary" : "secondary"}
          onPress={() => setStatus("empty")}
        >
          空状态
        </Button>
        <Button
          size="sm"
          variant={status === "error" ? "danger" : "secondary"}
          onPress={() => setStatus("error")}
        >
          错误状态
        </Button>
        <Button size="sm" variant="tertiary" onPress={() => simulateLoad(loadingVariant)}>
          模拟加载完成
        </Button>
      </div>

      <Waveform
        isPlaying
        duration={180}
        emptyLabel="请选择或上传音频以生成波形"
        errorLabel="无法加载音频波形"
        loadingLabel="正在分析音频波形..."
        loadingVariant={loadingVariant}
        progress={progress}
        samples={status === "ready" ? DEMO_WAVEFORM_PEAKS : []}
        size="lg"
        status={status}
        onSeek={setProgress}
      >
        <Waveform.Track />
        <Waveform.Time />
      </Waveform>
    </div>
  );
}
