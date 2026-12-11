"use client";

import type {PricingCardVariants} from "@heroui/styles";
import type {ComponentPropsWithRef} from "react";

import {pricingCardVariants} from "@heroui/styles";
import {Heading} from "react-aria-components/Heading";

export type PricingCardRootProps = ComponentPropsWithRef<"article"> & PricingCardVariants;

export function PricingCardRoot({className, variant, ...props}: PricingCardRootProps) {
  return (
    <article
      className={pricingCardVariants({variant}).base({className})}
      data-slot="pricing-card"
      {...props}
    />
  );
}

PricingCardRoot.displayName = "HeroUI.PricingCard";

// Only the root changes with the variant. Parts can be styled and composed independently.
const slots = pricingCardVariants();

export type PricingCardHeaderProps = ComponentPropsWithRef<"header">;

export function PricingCardHeader({className, ...props}: PricingCardHeaderProps) {
  return (
    <header className={slots.header({className})} data-slot="pricing-card-header" {...props} />
  );
}

PricingCardHeader.displayName = "HeroUI.PricingCard.Header";

export type PricingCardTitleProps = ComponentPropsWithRef<typeof Heading>;

export function PricingCardTitle({className, ...props}: PricingCardTitleProps) {
  return (
    <Heading
      className={slots.title({className})}
      data-slot="pricing-card-title"
      level={3}
      {...props}
    />
  );
}

PricingCardTitle.displayName = "HeroUI.PricingCard.Title";

export type PricingCardPriceProps = ComponentPropsWithRef<"p">;

export function PricingCardPrice({className, ...props}: PricingCardPriceProps) {
  return <p className={slots.price({className})} data-slot="pricing-card-price" {...props} />;
}

PricingCardPrice.displayName = "HeroUI.PricingCard.Price";

export type PricingCardBillingProps = ComponentPropsWithRef<"p">;

export function PricingCardBilling({className, ...props}: PricingCardBillingProps) {
  return <p className={slots.billing({className})} data-slot="pricing-card-billing" {...props} />;
}

PricingCardBilling.displayName = "HeroUI.PricingCard.Billing";

export type PricingCardFeaturesProps = ComponentPropsWithRef<"ul">;

export function PricingCardFeatures({className, ...props}: PricingCardFeaturesProps) {
  return (
    <ul className={slots.features({className})} data-slot="pricing-card-features" {...props} />
  );
}

PricingCardFeatures.displayName = "HeroUI.PricingCard.Features";

export type PricingCardFeatureProps = ComponentPropsWithRef<"li">;

export function PricingCardFeature({className, ...props}: PricingCardFeatureProps) {
  return <li className={slots.feature({className})} data-slot="pricing-card-feature" {...props} />;
}

PricingCardFeature.displayName = "HeroUI.PricingCard.Feature";
