import type {VariantProps} from "tailwind-variants";

import {tv} from "tailwind-variants";

export const pricingCardVariants = tv({
  defaultVariants: {variant: "default"},
  slots: {
    base: "pricing-card",
    billing: "pricing-card__billing",
    feature: "pricing-card__feature",
    features: "pricing-card__features",
    header: "pricing-card__header",
    price: "pricing-card__price",
    title: "pricing-card__title",
  },
  variants: {
    variant: {
      default: {},
      featured: {base: "pricing-card--featured"},
    },
  },
});

export type PricingCardVariants = VariantProps<typeof pricingCardVariants>;
