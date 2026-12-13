import { sharedCopy } from '../../lib/copy/shared';

export const copy = {
  ...sharedCopy,
  empty: 'Drop a photo, background comes out.',
  working: 'running the model on your device',
  download: 'Grab it',
  modelLegend: 'What is in the photo?',
  models: {
    general: {
      label: 'Anything',
      detail: 'Products, pets, objects. Rough edges, loses fine hair.',
    },
    portrait: {
      label: 'Person',
      detail: 'Portraits, keeps hair. Fails on anything else.',
    },
  },
  consentNote:
    'Early feature. Runs a small model on your device, so results trail sites that use big server models.',
};
