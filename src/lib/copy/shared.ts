const withArticle = (item: string) => `${/^[aeiou]/i.test(item) ? 'an' : 'a'} ${item}`;

export const sharedCopy = {
  error: "That image file's being difficult, mind trying another?",
  errorCanvasBlocked:
    "Your browser's blocking canvas access, a fingerprinting-protection setting (Firefox Resist Fingerprinting, Brave Shields, etc). Try allowing it for this site, or a different browser.",
  errorWorkerLoad: "Couldn't load, check your connection and try again.",
  oneFile: 'One file at a time here. Drop just one.',
  skipped: (name: string, takes: string) => `Skipped ${name}. This one takes ${takes}.`,
  drop: {
    one: (item: string) => `Drop ${withArticle(item)}, paste it, or`,
    many: (item: string) => `Drop ${item}s, paste them, or`,
    more: (item: string) => `Add more ${item}s: drop, paste or`,
    change: (item: string) => `Change ${item}: drop, paste or`,
    chooseOne: 'choose one',
    chooseMany: 'choose files',
    choose: 'choose',
  },
  tap: {
    one: (item: string) => `Choose ${withArticle(item)}`,
    many: (item: string) => `Choose ${item}s`,
    more: (item: string) => `Add more ${item}s`,
    change: (item: string) => `Change ${item}`,
  },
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
