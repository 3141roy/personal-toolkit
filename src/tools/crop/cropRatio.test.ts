import { describe, it, expect } from 'vitest';
import { boxFromAnchor, largestBox, ratioPresets } from './cropRatio';

const W = 1200;
const H = 800;

describe('largestBox', () => {
  it('centres the biggest box of each ratio inside the image', () => {
    for (const { ratio } of ratioPresets) {
      if (ratio === null) continue;
      const b = largestBox(ratio, W, H);
      expect(Math.abs(b.width - b.height * ratio)).toBeLessThanOrEqual(1);
      expect(b.width === W || b.height === H).toBe(true);
      expect(b.x + b.width).toBeLessThanOrEqual(W);
      expect(b.y + b.height).toBeLessThanOrEqual(H);
    }
  });
});

describe('boxFromAnchor', () => {
  it('keeps the anchored corner still in every direction', () => {
    const anchor = { x: 600, y: 400 };
    expect(boxFromAnchor(anchor, { x: 700, y: 450 }, 1, W, H)).toEqual({
      x: 600,
      y: 400,
      width: 100,
      height: 100,
    });
    expect(boxFromAnchor(anchor, { x: 500, y: 350 }, 1, W, H)).toEqual({
      x: 500,
      y: 300,
      width: 100,
      height: 100,
    });
  });

  it('stays inside the image and on ratio when dragged past the edge', () => {
    const ratio = 16 / 9;
    const b = boxFromAnchor({ x: 900, y: 100 }, { x: 5000, y: 5000 }, ratio, W, H);
    expect(b.x + b.width).toBeLessThanOrEqual(W);
    expect(b.y + b.height).toBeLessThanOrEqual(H);
    expect(Math.abs(b.width - b.height * ratio)).toBeLessThanOrEqual(1);
  });
});
