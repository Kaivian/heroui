"use client";

import type {BannerVariants} from "@heroui/styles";
import type {ComponentPropsWithRef} from "react";

import {bannerVariants} from "@heroui/styles";
import {createContext, use, useEffect, useMemo, useState} from "react";

import {composeSlotClassName} from "../../utils/compose";

import {extractDominantGradient, generateDeterministicGradient} from "./color-utils";

/* -------------------------------------------------------------------------------------------------
 * Banner Context
 * -----------------------------------------------------------------------------------------------*/
interface BannerContextValue {
  slots?: ReturnType<typeof bannerVariants>;
}

const BannerContext = createContext<BannerContextValue>({});

/* -------------------------------------------------------------------------------------------------
 * Banner Root
 * -----------------------------------------------------------------------------------------------*/
interface BannerRootProps extends ComponentPropsWithRef<"div">, BannerVariants {
  /** Whether the banner currently displays an explicit cover image. */
  hasImage?: boolean;
  /** Source URL (e.g. user avatar) used to sample a dominant gradient when no cover image is set. */
  dominantColorFrom?: string | null;
  /** Seed string for deterministic fallback gradient generation. */
  gradientSeed?: string;
  /** Explicit CSS background/gradient used if dominant color extraction fails or is unavailable. */
  fallbackGradient?: string;
}

const BannerRoot = ({
  children,
  className,
  dominantColorFrom,
  fallbackGradient,
  gradientSeed,
  hasImage = false,
  radius = "none",
  ref,
  size = "md",
  style,
  ...props
}: BannerRootProps) => {
  const [extractionState, setExtractionState] = useState<{
    ambientFallback: boolean;
    gradient: string | null;
    source: string;
  } | null>(null);

  useEffect(() => {
    if (hasImage || !dominantColorFrom) {
      return;
    }

    let cancelled = false;

    extractDominantGradient(dominantColorFrom, gradientSeed ?? dominantColorFrom)
      .then((gradient) => {
        if (!cancelled) {
          setExtractionState({
            ambientFallback: false,
            gradient,
            source: dominantColorFrom,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setExtractionState({
            ambientFallback: true,
            gradient: null,
            source: dominantColorFrom,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dominantColorFrom, gradientSeed, hasImage]);

  const activeExtraction =
    !hasImage && dominantColorFrom && extractionState?.source === dominantColorFrom
      ? extractionState
      : null;
  const extractedGradient = activeExtraction?.gradient ?? null;
  const ambientFallback = activeExtraction?.ambientFallback ?? false;

  const slots = useMemo(() => bannerVariants({radius, size}), [radius, size]);
  const contextValue = useMemo(() => ({slots}), [slots]);

  const resolvedBackground = useMemo(() => {
    if (hasImage) {
      return undefined;
    }

    if (extractedGradient) {
      return extractedGradient;
    }

    if (fallbackGradient) {
      return fallbackGradient;
    }

    return generateDeterministicGradient(gradientSeed ?? dominantColorFrom ?? "banner");
  }, [dominantColorFrom, extractedGradient, fallbackGradient, gradientSeed, hasImage]);

  const mergedStyle = useMemo(
    () => (resolvedBackground ? {background: resolvedBackground, ...style} : style),
    [resolvedBackground, style],
  );

  return (
    <BannerContext value={contextValue}>
      <div
        ref={ref}
        className={composeSlotClassName(slots.base, className)}
        data-has-image={hasImage ? "true" : undefined}
        data-slot="banner"
        style={mergedStyle}
        {...props}
      >
        {!hasImage && ambientFallback && dominantColorFrom ? (
          <>
            <img
              alt=""
              aria-hidden="true"
              className={slots.ambient()}
              data-slot="banner-ambient"
              src={dominantColorFrom}
            />
            <div aria-hidden="true" className={slots.scrim()} data-slot="banner-scrim" />
          </>
        ) : null}
        {children}
      </div>
    </BannerContext>
  );
};

BannerRoot.displayName = "HeroUI.Banner";

/* -------------------------------------------------------------------------------------------------
 * Banner Image
 * -----------------------------------------------------------------------------------------------*/
interface BannerImageProps extends ComponentPropsWithRef<"img"> {
  /** Whether to render a left-dark-to-right-light scrim overlay above the image. */
  showScrim?: boolean;
}

const BannerImage = ({alt = "", className, ref, showScrim = false, ...props}: BannerImageProps) => {
  const {slots} = use(BannerContext);
  const resolvedSlots = useMemo(() => slots ?? bannerVariants(), [slots]);

  return (
    <>
      <img
        ref={ref}
        alt={alt}
        className={composeSlotClassName(resolvedSlots.image, className)}
        data-slot="banner-image"
        {...props}
      />
      {showScrim ? (
        <div aria-hidden="true" className={resolvedSlots.scrim()} data-slot="banner-scrim" />
      ) : null}
    </>
  );
};

BannerImage.displayName = "HeroUI.Banner.Image";

/* -------------------------------------------------------------------------------------------------
 * Banner Actions
 * -----------------------------------------------------------------------------------------------*/
interface BannerActionsProps extends ComponentPropsWithRef<"div"> {
  /** When true, actions are hidden until the banner is hovered, focused within, or `isVisible` is true. */
  showOnHover?: boolean;
  /** Forces actions to remain visible even when `showOnHover` is enabled. */
  isVisible?: boolean;
}

const BannerActions = ({
  children,
  className,
  isVisible = false,
  ref,
  showOnHover = false,
  ...props
}: BannerActionsProps) => {
  const {slots} = use(BannerContext);
  const resolvedSlots = useMemo(() => slots ?? bannerVariants(), [slots]);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(resolvedSlots.actions, className)}
      data-show-on-hover={showOnHover ? "true" : undefined}
      data-slot="banner-actions"
      data-visible={isVisible ? "true" : undefined}
      {...props}
    >
      {children}
    </div>
  );
};

BannerActions.displayName = "HeroUI.Banner.Actions";

/* -------------------------------------------------------------------------------------------------
 * Banner Content
 * -----------------------------------------------------------------------------------------------*/
interface BannerContentProps extends ComponentPropsWithRef<"div"> {}

const BannerContent = ({children, className, ref, ...props}: BannerContentProps) => {
  const {slots} = use(BannerContext);
  const resolvedSlots = useMemo(() => slots ?? bannerVariants(), [slots]);

  return (
    <div
      ref={ref}
      className={composeSlotClassName(resolvedSlots.content, className)}
      data-slot="banner-content"
      {...props}
    >
      {children}
    </div>
  );
};

BannerContent.displayName = "HeroUI.Banner.Content";

export {BannerActions, BannerContent, BannerImage, BannerRoot};
export type {BannerActionsProps, BannerContentProps, BannerImageProps, BannerRootProps};
