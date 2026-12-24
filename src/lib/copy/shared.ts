export const sharedCopy = {
  error: "That image file's being difficult, mind trying another?",
  errorCanvasBlocked:
    "Your browser's blocking canvas access, a fingerprinting-protection setting (Firefox Resist Fingerprinting, Brave Shields, etc). Try allowing it for this site, or a different browser.",
  errorWorkerLoad: "Couldn't load, check your connection and try again.",
  oneFile: 'One file at a time here. Drop just one.',
  input: 'Input',
  openFile: 'Open a file',
  wrongTextFile: (types: string) => `Can't read that one here. Try ${types}.`,
  textFileTooBig: 'That file is over 5 MB, too big to open here.',
  textFileUnreadable: "Couldn't read that file, mind trying again?",
  preview: 'Preview',
  verify:
    'Check the result before you rely on it. This is a hobby project, bugs happen, no warranty.',
  verifyTerms: 'Terms',
  verifyReport: 'Something off? Tell me.',
};
