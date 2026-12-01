"use client";

import type {DropZonePickerProps} from "@heroui/react";

import {DropZone} from "@heroui/react";
import {useState} from "react";

export function Basic(props: DropZonePickerProps) {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <DropZone.Picker className="max-w-[420px]" {...props} onFiles={setFiles}>
      <p role="status">{files.map((file) => file.name).join(", ")}</p>
    </DropZone.Picker>
  );
}
