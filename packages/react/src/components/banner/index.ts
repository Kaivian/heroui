import type {ComponentProps} from "react";

import {BannerActions, BannerContent, BannerImage, BannerRoot} from "./banner";

/* -------------------------------------------------------------------------------------------------
 * Compound Component
 * -----------------------------------------------------------------------------------------------*/
export const Banner = Object.assign(BannerRoot, {
  Actions: BannerActions,
  Content: BannerContent,
  Image: BannerImage,
  Root: BannerRoot,
});

export type Banner = {
  ActionsProps: ComponentProps<typeof BannerActions>;
  ContentProps: ComponentProps<typeof BannerContent>;
  ImageProps: ComponentProps<typeof BannerImage>;
  Props: ComponentProps<typeof BannerRoot>;
  RootProps: ComponentProps<typeof BannerRoot>;
};

/* -------------------------------------------------------------------------------------------------
 * Named Component
 * -----------------------------------------------------------------------------------------------*/
export {BannerActions, BannerContent, BannerImage, BannerRoot};

export type {
  BannerActionsProps,
  BannerContentProps,
  BannerImageProps,
  BannerRootProps,
  BannerRootProps as BannerProps,
} from "./banner";

/* -------------------------------------------------------------------------------------------------
 * Color Utilities
 * -----------------------------------------------------------------------------------------------*/
export {
  extractDominantGradient,
  generateDeterministicGradient,
  gradientFromAvatarPixels,
} from "./color-utils";

/* -------------------------------------------------------------------------------------------------
 * Variants
 * -----------------------------------------------------------------------------------------------*/
export {bannerVariants} from "@heroui/styles";

export type {BannerVariants} from "@heroui/styles";
