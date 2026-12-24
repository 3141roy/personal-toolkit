export const copy = {
  empty: 'Paste JSON here, or drop a file.',
  invalid: (message: string) => `That's not valid JSON: ${message}`,
  valid: 'Valid JSON.',
  formatButton: 'Format',
  minifyButton: 'Minify',
  showMore: (next: number, left: number) => `Show ${next} more of ${left.toLocaleString('en')}`,
  copyButton: 'Copy',
  copied: 'Copied.',
  downloadButton: 'Download .json',
};
