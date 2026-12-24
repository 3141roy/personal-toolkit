import { describe, it, expect } from 'vitest';
import { decodeText } from './decodeText';

const decode = (bytes: number[]) => decodeText(new Uint8Array(bytes).buffer);

describe('decodeText', () => {
  it('reads UTF-8 and drops the byte order mark', () => {
    expect(decode([0xc3, 0xa9])).toBe('é');
    expect(decode([0xef, 0xbb, 0xbf, 0x61])).toBe('a');
  });

  it('reads UTF-16 files with a byte order mark', () => {
    expect(decode([0xff, 0xfe, 0x61, 0x00])).toBe('a');
    expect(decode([0xfe, 0xff, 0x00, 0x61])).toBe('a');
  });

  it('falls back to windows-1252 for older spreadsheet exports', () => {
    expect(decode([0x63, 0x61, 0x66, 0xe9])).toBe('café');
  });
});
