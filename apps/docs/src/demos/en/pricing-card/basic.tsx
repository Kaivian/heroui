"use client";

import type {PricingCardProps} from "@heroui/react";

import {PricingCard} from "@heroui/react";

export function Basic(props: PricingCardProps) {
  return (
    <PricingCard aria-label="Studio" className="w-full max-w-xs" {...props}>
      <PricingCard.Header>
        <PricingCard.Title>Studio</PricingCard.Title>
        <p className="text-sm text-muted">For small recording teams</p>
      </PricingCard.Header>
      <div>
        <PricingCard.Price>
          $12 <span className="text-sm font-normal">/ month</span>
        </PricingCard.Price>
        <PricingCard.Billing>$144 paid annually</PricingCard.Billing>
      </div>
      <PricingCard.Features>
        <PricingCard.Feature>Unlimited projects</PricingCard.Feature>
        <PricingCard.Feature>Three collaborators</PricingCard.Feature>
      </PricingCard.Features>
    </PricingCard>
  );
}
