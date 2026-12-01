"use client";

import {Picture} from "@gravity-ui/icons";
import {DropZone} from "@heroui/react";
import {useState} from "react";

export function CustomIcon() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <DropZone.Picker
      accept="image/png,image/jpeg"
      className="max-w-[420px]"
      description="Choose a PNG or JPEG under 2 MB. Recommended size: 400 � 400."
      icon={<Picture />}
      label="Upload a profile picture"
      maxSize={2 * 1024 * 1024}
      onFiles={setFiles}
    >
      <p role="status">{files.map((file) => file.name).join(", ")}</p>
    </DropZone.Picker>
  );
}
