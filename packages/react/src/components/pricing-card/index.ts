import type {ComponentProps} from "react";

import {
  PricingCardBilling,
  PricingCardFeature,
  PricingCardFeatures,
  PricingCardHeader,
  PricingCardPrice,
  PricingCardRoot,
  PricingCardTitle,
} from "./pricing-card";

export const PricingCard = Object.assign(PricingCardRoot, {
  Billing: PricingCardBilling,
  Feature: PricingCardFeature,
  Features: PricingCardFeatures,
  Header: PricingCardHeader,
  Price: PricingCardPrice,
  Root: PricingCardRoot,
  Title: PricingCardTitle,
});

export type PricingCard = {
  Props: ComponentProps<typeof PricingCardRoot>;
  RootProps: ComponentProps<typeof PricingCardRoot>;
  HeaderProps: ComponentProps<typeof PricingCardHeader>;
  TitleProps: ComponentProps<typeof PricingCardTitle>;
  PriceProps: ComponentProps<typeof PricingCardPrice>;
  BillingProps: ComponentProps<typeof PricingCardBilling>;
  FeaturesProps: ComponentProps<typeof PricingCardFeatures>;
  FeatureProps: ComponentProps<typeof PricingCardFeature>;
};

export * from "./pricing-card";
export type {PricingCardRootProps as PricingCardProps} from "./pricing-card";
export {pricingCardVariants, type PricingCardVariants} from "@heroui/styles";
