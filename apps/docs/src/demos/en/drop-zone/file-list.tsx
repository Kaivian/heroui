"use client";

import {DropZone} from "@heroui/react";
import {useEffect, useRef, useState} from "react";

interface Entry {
  id: string;
  file: Pick<File, "name" | "type" | "size">;
  progress: number;
  failed?: boolean;
}

const sampleFiles = [
  {
    file: {name: "Project brief.pdf", size: 2306867, type: "application/pdf"},
    id: "brief",
    progress: 100,
  },
  {file: {name: "Cover image.png", size: 491520, type: "image/png"}, id: "cover", progress: 42},
  {
    failed: true,
    file: {name: "Walkthrough.mp4", size: 8388608, type: "video/mp4"},
    id: "video",
    progress: 34,
  },
];

export function FileList() {
  const [entries, setEntries] = useState<Entry[]>(sampleFiles);
  const timers = useRef(new Map<string, number>());

  useEffect(() => {
    const active = timers.current;

    return () => active.forEach(window.clearInterval);
  }, []);

  function startUpload(id: string, start = 0) {
    window.clearInterval(timers.current.get(id));
    // The docs preview simulates transport. An application can supply real upload progress here.
    let progress = start;
    const timer = window.setInterval(() => {
      progress = Math.min(100, progress + 8);
      const value = progress;

      setEntries((current) =>
        current.map((entry) => (entry.id === id ? {...entry, progress: value} : entry)),
      );
      if (value === 100) {
        window.clearInterval(timer);
        timers.current.delete(id);
      }
    }, 170);

    timers.current.set(id, timer);
  }

  useEffect(() => {
    for (const entry of sampleFiles) {
      if (!entry.failed && entry.progress < 100) startUpload(entry.id, entry.progress);
    }
  }, []);

  function addFiles(files: File[]) {
    for (const file of files) {
      const id = crypto.randomUUID();

      setEntries((current) => [...current, {file, id, progress: 0}]);
      startUpload(id);
    }
  }

  function remove(id: string) {
    window.clearInterval(timers.current.get(id));
    timers.current.delete(id);
    setEntries((current) => current.filter((entry) => entry.id !== id));
  }

  return (
    <DropZone.Picker
      multiple
      accept=".pdf,.doc,.docx,image/*,video/*"
      className="max-w-[480px]"
      description="Add documents, images or videos, up to 10 MB each."
      label="Upload project files"
      maxSize={10 * 1024 * 1024}
      onFiles={addFiles}
    >
      <DropZone.FileList aria-label="Selected files">
        {entries.map(({failed, file, id, progress}) => (
          <DropZone.FileItem
            key={id}
            status={failed ? "failed" : progress < 100 ? "uploading" : "complete"}
          >
            <DropZone.FileFormatIcon
              color={file.type.startsWith("image/") ? "var(--accent)" : "var(--muted)"}
              format={file.name.split(".").pop()?.slice(0, 5).toUpperCase()}
            />
            <DropZone.FileInfo>
              <DropZone.FileName title={file.name}>{file.name}</DropZone.FileName>
              <DropZone.FileMeta>
                {file.size >= 1024 * 1024
                  ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
                  : file.size < 1024
                    ? `${file.size} B`
                    : `${(file.size / 1024).toFixed(1)} KB`}{" "}
                · {failed ? "Failed" : progress === 100 ? "Complete" : `Uploading ${progress}%`}
              </DropZone.FileMeta>

              <DropZone.FileProgress
                aria-label={`Uploading ${file.name}`}
                color={failed ? "danger" : progress === 100 ? "success" : "accent"}
                value={progress}
              >
                <DropZone.FileProgressTrack>
                  <DropZone.FileProgressFill />
                </DropZone.FileProgressTrack>
              </DropZone.FileProgress>
              {!!failed && (
                <DropZone.FileRetryTrigger
                  aria-label={`Retry ${file.name}`}
                  className="self-start"
                  isIconOnly={false}
                  onPress={() => {
                    setEntries((current) =>
                      current.map((entry) =>
                        entry.id === id ? {...entry, failed: false, progress: 0} : entry,
                      ),
                    );
                    startUpload(id);
                  }}
                >
                  Try again
                </DropZone.FileRetryTrigger>
              )}
            </DropZone.FileInfo>
            <DropZone.FileRemoveTrigger
              aria-label={`Remove ${file.name}`}
              onPress={() => remove(id)}
            />
          </DropZone.FileItem>
        ))}
      </DropZone.FileList>
    </DropZone.Picker>
  );
}
