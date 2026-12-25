/**
 * Turning a live camera or screen into something Clef can read.
 * Shared by the capture studio and the camera adapter, so the test photos are
 * made exactly the way the real ones are.
 */

/** Clef reads base64 data URIs. A remote link returns 400. */
export interface Frame {
  readonly dataUrl: string;
  readonly width: number;
  readonly height: number;
  readonly sharpness: number;
  readonly takenAt: number;
}

export interface FrameOptions {
  /** 768 for the camera. Screens need more, so text stays readable. */
  readonly longEdge: number;
  readonly quality: number;
}

export const cameraFrameOptions: FrameOptions = { longEdge: 768, quality: 0.8 };
/** A shared window is sent large, because small text is the whole point. */
export const screenFrameOptions: FrameOptions = { longEdge: 1280, quality: 0.85 };

function fit(width: number, height: number, longEdge: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= longEdge) return { width, height };
  const scale = longEdge / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * How much fine detail a frame holds, by the variance of a Laplacian. A blurred
 * photo scores low, so the sharpest of several frames can be picked.
 */
export function sharpnessOf(data: ImageData): number {
  const { width, height, data: pixels } = data;
  const grey = new Float32Array(width * height);
  for (let i = 0; i < width * height; i += 1) {
    const r = pixels[i * 4] ?? 0;
    const g = pixels[i * 4 + 1] ?? 0;
    const b = pixels[i * 4 + 2] ?? 0;
    grey[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }
  let sum = 0;
  let sumSquares = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      const value =
        4 * (grey[i] ?? 0) -
        (grey[i - 1] ?? 0) -
        (grey[i + 1] ?? 0) -
        (grey[i - width] ?? 0) -
        (grey[i + width] ?? 0);
      sum += value;
      sumSquares += value * value;
      count += 1;
    }
  }
  if (count === 0) return 0;
  const mean = sum / count;
  return sumSquares / count - mean * mean;
}

export function captureFrame(video: HTMLVideoElement, options: FrameOptions): Frame | undefined {
  const sourceWidth = video.videoWidth;
  const sourceHeight = video.videoHeight;
  if (sourceWidth === 0 || sourceHeight === 0) return undefined;

  const size = fit(sourceWidth, sourceHeight, options.longEdge);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return undefined;
  context.drawImage(video, 0, 0, size.width, size.height);

  // Measure sharpness on a small copy: the full frame is far too slow for this.
  const small = document.createElement("canvas");
  small.width = Math.min(160, size.width);
  small.height = Math.max(1, Math.round((small.width / size.width) * size.height));
  const smallContext = small.getContext("2d", { willReadFrequently: true });
  let sharpness = 0;
  if (smallContext) {
    smallContext.drawImage(canvas, 0, 0, small.width, small.height);
    sharpness = sharpnessOf(smallContext.getImageData(0, 0, small.width, small.height));
  }

  return {
    dataUrl: canvas.toDataURL("image/jpeg", options.quality),
    width: size.width,
    height: size.height,
    sharpness,
    takenAt: Date.now(),
  };
}

/** Take several frames quickly and keep the sharpest, so a shaky hand is forgiven. */
export async function captureSharpest(
  video: HTMLVideoElement,
  options: FrameOptions,
  count = 5,
  spreadMs = 400,
): Promise<Frame | undefined> {
  const frames: Frame[] = [];
  const gap = count > 1 ? spreadMs / (count - 1) : 0;
  for (let i = 0; i < count; i += 1) {
    const frame = captureFrame(video, options);
    if (frame) frames.push(frame);
    if (i < count - 1) await new Promise((resolve) => setTimeout(resolve, gap));
  }
  return frames.sort((a, b) => b.sharpness - a.sharpness)[0];
}
