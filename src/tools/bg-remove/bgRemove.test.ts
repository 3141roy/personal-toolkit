import { describe, it, expect } from 'vitest';
import {
  computeInputBox,
  toModelInput,
  normalizeMask,
  toAlphaMask,
  compositeAlpha,
  MODELS,
  MAX_INPUT_SIDE,
} from './bgRemove';

const general = MODELS.general;
const portrait = MODELS.portrait;

describe('computeInputBox (letterbox)', () => {
  it('needs no padding for an already-square image at model size', () => {
    expect(computeInputBox(general, 320, 320)).toEqual({
      inputW: 320,
      inputH: 320,
      padX: 0,
      padY: 0,
      targetW: 320,
      targetH: 320,
    });
  });

  it('pads a wide image on the vertical axis', () => {
    const box = computeInputBox(general, 200, 100);
    expect(box.targetW).toBe(320);
    expect(box.targetH).toBe(160);
    expect(box.padX).toBe(0);
    expect(box.padY).toBe(80);
  });

  it('pads a tall image on the horizontal axis', () => {
    const box = computeInputBox(general, 100, 200);
    expect(box.targetW).toBe(160);
    expect(box.targetH).toBe(320);
    expect(box.padY).toBe(0);
    expect(box.padX).toBe(80);
  });

  it('upscales an image smaller than the model input without negative padding', () => {
    const box = computeInputBox(general, 50, 50);
    expect(box.targetW).toBe(320);
    expect(box.targetH).toBe(320);
    expect(box.padX).toBe(0);
    expect(box.padY).toBe(0);
  });
});

describe('computeInputBox (short side)', () => {
  it('scales the short side to 512 and snaps both sides to multiples of 32', () => {
    expect(computeInputBox(portrait, 360, 450)).toEqual({
      inputW: 512,
      inputH: 640,
      padX: 0,
      padY: 0,
      targetW: 512,
      targetH: 640,
    });
  });

  it('caps the long side for very wide images', () => {
    const box = computeInputBox(portrait, 6000, 1000);
    expect(box.inputW).toBe(MAX_INPUT_SIDE);
    expect(box.inputH % 32).toBe(0);
    expect(box.inputH).toBeGreaterThanOrEqual(32);
  });

  it('never snaps a side down to zero', () => {
    const box = computeInputBox(portrait, 10000, 10);
    expect(box.inputH).toBe(32);
  });
});

describe('toModelInput', () => {
  it('normalizes a pixel into NCHW layout with ImageNet stats', () => {
    const rgba = new Uint8ClampedArray(4 * 4);
    rgba[0] = 255;
    rgba[3] = 255;
    const data = toModelInput(rgba, general);
    expect(data[0]).toBeCloseTo((1 - 0.485) / 0.229);
    expect(data[4]).toBeCloseTo((0 - 0.456) / 0.224);
    expect(data[8]).toBeCloseTo((0 - 0.406) / 0.225);
  });

  it('maps pixels to -1..1 for the portrait model', () => {
    const rgba = new Uint8ClampedArray([255, 0, 255, 255]);
    expect(Array.from(toModelInput(rgba, portrait))).toEqual([1, -1, 1]);
  });
});

describe('toAlphaMask', () => {
  it('stretches the general model output', () => {
    const result = Array.from(toAlphaMask(new Float32Array([0.2, 0.6]), general));
    expect(result[0]).toBeCloseTo(0);
    expect(result[1]).toBeCloseTo(1);
  });

  it('keeps the portrait model output as is', () => {
    const raw = new Float32Array([0.2, 0.6]);
    expect(toAlphaMask(raw, portrait)).toBe(raw);
  });
});

describe('normalizeMask', () => {
  it('stretches values to fill 0..1', () => {
    const mask = new Float32Array([0.2, 0.4, 0.6]);
    const result = Array.from(normalizeMask(mask));
    expect(result[0]).toBeCloseTo(0);
    expect(result[1]).toBeCloseTo(0.5);
    expect(result[2]).toBeCloseTo(1);
  });

  it('does not divide by zero on a flat mask', () => {
    const mask = new Float32Array([0.5, 0.5]);
    const result = Array.from(normalizeMask(mask));
    expect(result[0]).toBeCloseTo(0);
    expect(result[1]).toBeCloseTo(0);
  });
});

describe('compositeAlpha', () => {
  it('keeps an opaque pixel fully visible under a mask of 1', () => {
    const rgba = new Uint8ClampedArray([10, 20, 30, 255]);
    expect(Array.from(compositeAlpha(rgba, new Float32Array([1])))).toEqual([10, 20, 30, 255]);
  });

  it('makes a pixel fully transparent under a mask of 0', () => {
    const rgba = new Uint8ClampedArray([10, 20, 30, 255]);
    expect(Array.from(compositeAlpha(rgba, new Float32Array([0])))).toEqual([10, 20, 30, 0]);
  });

  it('multiplies the mask into existing partial transparency instead of overwriting it', () => {
    const rgba = new Uint8ClampedArray([10, 20, 30, 128]);
    expect(Array.from(compositeAlpha(rgba, new Float32Array([0.5])))).toEqual([10, 20, 30, 64]);
  });
});
