"use client";

import {DropZone} from "@heroui/react";
import {useState} from "react";

export function MultipleFiles() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <DropZone.Picker
      multiple
      className="max-w-[480px]"
      description="Select multiple files of any format, up to 50 MB each."
      label="Add attachments"
      maxSize={50 * 1024 * 1024}
      onFiles={setFiles}
    >
      <p role="status">{files.map((file) => file.name).join(", ")}</p>
    </DropZone.Picker>
  );
}
