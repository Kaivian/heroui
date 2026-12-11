import type {Meta, StoryObj} from "@storybook/react";

import React from "react";

import {PricingCard} from "./index";

const meta = {
  argTypes: {variant: {control: "select", options: ["default", "featured"]}},
  component: PricingCard,
  title: "Components/Layout/PricingCard",
} satisfies Meta<typeof PricingCard>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  render: (args) => (
    <PricingCard {...args}>
      <PricingCard.Header>
        <PricingCard.Title>Studio</PricingCard.Title>
      </PricingCard.Header>
      <div>
        <PricingCard.Price>
          $12 <small className="text-sm">/ month</small>
        </PricingCard.Price>
        <PricingCard.Billing>$144 paid annually</PricingCard.Billing>
      </div>
      <PricingCard.Features>
        <PricingCard.Feature>Unlimited projects</PricingCard.Feature>
        <PricingCard.Feature>Three collaborators</PricingCard.Feature>
      </PricingCard.Features>
    </PricingCard>
  ),
};
