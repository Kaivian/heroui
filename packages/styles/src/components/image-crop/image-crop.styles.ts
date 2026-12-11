import type {VariantProps} from "tailwind-variants";

import {tv} from "tailwind-variants";

export const imageCropVariants = tv({
  defaultVariants: {
    shape: "round",
  },
  slots: {
    actions: "image-crop__actions",
    base: "image-crop",
    body: "image-crop__body",
    controls: "image-crop__controls",
    error: "image-crop__error",
    footer: "image-crop__footer",
    frame: "image-crop__frame",
    image: "image-crop__image",
    overlay: "image-crop__overlay",
    slider: "image-crop__slider",
    stage: "image-crop__stage",
    viewport: "image-crop__viewport",
    zoomGroup: "image-crop__zoom-group",
    zoomValue: "image-crop__zoom-value",
  },
  variants: {
    shape: {
      rect: {
        frame: "image-crop__frame--rect",
      },
      round: {
        frame: "image-crop__frame--round",
      },
    },
  },
});

export type ImageCropVariants = VariantProps<typeof imageCropVariants>;
