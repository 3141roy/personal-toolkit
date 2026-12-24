import type { ToolManifest } from '../types';

const manifest: ToolManifest = {
  id: 'crop',
  name: 'Crop Image',
  h1: 'Crop an image online',
  category: 'image',
  icon: 'crop',
  summary: 'Trim an image freely, or to a set ratio.',
  accepts: ['image/png', 'image/jpeg', 'image/webp'],
  produces: ['image/png', 'image/jpeg', 'image/webp'],
  seo: {
    title: 'Crop Image Online - Free, No Upload - Bundle',
    description:
      'Trim an image down to any region, freeform or by preset ratio, and download the crop. Free, runs in your browser, nothing uploaded or logged.',
  },
  related: [
    { id: 'resize', anchor: 'Resize the cropped image' },
    { id: 'round-crop', anchor: 'Crop a photo into a circle' },
    { id: 'rotate', anchor: 'Rotate or flip an image' },
  ],
  faq: [
    {
      q: 'Are there preset ratios like 1:1 or 16:9?',
      a: 'Yes: 1:1, 4:5, 3:4, 4:3, 16:9, 9:16 and passport (35 by 45 mm). Pick one and the crop box keeps that shape as you drag. Pick Free to drag any shape.',
    },
    {
      q: 'Can I crop the same image twice?',
      a: 'Sure, download the first crop, then drop that file back in for a second pass.',
    },
  ],
};

export default manifest;
