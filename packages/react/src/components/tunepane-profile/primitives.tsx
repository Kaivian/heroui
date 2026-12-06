"use client";

import type {DropdownPopoverProps} from "../dropdown";

import {Camera, Trash2, Upload} from "lucide-react";

import {Button} from "../button";
import {Dropdown} from "../dropdown";
import {Label} from "../label";
import {Separator} from "../separator";

export interface ImageActionMenuProps {
  ariaLabel: string;
  isDisabled?: boolean;
  isOpen: boolean;
  onDelete: () => void;
  onOpenChange: (isOpen: boolean) => void;
  onReplace: () => void;
  placement?: DropdownPopoverProps["placement"];
}

export function ImageActionMenu({
  ariaLabel,
  isDisabled,
  isOpen,
  onDelete,
  onOpenChange,
  onReplace,
  placement = "bottom",
}: ImageActionMenuProps) {
  return (
    <Dropdown isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button aria-label={ariaLabel} isDisabled={isDisabled} size="sm" variant="secondary">
        <Camera size={16} />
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
            <Upload size={16} />
            <Label>Replace image</Label>
          </Dropdown.Item>
          <Separator variant="secondary" />
          <Dropdown.Item id="delete" textValue="Delete image" variant="danger">
            <Trash2 size={16} />
            <Label>Delete image</Label>
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
