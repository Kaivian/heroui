"use client";

import {DropZone} from "@heroui/react";
import {useState} from "react";

export function MaxSizeLimit() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <DropZone.Picker
      multiple
      accept=""
      className="max-w-[420px]"
      description="Choose any format. Larger files will be rejected."
      label="Attach files up to 5 MB"
      maxSize={5 * 1024 * 1024}
      onFiles={setFiles}
    >
      <p role="status">{files.map((file) => file.name).join(", ")}</p>
    </DropZone.Picker>
  );
}
