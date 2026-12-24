import type { ToolManifest } from '../types';

const manifest: ToolManifest = {
  id: 'csv-stats',
  name: 'CSV stats',
  h1: 'CSV column types, nulls and unique counts',
  category: 'dev',
  icon: 'table',
  summary: 'Row and column counts, column type, empties, and uniques.',
  accepts: ['text/csv'],
  produces: ['text/plain'],
  seo: {
    title: 'CSV Stats - Column Types, Nulls & Unique Counts - Bundle',
    description:
      "Paste or drop a CSV to see row and column counts, each column's inferred type, empty-cell count, and unique values. Free, in your browser, nothing uploaded.",
  },
  related: [
    { id: 'json-csv', anchor: 'Convert CSV to JSON' },
    { id: 'json-format', anchor: 'Format and validate JSON' },
  ],
  faq: [
    {
      q: "How does it decide a column's type?",
      a: "If every filled cell in the column parses as a number it's number, if every one is true or false it's boolean, otherwise text. A column with no filled cells is empty.",
    },
    {
      q: 'What counts as empty?',
      a: "A cell that's blank or only whitespace. Those are left out of the unique count.",
    },
  ],
};

export default manifest;
