"use client";

import type {ComponentProps, RefObject} from "react";

import {dropZoneVariants} from "@heroui/styles";
import {AnimatePresence, motion, useReducedMotion} from "motion/react";
import React, {createContext, use, useRef} from "react";
import {mergeRefs} from "react-aria/mergeRefs";
import {DropZone as AriaDropZone} from "react-aria-components/DropZone";
import {Text} from "react-aria-components/Text";

import {composeTwRenderProps} from "../../utils/compose";
import {dom} from "../../utils/dom";
import {Button} from "../button";
import {CloseIcon} from "../icons";
import {ProgressBar} from "../progress-bar";

const slots = dropZoneVariants();
const PickerContext = createContext<RefObject<HTMLInputElement | null> | null>(null);
const DisabledContext = createContext(false);

export function DropZoneRoot({className, ...props}: ComponentProps<typeof dom.div>) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <PickerContext value={input}>
      <dom.div data-slot="drop-zone" {...props} className={slots.base({className})} />
    </PickerContext>
  );
}

export function DropZoneArea({
  className,
  isDisabled = false,
  render,
  ...props
}: ComponentProps<typeof AriaDropZone>) {
  const picker = use(PickerContext);

  return (
    <DisabledContext value={isDisabled}>
      <AriaDropZone
        {...props}
        className={composeTwRenderProps(className, slots.area())}
        data-slot="drop-zone-area"
        isDisabled={isDisabled}
        render={(domProps, state) => {
          const propsWithPicker = {
            ...domProps,
            onClick(event: React.MouseEvent<HTMLDivElement>) {
              domProps.onClick?.(event);
              const target = event.target;

              if (state.isDisabled || event.defaultPrevented || !(target instanceof Element))
                return;
              if (
                target.closest(
                  "button, input, a[href], label, select, textarea, [role=button], [contenteditable=true]",
                )
              )
                return;
              picker?.current?.click();
            },
          };

          return render ? render(propsWithPicker, state) : <div {...propsWithPicker} />;
        }}
      />
    </DisabledContext>
  );
}

type InputProps = Omit<ComponentProps<"input">, "type" | "onSelect"> & {
  onSelect?: (files: FileList) => void;
};

export function DropZoneInput({className, onChange, onSelect, ref, ...props}: InputProps) {
  const picker = use(PickerContext);

  return (
    <input
      {...props}
      ref={mergeRefs(picker, ref)}
      hidden
      className={slots.input({className})}
      data-slot="drop-zone-input"
      type="file"
      onChange={(event) => {
        const input = event.currentTarget;

        onChange?.(event);
        if (input.files?.length) onSelect?.(input.files);
        input.value = "";
      }}
    />
  );
}

export function DropZoneTrigger({
  children = "Select files",
  className,
  isDisabled,
  onPress,
  ...props
}: ComponentProps<typeof Button>) {
  const picker = use(PickerContext);
  const disabled = use(DisabledContext);

  return (
    <Button
      variant="outline"
      {...props}
      className={composeTwRenderProps(className, slots.trigger())}
      data-slot="drop-zone-trigger"
      isDisabled={disabled || isDisabled}
      onPress={(event) => {
        onPress?.(event);
        picker?.current?.click();
      }}
    >
      {children}
    </Button>
  );
}

export function DropZoneIcon({children, className, ...props}: ComponentProps<"span">) {
  return (
    <span aria-hidden data-slot="drop-zone-icon" {...props} className={slots.icon({className})}>
      {children ?? (
        <svg
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
        >
          <path d="M7 17H6a4.5 4.5 0 0 1-.5-9A6.5 6.5 0 0 1 18 7a5 5 0 0 1 0 10h-1M12 21V11m-4 4 4-4 4 4" />
        </svg>
      )}
    </span>
  );
}

export function DropZoneLabel({className, ...props}: ComponentProps<typeof Text>) {
  return (
    <Text
      data-slot="drop-zone-label"
      slot="label"
      {...props}
      className={slots.label({className})}
    />
  );
}

export function DropZoneDescription({className, ...props}: ComponentProps<"span">) {
  return (
    <span {...props} className={slots.description({className})} data-slot="drop-zone-description" />
  );
}

export function DropZoneFileList({children, className, ...props}: ComponentProps<"ul">) {
  return (
    <ul {...props} className={slots.fileList({className})} data-slot="drop-zone-file-list">
      <AnimatePresence initial={false} mode="popLayout">
        {children}
      </AnimatePresence>
    </ul>
  );
}

export function DropZoneFileItem({
  className,
  status,
  ...props
}: ComponentProps<typeof motion.li> & {status?: "uploading" | "complete" | "failed"}) {
  const reduced = useReducedMotion();

  return (
    <motion.li
      animate={{opacity: 1, y: 0}}
      exit={{opacity: 0, scale: reduced ? 1 : 0.97}}
      initial={{opacity: 0, y: reduced ? 0 : 6}}
      layout={reduced ? false : "position"}
      transition={{duration: reduced ? 0 : 0.2}}
      {...props}
      className={slots.fileItem({className})}
      data-slot="drop-zone-file-item"
      data-status={status}
    />
  );
}

export function DropZoneFileFormatIcon({
  className,
  color,
  format,
  ...props
}: ComponentProps<"span"> & {format?: string; color?: string}) {
  return (
    <span
      aria-hidden
      {...props}
      className={slots.fileFormatIcon({className})}
      data-slot="drop-zone-file-format-icon"
    >
      <svg fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 30 36">
        <path d="M5 2h13l8 8v22a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
        <path d="M18 2v8h8" />
      </svg>
      {!!format && (
        <span className="drop-zone__file-format-icon-badge" style={{backgroundColor: color}}>
          {format}
        </span>
      )}
    </span>
  );
}

export function DropZoneFileInfo({className, ...props}: ComponentProps<"div">) {
  return <div data-slot="drop-zone-file-info" {...props} className={slots.fileInfo({className})} />;
}

export function DropZoneFileName({className, ...props}: ComponentProps<"div">) {
  return <div data-slot="drop-zone-file-name" {...props} className={slots.fileName({className})} />;
}

export function DropZoneFileMeta({className, ...props}: ComponentProps<"div">) {
  return <div data-slot="drop-zone-file-meta" {...props} className={slots.fileMeta({className})} />;
}

export function DropZoneFileProgress({className, ...props}: ComponentProps<typeof ProgressBar>) {
  return (
    <ProgressBar
      aria-label="Upload progress"
      size="sm"
      {...props}
      className={composeTwRenderProps(className, slots.fileProgress())}
      data-slot="drop-zone-file-progress"
    />
  );
}

export const DropZoneFileProgressTrack = ProgressBar.Track;
export const DropZoneFileProgressFill = ProgressBar.Fill;

export function DropZoneFileRemoveTrigger({
  children,
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      isIconOnly
      aria-label="Remove file"
      size="sm"
      variant="ghost"
      {...props}
      className={composeTwRenderProps(className, slots.fileRemoveTrigger())}
      data-slot="drop-zone-file-remove-trigger"
    >
      {children ?? <CloseIcon aria-hidden />}
    </Button>
  );
}

export function DropZoneFileRetryTrigger({
  children,
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      isIconOnly
      aria-label="Retry upload"
      size="sm"
      variant="ghost"
      {...props}
      className={composeTwRenderProps(className, slots.fileRetryTrigger())}
      data-slot="drop-zone-file-retry-trigger"
    >
      {children ?? <span aria-hidden>↻</span>}
    </Button>
  );
}

DropZoneRoot.displayName = "HeroUI.DropZone";
DropZoneArea.displayName = "HeroUI.DropZone.Area";
DropZoneIcon.displayName = "HeroUI.DropZone.Icon";
DropZoneLabel.displayName = "HeroUI.DropZone.Label";
DropZoneDescription.displayName = "HeroUI.DropZone.Description";
DropZoneTrigger.displayName = "HeroUI.DropZone.Trigger";
DropZoneInput.displayName = "HeroUI.DropZone.Input";
DropZoneFileList.displayName = "HeroUI.DropZone.FileList";
DropZoneFileItem.displayName = "HeroUI.DropZone.FileItem";
DropZoneFileFormatIcon.displayName = "HeroUI.DropZone.FileFormatIcon";
DropZoneFileInfo.displayName = "HeroUI.DropZone.FileInfo";
DropZoneFileName.displayName = "HeroUI.DropZone.FileName";
DropZoneFileMeta.displayName = "HeroUI.DropZone.FileMeta";
DropZoneFileProgress.displayName = "HeroUI.DropZone.FileProgress";
DropZoneFileRemoveTrigger.displayName = "HeroUI.DropZone.FileRemoveTrigger";
DropZoneFileRetryTrigger.displayName = "HeroUI.DropZone.FileRetryTrigger";
