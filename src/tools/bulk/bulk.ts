import { resize, type ResizeOptions } from '../../lib/image/resize';
import { compress, type CompressOptions } from '../../lib/image/compress';
import { convert, type ConvertOptions } from '../../lib/image/convert';

export type BulkOperation =
  | { type: 'resize'; opts: ResizeOptions }
  | { type: 'compress'; opts: CompressOptions }
  | { type: 'convert'; opts: ConvertOptions };

export type BulkProgress = (percent: number) => void;

export function fitWithin(
  source: { width: number; height: number },
  box: { width: number; height: number },
) {
  const scale = Math.min(box.width / source.width, box.height / source.height);
  return {
    width: Math.max(1, Math.round(source.width * scale)),
    height: Math.max(1, Math.round(source.height * scale)),
  };
}

export async function processOne(
  input: Blob,
  operation: BulkOperation,
  onProgress?: BulkProgress,
): Promise<Blob> {
  switch (operation.type) {
    case 'resize': {
      const bitmap = await createImageBitmap(input);
      const size = fitWithin(bitmap, operation.opts);
      bitmap.close();
      return resize(input, { ...operation.opts, ...size }, onProgress);
    }
    case 'compress':
      return compress(input, operation.opts, onProgress);
    case 'convert':
      return convert(input, operation.opts, onProgress);
  }
}
