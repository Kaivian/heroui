import type {Meta, StoryObj} from "@storybook/react";

import {SearchBar} from "./search-bar";

const meta: Meta<typeof SearchBar> = {
  title: "Components/SearchBar",
  component: SearchBar,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof SearchBar>;

export const Default: Story = {
  args: {
    children: "SearchBar Component",
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <SearchBar variant="default">Default</SearchBar>
      <SearchBar variant="primary">Primary</SearchBar>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <SearchBar size="sm">Small</SearchBar>
      <SearchBar size="md">Medium</SearchBar>
      <SearchBar size="lg">Large</SearchBar>
    </div>
  ),
};
