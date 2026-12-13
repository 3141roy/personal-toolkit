export type ModelId = 'general' | 'portrait';

export interface ModelSpec {
  url: string;
  sizeMb: number;
  fit: 'letterbox' | 'shortSide';
  size: number;
  mean: [number, number, number];
  std: [number, number, number];
  stretchMask: boolean;
}

export const MODELS: Record<ModelId, ModelSpec> = {
  general: {
    url: '/models/u2netp.onnx',
    sizeMb: 4.4,
    fit: 'letterbox',
    size: 320,
    mean: [0.485, 0.456, 0.406],
    std: [0.229, 0.224, 0.225],
    stretchMask: true,
  },
  portrait: {
    url: '/models/modnet_fp16.onnx',
    sizeMb: 13,
    fit: 'shortSide',
    size: 512,
    mean: [0.5, 0.5, 0.5],
    std: [0.5, 0.5, 0.5],
    stretchMask: false,
  },
};

export const MAX_INPUT_SIDE = 1024;
const STRIDE = 32;

export interface InputBox {
  inputW: number;
  inputH: number;
  padX: number;
  padY: number;
  targetW: number;
  targetH: number;
}

function snap(value: number): number {
  return Math.max(STRIDE, Math.round(value / STRIDE) * STRIDE);
}

export function computeInputBox(spec: ModelSpec, srcWidth: number, srcHeight: number): InputBox {
  if (spec.fit === 'letterbox') {
    const scale = Math.min(spec.size / srcWidth, spec.size / srcHeight);
    const targetW = Math.round(srcWidth * scale);
    const targetH = Math.round(srcHeight * scale);
    const padX = Math.floor((spec.size - targetW) / 2);
    const padY = Math.floor((spec.size - targetH) / 2);
    return { inputW: spec.size, inputH: spec.size, padX, padY, targetW, targetH };
  }
  const scale = Math.min(
    spec.size / Math.min(srcWidth, srcHeight),
    MAX_INPUT_SIDE / Math.max(srcWidth, srcHeight),
  );
  const targetW = snap(srcWidth * scale);
  const targetH = snap(srcHeight * scale);
  return { inputW: targetW, inputH: targetH, padX: 0, padY: 0, targetW, targetH };
}

export function toModelInput(rgba: Uint8ClampedArray, spec: ModelSpec): Float32Array {
  const pixelCount = rgba.length / 4;
  const { mean, std } = spec;
  const data = new Float32Array(pixelCount * 3);
  for (let i = 0; i < pixelCount; i++) {
    const r = rgba[i * 4] / 255;
    const g = rgba[i * 4 + 1] / 255;
    const b = rgba[i * 4 + 2] / 255;
    data[i] = (r - mean[0]) / std[0];
    data[pixelCount + i] = (g - mean[1]) / std[1];
    data[pixelCount * 2 + i] = (b - mean[2]) / std[2];
  }
  return data;
}

export function normalizeMask(mask: Float32Array): Float32Array {
  let min = Infinity;
  let max = -Infinity;
  for (const v of mask) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const range = max - min || 1;
  const out = new Float32Array(mask.length);
  for (let i = 0; i < mask.length; i++) out[i] = (mask[i] - min) / range;
  return out;
}

export function toAlphaMask(raw: Float32Array, spec: ModelSpec): Float32Array {
  return spec.stretchMask ? normalizeMask(raw) : raw;
}

export function compositeAlpha(rgba: Uint8ClampedArray, mask: Float32Array): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba.length);
  for (let i = 0; i < mask.length; i++) {
    const base = i * 4;
    out[base] = rgba[base];
    out[base + 1] = rgba[base + 1];
    out[base + 2] = rgba[base + 2];
    out[base + 3] = Math.round(rgba[base + 3] * mask[i]);
  }
  return out;
}
