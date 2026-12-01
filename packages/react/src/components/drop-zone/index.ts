import type {DropZonePickerProps} from "./picker";
import type {ComponentProps} from "react";

import {
  DropZoneArea,
  DropZoneDescription,
  DropZoneFileFormatIcon,
  DropZoneFileInfo,
  DropZoneFileItem,
  DropZoneFileList,
  DropZoneFileMeta,
  DropZoneFileName,
  DropZoneFileProgress,
  DropZoneFileProgressFill,
  DropZoneFileProgressTrack,
  DropZoneFileRemoveTrigger,
  DropZoneFileRetryTrigger,
  DropZoneIcon,
  DropZoneInput,
  DropZoneLabel,
  DropZoneRoot,
  DropZoneTrigger,
} from "./drop-zone";
import {DropZonePicker} from "./picker";

export const DropZone = Object.assign(DropZoneRoot, {
  Area: DropZoneArea,
  Description: DropZoneDescription,
  FileFormatIcon: DropZoneFileFormatIcon,
  FileInfo: DropZoneFileInfo,
  FileItem: DropZoneFileItem,
  FileList: DropZoneFileList,
  FileMeta: DropZoneFileMeta,
  FileName: DropZoneFileName,
  FileProgress: DropZoneFileProgress,
  FileProgressFill: DropZoneFileProgressFill,
  FileProgressTrack: DropZoneFileProgressTrack,
  FileRemoveTrigger: DropZoneFileRemoveTrigger,
  FileRetryTrigger: DropZoneFileRetryTrigger,
  Icon: DropZoneIcon,
  Input: DropZoneInput,
  Label: DropZoneLabel,
  Picker: DropZonePicker,
  Root: DropZoneRoot,
  Trigger: DropZoneTrigger,
});

export type DropZone = {
  Props: DropZoneRootProps;
  PickerProps: DropZonePickerProps;
  RootProps: DropZoneRootProps;
  AreaProps: DropZoneAreaProps;
  IconProps: DropZoneIconProps;
  LabelProps: DropZoneLabelProps;
  DescriptionProps: DropZoneDescriptionProps;
  TriggerProps: DropZoneTriggerProps;
  InputProps: DropZoneInputProps;
  FileListProps: DropZoneFileListProps;
  FileItemProps: DropZoneFileItemProps;
  FileFormatIconProps: DropZoneFileFormatIconProps;
  FileInfoProps: DropZoneFileInfoProps;
  FileNameProps: DropZoneFileNameProps;
  FileMetaProps: DropZoneFileMetaProps;
  FileProgressProps: DropZoneFileProgressProps;
  FileProgressTrackProps: DropZoneFileProgressTrackProps;
  FileProgressFillProps: DropZoneFileProgressFillProps;
  FileRemoveTriggerProps: DropZoneFileRemoveTriggerProps;
  FileRetryTriggerProps: DropZoneFileRetryTriggerProps;
};

export type DropZoneProps = DropZoneRootProps;
export type DropZoneRootProps = ComponentProps<typeof DropZoneRoot>;
export type DropZoneAreaProps = ComponentProps<typeof DropZoneArea>;
export type DropZoneIconProps = ComponentProps<typeof DropZoneIcon>;
export type DropZoneLabelProps = ComponentProps<typeof DropZoneLabel>;
export type DropZoneDescriptionProps = ComponentProps<typeof DropZoneDescription>;
export type DropZoneTriggerProps = ComponentProps<typeof DropZoneTrigger>;
export type DropZoneInputProps = ComponentProps<typeof DropZoneInput>;
export type DropZoneFileListProps = ComponentProps<typeof DropZoneFileList>;
export type DropZoneFileItemProps = ComponentProps<typeof DropZoneFileItem>;
export type DropZoneFileFormatIconProps = ComponentProps<typeof DropZoneFileFormatIcon>;
export type DropZoneFileInfoProps = ComponentProps<typeof DropZoneFileInfo>;
export type DropZoneFileNameProps = ComponentProps<typeof DropZoneFileName>;
export type DropZoneFileMetaProps = ComponentProps<typeof DropZoneFileMeta>;
export type DropZoneFileProgressProps = ComponentProps<typeof DropZoneFileProgress>;
export type DropZoneFileProgressTrackProps = ComponentProps<typeof DropZoneFileProgressTrack>;
export type DropZoneFileProgressFillProps = ComponentProps<typeof DropZoneFileProgressFill>;
export type DropZoneFileRemoveTriggerProps = ComponentProps<typeof DropZoneFileRemoveTrigger>;
export type DropZoneFileRetryTriggerProps = ComponentProps<typeof DropZoneFileRetryTrigger>;

export * from "./drop-zone";
export {DropZonePicker, type DropZonePickerProps};
export {dropZoneVariants, type DropZoneVariants} from "@heroui/styles";
