import type {VariantProps} from "tailwind-variants";

import {tv} from "tailwind-variants";

export const bannerVariants = tv({
  defaultVariants: {
    radius: "none",
    size: "md",
  },
  slots: {
    actions: "banner__actions",
    ambient: "banner__ambient",
    base: "banner",
    content: "banner__content",
    image: "banner__image",
    scrim: "banner__scrim",
  },
  variants: {
    radius: {
      lg: {
        base: "banner--radius-lg",
      },
      md: {
        base: "banner--radius-md",
      },
      none: {
        base: "banner--radius-none",
      },
    },
    size: {
      lg: {
        base: "banner--lg",
      },
      md: {
        base: "banner--md",
      },
      sm: {
        base: "banner--sm",
      },
    },
  },
});

export type BannerVariants = VariantProps<typeof bannerVariants>;
