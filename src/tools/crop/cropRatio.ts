export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const ratioPresets = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
  { id: 'passport', label: 'Passport 35×45', ratio: 35 / 45 },
];

export function largestBox(ratio: number, imageWidth: number, imageHeight: number): CropRect {
  const width = Math.max(1, Math.round(Math.min(imageWidth, imageHeight * ratio)));
  const height = Math.max(1, Math.round(Math.min(imageHeight, imageWidth / ratio)));
  return {
    x: Math.floor((imageWidth - width) / 2),
    y: Math.floor((imageHeight - height) / 2),
    width,
    height,
  };
}

export function boxFromAnchor(
  anchor: { x: number; y: number },
  pointer: { x: number; y: number },
  ratio: number,
  imageWidth: number,
  imageHeight: number,
): CropRect {
  const left = pointer.x < anchor.x;
  const up = pointer.y < anchor.y;
  const ax = Math.round(anchor.x);
  const ay = Math.round(anchor.y);
  const roomX = left ? ax : imageWidth - ax;
  const roomY = up ? ay : imageHeight - ay;
  const wanted = Math.max(Math.abs(pointer.x - anchor.x), Math.abs(pointer.y - anchor.y) * ratio);
  const fitted = Math.min(wanted, roomX, roomY * ratio);
  const width = Math.min(Math.round(fitted), roomX);
  const height = Math.min(Math.round(fitted / ratio), roomY);
  return { x: left ? ax - width : ax, y: up ? ay - height : ay, width, height };
}
