const clampChannel = (value: number): number => Math.max(0, Math.min(255, Math.round(value)));

const formatGradientFromRgb = (r: number, g: number, b: number, midStopPercent: number): string => {
  const darkR = clampChannel(r * 0.62);
  const darkG = clampChannel(g * 0.62);
  const darkB = clampChannel(b * 0.62);

  const midR = clampChannel(r * 0.92);
  const midG = clampChannel(g * 0.92);
  const midB = clampChannel(b * 0.92);

  const lightR = clampChannel(r + (255 - r) * 0.34);
  const lightG = clampChannel(g + (255 - g) * 0.34);
  const lightB = clampChannel(b + (255 - b) * 0.34);

  return `linear-gradient(95deg, rgb(${darkR}, ${darkG}, ${darkB}) 0%, rgb(${midR}, ${midG}, ${midB}) ${midStopPercent}%, rgb(${lightR}, ${lightG}, ${lightB}) 100%)`;
};

const hashSeed = (seed: string): number => {
  let hash = 2166136261;

  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
};

/**
 * Computes a 95deg three-stop gradient from raw RGBA pixel data.
 * Stops: left-dark (0.62) at 0% -> mid (0.92) at 48% -> right-light (+(255-v)*0.34) at 100%.
 */
export function gradientFromAvatarPixels(pixels: Uint8ClampedArray): string {
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const alpha = pixels[i + 3] ?? 0;

    if (alpha < 128) {
      continue;
    }

    rSum += pixels[i] ?? 0;
    gSum += pixels[i + 1] ?? 0;
    bSum += pixels[i + 2] ?? 0;
    count += 1;
  }

  if (count === 0) {
    return generateDeterministicGradient("banner-default");
  }

  return formatGradientFromRgb(rSum / count, gSum / count, bSum / count, 48);
}

/**
 * Generates a deterministic 95deg three-stop gradient from a string seed.
 * Stops: left-dark (0.62) at 0% -> mid (0.92) at 50% -> right-light (+(255-v)*0.34) at 100%.
 */
export function generateDeterministicGradient(seed: string): string {
  const hash = hashSeed(seed || "banner");
  const r = 64 + (hash & 0x7f);
  const g = 64 + ((hash >>> 8) & 0x7f);
  const b = 64 + ((hash >>> 16) & 0x7f);

  return formatGradientFromRgb(r, g, b, 50);
}

/**
 * Extracts a dominant-color gradient from an image URL using an offscreen canvas.
 * Rejects on CORS/tainted canvas or image decode errors so callers can render an ambient fallback.
 */
export function extractDominantGradient(imageSrc?: string | null, seed?: string): Promise<string> {
  if (!imageSrc) {
    return Promise.resolve(generateDeterministicGradient(seed ?? "banner"));
  }

  return new Promise((resolve, reject) => {
    const img = new Image();

    if (!imageSrc.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const size = 16;

        canvas.width = size;
        canvas.height = size;

        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Canvas 2D context unavailable"));

          return;
        }

        ctx.drawImage(img, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);

        resolve(gradientFromAvatarPixels(imageData.data));
      } catch (error) {
        reject(error instanceof Error ? error : new Error("Failed to sample image pixels"));
      }
    };

    img.onerror = () => {
      reject(new Error("Failed to load image for dominant color extraction"));
    };

    img.src = imageSrc;
  });
}
