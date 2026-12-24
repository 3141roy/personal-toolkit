import { heicTo } from 'heic-to/csp';

const DECODE_TIMEOUT_MS = 120_000;

export interface HeicToJpgOptions {
  quality?: number;
}

export type HeicToJpgProgress = (percent: number) => void;

export async function heicToJpg(
  input: Blob,
  opts: HeicToJpgOptions = {},
  onProgress?: HeicToJpgProgress,
): Promise<Blob> {
  onProgress?.(10);

  let timer: ReturnType<typeof setTimeout> | undefined;
  const stalled = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('HEIC decode timed out')), DECODE_TIMEOUT_MS);
  });

  try {
    const result = await Promise.race([
      heicTo({ blob: input, type: 'image/jpeg', quality: opts.quality ?? 0.92 }),
      stalled,
    ]);
    onProgress?.(100);
    return result;
  } finally {
    clearTimeout(timer);
  }
}
