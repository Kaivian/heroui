export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CropResult {
  file: File;
  url: string;
  area: CropArea;
}

export interface RenderCroppedImageOptions {
  fileName?: string;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: "image/webp" | "image/jpeg" | "image/png";
}

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Computes the base scale factor required for an image of natural dimensions
 * (nw x nh) to completely cover a frame of dimensions (fw x fh).
 */
export function computeCoverScale(nw: number, nh: number, fw: number, fh: number): number {
  if (nw <= 0 || nh <= 0 || fw <= 0 || fh <= 0) {
    return 1;
  }

  return Math.max(fw / nw, fh / nh);
}

/**
 * Clamps pan offsets so the zoomed image always covers the entire crop frame.
 */
export function clampPan(
  pan: {x: number; y: number},
  nw: number,
  nh: number,
  baseScale: number,
  zoom: number,
  fw: number,
  fh: number,
): {x: number; y: number} {
  if (nw <= 0 || nh <= 0 || fw <= 0 || fh <= 0 || baseScale <= 0 || zoom <= 0) {
    return {x: 0, y: 0};
  }

  const maxX = Math.max(0, (nw * baseScale * zoom - fw) / 2);
  const maxY = Math.max(0, (nh * baseScale * zoom - fh) / 2);

  return {
    x: Math.min(maxX, Math.max(-maxX, pan.x)) || 0,
    y: Math.min(maxY, Math.max(-maxY, pan.y)) || 0,
  };
}

/**
 * Computes the exact crop rectangle in natural image pixel coordinates
 * matching what is visible inside the viewport frame.
 */
export function computeCropArea(
  nw: number,
  nh: number,
  baseScale: number,
  zoom: number,
  pan: {x: number; y: number},
  fw: number,
  fh: number,
): CropArea {
  if (nw <= 0 || nh <= 0 || fw <= 0 || fh <= 0 || baseScale <= 0 || zoom <= 0) {
    return {x: 0, y: 0, width: Math.max(0, nw), height: Math.max(0, nh)};
  }

  const totalScale = baseScale * zoom;
  const width = Math.min(nw, fw / totalScale);
  const height = Math.min(nh, fh / totalScale);
  const rawX = (nw * totalScale - fw) / (2 * totalScale) - pan.x / totalScale;
  const rawY = (nh * totalScale - fh) / (2 * totalScale) - pan.y / totalScale;

  const x = Math.min(Math.max(0, rawX), Math.max(0, nw - width)) || 0;
  const y = Math.min(Math.max(0, rawY), Math.max(0, nh - height)) || 0;

  return {x, y, width, height};
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }

    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image for cropping."));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), format, quality);
  });
}

function resolveOutputFileName(baseName: string, mimeType: string): string {
  const ext = MIME_EXTENSIONS[mimeType] ?? "png";
  const stripped = baseName.replace(/\.[^.]+$/, "");

  return `${stripped || "cropped-image"}.${ext}`;
}

/**
 * Renders the specified natural-pixel crop area onto an offscreen canvas,
 * optionally constrained by maxWidth/maxHeight while preserving aspect ratio,
 * and encodes it as WebP with PNG fallback.
 */
export async function renderCroppedImage(
  imageSrc: string,
  area: CropArea,
  options: RenderCroppedImageOptions = {},
): Promise<CropResult> {
  const {
    fileName = "cropped-image",
    format = "image/webp",
    maxHeight,
    maxWidth,
    quality = 0.92,
  } = options;

  const img = await loadImage(imageSrc);

  let outWidth = Math.max(1, area.width);
  let outHeight = Math.max(1, area.height);

  if (maxWidth && maxWidth > 0 && outWidth > maxWidth) {
    const ratio = maxWidth / outWidth;

    outWidth = maxWidth;
    outHeight *= ratio;
  }

  if (maxHeight && maxHeight > 0 && outHeight > maxHeight) {
    const ratio = maxHeight / outHeight;

    outHeight = maxHeight;
    outWidth *= ratio;
  }

  const finalWidth = Math.max(1, Math.round(outWidth));
  const finalHeight = Math.max(1, Math.round(outHeight));

  const canvas = document.createElement("canvas");

  canvas.width = finalWidth;
  canvas.height = finalHeight;

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, finalWidth, finalHeight);

  let blob = await canvasToBlob(canvas, format, quality);

  if (!blob && format !== "image/png") {
    blob = await canvasToBlob(canvas, "image/png", quality);
  }

  if (!blob) {
    throw new Error("Failed to encode cropped image.");
  }

  const resolvedMime = blob.type || "image/png";
  const resolvedName = resolveOutputFileName(fileName, resolvedMime);
  const file = new File([blob], resolvedName, {type: resolvedMime});
  const url = URL.createObjectURL(blob);

  return {area, file, url};
}
