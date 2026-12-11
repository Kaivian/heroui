"use client";

import type {LoadingButtonProps} from "@heroui/react";

import {useEffect, useState} from "react";

import {LoadingState, defaultLabels} from "./loading-state";

const stages = ["idle", "loading", "done"] as const;

function useDemoLoading() {
  const [state, setState] = useState<LoadingButtonProps["state"]>("idle");

  useEffect(() => {
    if (state !== "loading") return;

    const frame = requestAnimationFrame(() => setState("done"));

    return () => cancelAnimationFrame(frame);
  }, [state]);

  return {onPress: () => setState("loading"), state};
}

export function LoadingStatePreview() {
  const iconButton = useDemoLoading();
  const failureButton = useDemoLoading();
  const [spinning, setSpinning] = useState(false);
  const textButton = useDemoLoading();
  const [labels, setLabels] = useState(defaultLabels);
  const [iconOnly, setIconOnly] = useState({done: false, idle: false, loading: false});

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <LoadingState {...iconButton} labels={{}} />
        <LoadingState
          {...failureButton}
          labels={{done: "Upload failed", idle: "Try failed upload"}}
          result="failure"
        />
        <span className="inline-flex" onAnimationIteration={() => setSpinning(false)}>
          <LoadingState
            indicator="spinner"
            labels={{idle: "Upload File", loading: "Uploading..."}}
            state={spinning ? "loading" : "idle"}
            onPress={() =>
              setSpinning(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            }
          />
        </span>
      </div>
      <LoadingState
        {...textButton}
        labels={{
          done: iconOnly.done ? "" : labels.done,
          idle: iconOnly.idle ? "" : labels.idle,
          loading: iconOnly.loading ? "" : labels.loading,
        }}
      />
      <details className="w-full max-w-md text-sm">
        <summary className="cursor-pointer text-center">Customize button</summary>
        <div className="mt-3 grid gap-2">
          {stages.map((stage) => (
            <div key={stage} className="flex items-center gap-3">
              <label className="flex min-w-0 flex-1 items-center gap-2">
                <span className="w-14 shrink-0 capitalize">{stage}</span>
                <input
                  className="min-w-0 flex-1 rounded-md border px-2 py-1"
                  value={labels[stage]}
                  onChange={(event) => setLabels({...labels, [stage]: event.target.value})}
                />
              </label>
              <label className="flex items-center gap-1">
                <input
                  aria-label={`Icon only when ${stage}`}
                  checked={iconOnly[stage]}
                  type="checkbox"
                  onChange={(event) => setIconOnly({...iconOnly, [stage]: event.target.checked})}
                />
                Icon only
              </label>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
