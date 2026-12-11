"use client";

import type {DropdownPopoverProps} from "@heroui/react";

import {Button, Dropdown, Label, Separator} from "@heroui/react";
import {Camera, Trash2, Upload} from "lucide-react";

export interface ImageActionMenuProps {
  ariaLabel: string;
  isOpen: boolean;
  onDelete: () => void;
  onOpenChange: (isOpen: boolean) => void;
  onReplace: () => void;
  placement?: DropdownPopoverProps["placement"];
}

export function ImageActionMenu({
  ariaLabel,
  isOpen,
  onDelete,
  onOpenChange,
  onReplace,
  placement = "bottom",
}: ImageActionMenuProps) {
  return (
    <Dropdown isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button size="sm" variant="secondary">
        <Camera className="size-3.5" />
        Update image
      </Button>
      <Dropdown.Popover placement={placement}>
        <Dropdown.Menu
          aria-label={ariaLabel}
          onAction={(key) => {
            if (key === "replace") {
              onReplace();
            } else if (key === "delete") {
              onDelete();
            }
          }}
        >
          <Dropdown.Item id="replace" textValue="Replace image">
            <Upload className="size-4 shrink-0 text-muted" />
            <Label>Replace image</Label>
          </Dropdown.Item>
          <Separator variant="secondary" />
          <Dropdown.Item id="delete" textValue="Delete image" variant="danger">
            <Trash2 className="size-4 shrink-0" />
            <Label>Delete image</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
