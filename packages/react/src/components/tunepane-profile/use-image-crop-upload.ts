"use client";

import type {CropResult} from "../image-crop";
import type {ChangeEvent, RefObject} from "react";

import {useCallback, useEffect, useRef, useState} from "react";

export type CropTarget = "avatar" | "banner";

interface CropState {
  aspectRatio: number;
  isOpen: boolean;
  src: string | null;
  target: CropTarget;
}

export function revokeIfBlob(url: string | null | undefined) {
  if (url?.startsWith("blob:")) {
    URL.revokeObjectURL(url);
  }
}

export interface UseImageCropUploadOptions {
  bannerAspectRatio?: number;
  bannerRef: RefObject<HTMLDivElement | null>;
  onAvatarCropped: (result: CropResult) => void;
  onBannerCropped: (result: CropResult) => void;
}

export function useImageCropUpload({
  bannerAspectRatio,
  bannerRef,
  onAvatarCropped,
  onBannerCropped,
}: UseImageCropUploadOptions) {
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const [cropState, setCropState] = useState<CropState>({
    aspectRatio: 1,
    isOpen: false,
    src: null,
    target: "avatar",
  });

  const cropSrcRef = useRef<string | null>(cropState.src);

  useEffect(() => {
    cropSrcRef.current = cropState.src;
  }, [cropState.src]);

  useEffect(() => {
    return () => {
      revokeIfBlob(cropSrcRef.current);
    };
  }, []);

  const openAvatarPicker = useCallback(() => {
    avatarInputRef.current?.click();
  }, []);

  const openBannerPicker = useCallback(() => {
    bannerInputRef.current?.click();
  }, []);

  const openCropperForFile = useCallback(
    (file: File, target: CropTarget) => {
      const objectUrl = URL.createObjectURL(file);
      let aspectRatio = 1;

      if (target === "banner") {
        const rect = bannerRef.current?.getBoundingClientRect();

        aspectRatio =
          bannerAspectRatio ??
          (rect && rect.width > 0 && rect.height > 0 ? rect.width / rect.height : 16 / 9);
      }

      revokeIfBlob(cropSrcRef.current);
      setCropState({
        aspectRatio,
        isOpen: true,
        src: objectUrl,
        target,
      });
    },
    [bannerRef, bannerAspectRatio],
  );

  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>, target: CropTarget) => {
      const file = event.target.files?.[0];

      event.target.value = "";
      if (!file) return;

      openCropperForFile(file, target);
    },
    [openCropperForFile],
  );

  const handleCropOpenChange = useCallback((isOpen: boolean) => {
    if (!isOpen) {
      revokeIfBlob(cropSrcRef.current);
      setCropState((prev) => ({...prev, isOpen: false, src: null}));

      return;
    }

    setCropState((prev) => ({...prev, isOpen: true}));
  }, []);

  const handleCropComplete = useCallback(
    (result: CropResult) => {
      if (cropState.target === "avatar") {
        onAvatarCropped(result);
      } else {
        onBannerCropped(result);
      }
    },
    [cropState.target, onAvatarCropped, onBannerCropped],
  );

  return {
    avatarInputRef,
    bannerInputRef,
    cropState,
    handleCropComplete,
    handleCropOpenChange,
    handleFileChange,
    openAvatarPicker,
    openBannerPicker,
  };
}
