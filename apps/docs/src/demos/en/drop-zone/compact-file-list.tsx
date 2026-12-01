"use client";

import {CircleCheckFill, CloudArrowUpIn, TrashBin} from "@gravity-ui/icons";
import {DropZone} from "@heroui/react";
import {useEffect, useRef, useState} from "react";

const examples = [
  {
    color: "#00b956",
    failed: false,
    format: "SVG",
    name: "Logo dark.svg",
    progress: 100,
    size: "24 KB",
  },
  {
    color: "#287dff",
    failed: false,
    format: "DOCX",
    name: "Meeting notes.docx",
    progress: 68,
    size: "350 KB",
  },
  {
    color: "#ae46ff",
    failed: true,
    format: "MP4",
    name: "Demo recording.mp4",
    progress: 0,
    size: "5.0 MB",
  },
];

export function CompactFileList() {
  const [files, setFiles] = useState(examples);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  function retry(name: string) {
    window.clearInterval(timer.current);
    setFiles((current) =>
      current.map((file) => (file.name === name ? {...file, failed: false, progress: 0} : file)),
    );
    let progress = 0;

    timer.current = window.setInterval(() => {
      progress = Math.min(progress + 10, 100);
      const value = progress;

      setFiles((current) =>
        current.map((file) => (file.name === name ? {...file, progress: value} : file)),
      );
      if (value === 100) window.clearInterval(timer.current);
    }, 180);
  }

  function remove(name: string) {
    if (name === examples[2]?.name) window.clearInterval(timer.current);
    setFiles((current) => current.filter((file) => file.name !== name));
  }

  return (
    <DropZone className="drop-zone--compact">
      <DropZone.FileList aria-label="Selected files">
        {files.map((file) => (
          <DropZone.FileItem
            key={file.name}
            status={file.failed ? "failed" : file.progress === 100 ? "complete" : "uploading"}
          >
            <DropZone.FileFormatIcon color={file.color} format={file.format} />
            <DropZone.FileInfo>
              <DropZone.FileName title={file.name}>{file.name}</DropZone.FileName>
              <DropZone.FileMeta>
                {file.size}
                {!file.failed && (
                  <>
                    <span aria-hidden>|</span>
                    {file.progress === 100 ? (
                      <CircleCheckFill aria-label="Complete" className="size-3 text-success" />
                    ) : (
                      <CloudArrowUpIn aria-label="Uploading" className="size-3" />
                    )}
                    {file.progress}%
                  </>
                )}
              </DropZone.FileMeta>
              {!!file.failed && (
                <>
                  <DropZone.FileMeta role="status">
                    Something went wrong, please retry
                  </DropZone.FileMeta>
                  <DropZone.FileRetryTrigger
                    aria-label={`Retry ${file.name}`}
                    isIconOnly={false}
                    variant="danger-soft"
                    onPress={() => retry(file.name)}
                  >
                    Try again
                  </DropZone.FileRetryTrigger>
                </>
              )}
            </DropZone.FileInfo>
            <DropZone.FileRemoveTrigger
              aria-label={`Remove ${file.name}`}
              onPress={() => remove(file.name)}
            >
              <TrashBin />
            </DropZone.FileRemoveTrigger>
          </DropZone.FileItem>
        ))}
      </DropZone.FileList>
    </DropZone>
  );
}
