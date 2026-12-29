import { KMarkdownSyntax } from '../types.js';

const KMarkdownSegmentationSyntax: KMarkdownSyntax = {
  name: 'segmentation',
  matcher(text) {
    const blankLine = /\n[^\S\n]*\n(?:[^\S\n]*\n)*/g;
    const matches: { startIndex: number; length: number }[] = [];
    let startIndex = 0;

    for (const value of text.matchAll(blankLine)) {
      if (value.index > startIndex) {
        matches.push({
          startIndex,
          length: value.index - startIndex,
        });
      }
      startIndex = value.index + value[0].length;
    }

    if (startIndex < text.length) {
      matches.push({
        startIndex,
        length: text.length - startIndex,
      });
    }

    return matches;
  },
};
export default KMarkdownSegmentationSyntax;
