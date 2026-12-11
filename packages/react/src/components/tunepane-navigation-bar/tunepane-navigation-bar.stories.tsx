"use client";

import type {Meta, StoryObj} from "@storybook/react";

import {TunepaneNavigationBar} from "./index";

const meta = {
  component: TunepaneNavigationBar,
  parameters: {layout: "fullscreen"},
  title: "Components/TunepaneNavigationBar",
} satisfies Meta<typeof TunepaneNavigationBar>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const SignedIn: Story = {
  args: {
    messages: {
      items: [
        {
          date: "Today",
          id: "welcome",
          isOfficial: true,
          preview: "Your first track is ready.",
          sender: "Tunepane",
        },
      ],
    },
    user: {credits: 120, name: "Alex", slug: "alex"},
  },
};
