import type {Meta, StoryObj} from "@storybook/react";

import React from "react";

import {DropZone} from "./index";

const meta = {component: DropZone, title: "Components/DropZone"} satisfies Meta<typeof DropZone>;

export default meta;
export const Default: StoryObj<typeof DropZone> = {
  render: () => (
    <DropZone>
      <DropZone.Area>
        <DropZone.Icon />
        <DropZone.Label>Drop your documents here</DropZone.Label>
        <DropZone.Description>Choose one or more documents.</DropZone.Description>
        <DropZone.Trigger />
      </DropZone.Area>
      <DropZone.Input multiple />
    </DropZone>
  ),
};
