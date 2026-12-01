"use client";

import {DropZone} from "@heroui/react";
import {useState} from "react";

export function ImageOnly() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <DropZone.Picker
      accept="image/*"
      className="max-w-[420px]"
      description="Choose a PNG, JPEG, WebP, GIF or SVG image."
      label="Drop your images here"
      onFiles={setFiles}
    >
      <p role="status">{files.map((file) => file.name).join(", ")}</p>
    </DropZone.Picker>
  );
}
