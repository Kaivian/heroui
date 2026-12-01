"use client";

import {Paperclip} from "@gravity-ui/icons";
import {DropZone} from "@heroui/react";
import {useState} from "react";

export function CustomTriggers() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <div className="flex w-full max-w-[480px] flex-col gap-4">
      <DropZone.Picker
        multiple
        accept=".pdf,.docx,.txt"
        className="max-w-[480px]"
        label="Drop documents here"
        maxSize={25 * 1024 * 1024}
        trigger={<DropZone.Trigger variant="primary">Upload documents</DropZone.Trigger>}
        onFiles={setFiles}
      />
      <DropZone.Picker
        accept=""
        className="max-w-[480px]"
        label="Attach supporting files"
        maxSize={10 * 1024 * 1024}
        trigger={
          <DropZone.Trigger variant="ghost">
            <Paperclip />
            Browse device
          </DropZone.Trigger>
        }
        onFiles={setFiles}
      />
      <DropZone.Picker
        accept=".csv,.xlsx"
        className="max-w-[480px]"
        description="Choose a CSV or Excel workbook."
        label="Import a spreadsheet"
        trigger={<DropZone.Trigger variant="secondary">Choose spreadsheet</DropZone.Trigger>}
        onFiles={setFiles}
      />
      <p role="status">{files.map((file) => file.name).join(", ")}</p>
    </div>
  );
}
