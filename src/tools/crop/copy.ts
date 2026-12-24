import { sharedCopy } from '../../lib/copy/shared';

export const copy = {
  ...sharedCopy,
  working: 'trimming on your machine',
  done: (before: string, after: string) => `${before} → ${after}`,
  ratioLabel: 'Crop ratio',
  button: 'Crop & keep it',
  download: 'Grab it',
};
