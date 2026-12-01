"use client";

import {DropZone} from "@heroui/react";

export function Disabled() {
  return (
    <DropZone.Picker
      isDisabled
      className="max-w-[420px]"
      description="File selection is temporarily disabled."
      label="File uploads are paused"
    />
  );
}
