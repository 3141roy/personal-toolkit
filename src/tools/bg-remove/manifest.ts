import type { ToolManifest } from '../types';

const manifest: ToolManifest = {
  id: 'bg-remove',
  name: 'Remove Background',
  h1: 'Remove image background online',
  category: 'image',
  icon: 'eraser',
  summary: "Cut a photo's background out, on your device.",
  accepts: ['image/png', 'image/jpeg', 'image/webp'],
  produces: ['image/png'],
  seo: {
    title: 'Remove Image Background Online - Free, In Your Browser - Bundle',
    description:
      'Cut the background out of a photo, no account needed. Runs a small model on your device after a one-time download, nothing uploaded.',
  },
  related: [
    { id: 'resize', anchor: 'Resize the cut-out photo' },
    { id: 'round-crop', anchor: 'Crop the photo into a circle' },
    { id: 'compress', anchor: 'Compress the image' },
  ],
  faq: [
    {
      q: 'Does this upload my photo anywhere?',
      a: 'No. The model downloads once and everything after runs in your browser.',
    },
    {
      q: 'Why does it need to download something first?',
      a: 'The model runs on your device. Anything is about 4MB, Person about 13MB. Your browser caches each after its first run.',
    },
    {
      q: 'Which option should I pick?',
      a: 'Person for portraits, it keeps hair. Anything for products, pets and objects.',
    },
  ],
};

export default manifest;
