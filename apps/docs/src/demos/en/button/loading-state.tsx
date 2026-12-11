"use client";

import type {LoadingButtonProps} from "@heroui/react";

import {Paperclip} from "@gravity-ui/icons";
import {LoadingButton} from "@heroui/react";

export const defaultLabels = {done: "Uploaded", idle: "Upload file", loading: "Uploading file…"};

export function LoadingState({
  indicator,
  labels = defaultLabels,
  onPress,
  result,
  state,
}: Pick<LoadingButtonProps, "state" | "onPress" | "indicator" | "labels" | "result">) {
  return (
    <LoadingButton
      aria-label={labels[state] || (state === "done" ? "Upload again" : "Upload file")}
      icon={<Paperclip />}
      indicator={indicator}
      labels={labels}
      result={result}
      state={state}
      onPress={onPress}
    />
  );
}
