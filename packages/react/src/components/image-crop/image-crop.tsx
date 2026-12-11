"use client";

import type {CropResult} from "./crop-utils";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
} from "react";

import {imageCropVariants} from "@heroui/styles";
import {useCallback, useEffect, useMemo, useRef, useState} from "react";

import {Button} from "../button";
import {Modal} from "../modal";
import {Slider} from "../slider";
import {Tooltip} from "../tooltip";

import {clampPan, computeCoverScale, computeCropArea, renderCroppedImage} from "./crop-utils";

export interface ImageCropProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  src: string | null;
  shape?: "round" | "rect";
  aspectRatio?: number;
  title?: string;
  fileName?: string;
  maxWidth?: number;
  maxHeight?: number;
  minZoom?: number;
  maxZoom?: number;
  saveLabel?: string;
  cancelLabel?: string;
  className?: string;
  onCropComplete: (result: CropResult) => Promise<void> | void;
}

const ZOOM_STEP = 0.1;
const PAN_KEY_STEP = 12;

const ZoomOutIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height="16"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
    width="16"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </svg>
);

const ZoomInIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height="16"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
    width="16"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
    <line x1="11" x2="11" y1="8" y2="14" />
    <line x1="8" x2="14" y1="11" y2="11" />
  </svg>
);

const ResetIcon = () => (
  <svg
    aria-hidden="true"
    fill="none"
    height="15"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
    width="15"
  >
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

export const ImageCrop = ({
  aspectRatio,
  cancelLabel = "Cancel",
  className,
  fileName = "cropped-image",
  isOpen,
  maxHeight,
  maxWidth,
  maxZoom = 3,
  minZoom = 1,
  onCropComplete,
  onOpenChange,
  saveLabel = "Save",
  shape = "round",
  src,
  title = "Crop image",
}: ImageCropProps) => {
  const resolvedAspectRatio = aspectRatio ?? (shape === "round" ? 1 : 16 / 9);
  const slots = useMemo(() => imageCropVariants({shape}), [shape]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPan: {x: number; y: number};
  } | null>(null);

  const [frameSize, setFrameSize] = useState<{width: number; height: number}>({
    width: 0,
    height: 0,
  });
  const [naturalSize, setNaturalSize] = useState<{width: number; height: number}>({
    width: 0,
    height: 0,
  });
  const [zoom, setZoom] = useState<number>(minZoom);
  const [pan, setPan] = useState<{x: number; y: number}>({x: 0, y: 0});
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset crop state whenever the modal opens or image source changes
  const stateKey = `${isOpen}:${src ?? ""}:${minZoom}`;
  const [prevStateKey, setPrevStateKey] = useState(stateKey);

  if (prevStateKey !== stateKey) {
    setPrevStateKey(stateKey);
    if (isOpen) {
      setZoom(minZoom);
      setPan({x: 0, y: 0});
      setNaturalSize({width: 0, height: 0});
      setError(null);
      setIsSaving(false);
    }
  }

  // Track exact pixel dimensions of the crop viewport via ResizeObserver
  useEffect(() => {
    if (!isOpen) return;
    const el = viewportRef.current;

    if (!el) return;

    const updateSize = (width: number, height: number) => {
      if (width > 0 && height > 0) {
        setFrameSize((prev) =>
          prev.width === width && prev.height === height ? prev : {width, height},
        );
      }
    };

    updateSize(el.clientWidth, el.clientHeight);

    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const {height, width} = entry.contentRect;

        updateSize(width, height);
      }
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, [isOpen, resolvedAspectRatio]);

  const baseScale = useMemo(
    () =>
      computeCoverScale(naturalSize.width, naturalSize.height, frameSize.width, frameSize.height),
    [naturalSize.width, naturalSize.height, frameSize.width, frameSize.height],
  );

  const clampCurrentPan = useCallback(
    (nextPan: {x: number; y: number}, nextZoom: number) =>
      clampPan(
        nextPan,
        naturalSize.width,
        naturalSize.height,
        baseScale,
        nextZoom,
        frameSize.width,
        frameSize.height,
      ),
    [naturalSize.width, naturalSize.height, baseScale, frameSize.width, frameSize.height],
  );

  const handleZoomChange = useCallback(
    (nextZoomRaw: number) => {
      const nextZoom = Math.min(maxZoom, Math.max(minZoom, Number(nextZoomRaw.toFixed(3))));

      setZoom(nextZoom);
      setPan((prev) => clampCurrentPan(prev, nextZoom));
    },
    [clampCurrentPan, maxZoom, minZoom],
  );

  const handleReset = useCallback(() => {
    setZoom(minZoom);
    setPan({x: 0, y: 0});
  }, [minZoom]);

  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (isSaving || !src) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      dragStateRef.current = {
        pointerId: e.pointerId,
        startPan: pan,
        startX: e.clientX,
        startY: e.clientY,
      };
      setIsDragging(true);
    },
    [isSaving, pan, src],
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;

      if (!drag || drag.pointerId !== e.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;

      setPan(clampCurrentPan({x: drag.startPan.x + dx, y: drag.startPan.y + dy}, zoom));
    },
    [clampCurrentPan, zoom],
  );

  const handlePointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;

    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStateRef.current = null;
    setIsDragging(false);
  }, []);

  const handleWheel = useCallback(
    (e: ReactWheelEvent<HTMLDivElement>) => {
      if (isSaving || !src) return;
      e.preventDefault();
      handleZoomChange(zoom - e.deltaY * 0.002);
    },
    [handleZoomChange, isSaving, src, zoom],
  );

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (isSaving || !src) return;
      const step = e.shiftKey ? PAN_KEY_STEP * 2 : PAN_KEY_STEP;

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          setPan((prev) => clampCurrentPan({x: prev.x - step, y: prev.y}, zoom));
          break;
        case "ArrowRight":
          e.preventDefault();
          setPan((prev) => clampCurrentPan({x: prev.x + step, y: prev.y}, zoom));
          break;
        case "ArrowUp":
          e.preventDefault();
          setPan((prev) => clampCurrentPan({x: prev.x, y: prev.y - step}, zoom));
          break;
        case "ArrowDown":
          e.preventDefault();
          setPan((prev) => clampCurrentPan({x: prev.x, y: prev.y + step}, zoom));
          break;
        case "+":
        case "=":
          e.preventDefault();
          handleZoomChange(zoom + ZOOM_STEP);
          break;
        case "-":
        case "_":
          e.preventDefault();
          handleZoomChange(zoom - ZOOM_STEP);
          break;
      }
    },
    [clampCurrentPan, handleZoomChange, isSaving, src, zoom],
  );

  const handleSave = useCallback(async () => {
    if (!src || isSaving) return;
    setError(null);
    setIsSaving(true);

    try {
      const nw = naturalSize.width;
      const nh = naturalSize.height;
      const fw = frameSize.width || 320;
      const fh = frameSize.height || Math.round(fw / resolvedAspectRatio);
      const effectiveBaseScale = computeCoverScale(nw, nh, fw, fh);
      const area = computeCropArea(nw, nh, effectiveBaseScale, zoom, pan, fw, fh);
      const result = await renderCroppedImage(src, area, {
        fileName,
        maxHeight,
        maxWidth,
      });

      await onCropComplete(result);
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to crop image.");
    } finally {
      setIsSaving(false);
    }
  }, [
    fileName,
    frameSize.height,
    frameSize.width,
    isSaving,
    maxHeight,
    maxWidth,
    naturalSize.height,
    naturalSize.width,
    onCropComplete,
    onOpenChange,
    pan,
    resolvedAspectRatio,
    src,
    zoom,
  ]);

  const imgWidth = naturalSize.width > 0 ? naturalSize.width * baseScale : undefined;
  const imgHeight = naturalSize.height > 0 ? naturalSize.height * baseScale : undefined;
  const canSave = Boolean(src) && naturalSize.width > 0 && !error && !isSaving;

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Backdrop isDismissable={!isSaving}>
        <Modal.Container size={shape === "round" ? "md" : "lg"}>
          <Modal.Dialog className={slots.base({className})} data-slot="image-crop">
            <Modal.CloseTrigger isDisabled={isSaving} />
            <Modal.Header>
              <Modal.Heading>{title}</Modal.Heading>
            </Modal.Header>
            <Modal.Body className={slots.body()}>
              <div className={slots.stage()} data-slot="image-crop-stage">
                {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Interactive crop region supports keyboard pan/zoom */}
                <div
                  ref={viewportRef}
                  aria-label="Image crop area"
                  className={slots.viewport()}
                  data-dragging={isDragging ? "true" : undefined}
                  data-slot="image-crop-viewport"
                  role="region"
                  // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Interactive crop region supports keyboard pan/zoom
                  tabIndex={0}
                  style={{
                    aspectRatio: String(resolvedAspectRatio),
                    maxWidth: shape === "round" ? "280px" : "100%",
                  }}
                  onKeyDown={handleKeyDown}
                  onPointerCancel={handlePointerUp}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onWheel={handleWheel}
                >
                  {src ? (
                    <img
                      alt="Crop preview"
                      className={slots.image()}
                      data-slot="image-crop-image"
                      draggable={false}
                      src={src}
                      style={{
                        height: imgHeight,
                        transform: `translate3d(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px), 0) scale(${zoom})`,
                        width: imgWidth,
                      }}
                      onError={() => setError("Unable to load image.")}
                      onLoad={(e) => {
                        const img = e.currentTarget;

                        setError(null);
                        setNaturalSize({
                          height: img.naturalHeight || img.height,
                          width: img.naturalWidth || img.width,
                        });
                      }}
                    />
                  ) : null}
                  <div
                    aria-hidden="true"
                    className={slots.overlay()}
                    data-slot="image-crop-overlay"
                  >
                    <div className={slots.frame()} data-slot="image-crop-frame" />
                  </div>
                </div>
              </div>

              <div className={slots.controls()} data-slot="image-crop-controls">
                <div className={slots.zoomGroup()} data-slot="image-crop-zoom-group">
                  <Tooltip>
                    <Button
                      isIconOnly
                      aria-label="Zoom out"
                      isDisabled={isSaving || zoom <= minZoom}
                      size="sm"
                      variant="ghost"
                      onPress={() => handleZoomChange(zoom - ZOOM_STEP)}
                    >
                      <ZoomOutIcon />
                    </Button>
                    <Tooltip.Content>Zoom out</Tooltip.Content>
                  </Tooltip>

                  <Slider
                    aria-label="Zoom"
                    className={slots.slider()}
                    data-slot="image-crop-slider"
                    isDisabled={isSaving || !src}
                    maxValue={maxZoom}
                    minValue={minZoom}
                    step={0.05}
                    value={zoom}
                    onChange={(val) =>
                      handleZoomChange(Array.isArray(val) ? (val[0] ?? minZoom) : val)
                    }
                  >
                    <Slider.Track>
                      <Slider.Fill />
                      <Slider.Thumb />
                    </Slider.Track>
                  </Slider>

                  <Tooltip>
                    <Button
                      isIconOnly
                      aria-label="Zoom in"
                      isDisabled={isSaving || zoom >= maxZoom}
                      size="sm"
                      variant="ghost"
                      onPress={() => handleZoomChange(zoom + ZOOM_STEP)}
                    >
                      <ZoomInIcon />
                    </Button>
                    <Tooltip.Content>Zoom in</Tooltip.Content>
                  </Tooltip>
                </div>

                <span
                  aria-live="off"
                  className={slots.zoomValue()}
                  data-slot="image-crop-zoom-value"
                >
                  {Math.round(zoom * 100)}%
                </span>
              </div>

              {error ? (
                <div className={slots.error()} data-slot="image-crop-error" role="alert">
                  {error}
                </div>
              ) : null}
            </Modal.Body>
            <Modal.Footer className={slots.footer()}>
              <Button
                isDisabled={isSaving || (zoom === minZoom && pan.x === 0 && pan.y === 0)}
                size="sm"
                variant="ghost"
                onPress={handleReset}
              >
                <ResetIcon />
                Reset
              </Button>
              <div className={slots.actions()} data-slot="image-crop-actions">
                <Button
                  isDisabled={isSaving}
                  variant="secondary"
                  onPress={() => onOpenChange(false)}
                >
                  {cancelLabel}
                </Button>
                <Button
                  isDisabled={!canSave}
                  isPending={isSaving}
                  variant="primary"
                  onPress={handleSave}
                >
                  {isSaving ? "Saving..." : saveLabel}
                </Button>
              </div>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
};

ImageCrop.displayName = "HeroUI.ImageCrop";
