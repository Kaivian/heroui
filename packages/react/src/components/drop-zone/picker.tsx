"use client";

import type {ComponentProps, ReactNode} from "react";

import {useState} from "react";

import {
  DropZoneArea,
  DropZoneDescription,
  DropZoneIcon,
  DropZoneInput,
  DropZoneLabel,
  DropZoneRoot,
  DropZoneTrigger,
} from "./drop-zone";

export interface DropZonePickerProps extends Omit<ComponentProps<typeof DropZoneRoot>, "onSelect"> {
  accept?: string;
  multiple?: boolean;
  /** Maximum size per file, in bytes. */
  maxSize?: number;
  isDisabled?: boolean;
  label?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  trigger?: ReactNode;
  onFiles?: (files: File[]) => void;
}

export function DropZonePicker({
  accept,
  children,
  description,
  icon,
  isDisabled,
  label = "Drop a file here or click to browse",
  maxSize,
  multiple,
  onFiles,
  trigger,
  ...props
}: DropZonePickerProps) {
  const [error, setError] = useState("");

  function select(files: File[]) {
    if (isDisabled) return;
    const types = (accept ?? "")
      .toLowerCase()
      .split(",")
      .map((type) => type.trim())
      .filter(Boolean);
    const accepted: File[] = [];
    const errors: string[] = [];

    for (const file of multiple ? files : files.slice(0, 1)) {
      const matches = types.some((type) => {
        if (type.startsWith(".")) return file.name.toLowerCase().endsWith(type);
        if (type.endsWith("/*")) return file.type.toLowerCase().startsWith(type.slice(0, -1));

        return file.type.toLowerCase() === type;
      });

      if (types.length && !matches) errors.push(`${file.name}: unsupported file type.`);
      else if (maxSize !== undefined && file.size > maxSize)
        errors.push(`${file.name}: exceeds the ${maxSize / 1024 / 1024} MB limit.`);
      else accepted.push(file);
    }
    setError(errors.join(" "));
    if (accepted.length) onFiles?.(accepted);
  }

  return (
    <DropZoneRoot {...props}>
      <DropZoneArea
        isDisabled={isDisabled}
        onDrop={async (event) => {
          const items = event.items.filter((item) => item.kind === "file");
          const files = await Promise.all(items.map((item) => item.getFile()));

          select(files);
        }}
      >
        <DropZoneIcon>{icon}</DropZoneIcon>
        <DropZoneLabel>{label}</DropZoneLabel>
        {!!description && <DropZoneDescription>{description}</DropZoneDescription>}
        {trigger ?? <DropZoneTrigger>{multiple ? "Select files" : "Select file"}</DropZoneTrigger>}
      </DropZoneArea>
      <DropZoneInput
        accept={accept}
        disabled={isDisabled}
        multiple={multiple}
        onSelect={(files) => select(Array.from(files))}
      />
      <div className="drop-zone__error" role="status">
        {error}
      </div>
      {children}
    </DropZoneRoot>
  );
}
DropZonePicker.displayName = "HeroUI.DropZone.Picker";
