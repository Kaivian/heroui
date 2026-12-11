import type {VariantProps} from "tailwind-variants";

import {tv} from "tailwind-variants";

export const tunepaneNavigationBarVariants = tv({
  base: "tunepane-navigation-bar",
  variants: {
    layout: {
      desktop: "tunepane-navigation-bar--desktop",
      mobile: "tunepane-navigation-bar--mobile",
    },
  },
});
export type TunepaneNavigationBarVariants = VariantProps<typeof tunepaneNavigationBarVariants>;
