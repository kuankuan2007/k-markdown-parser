import { KMarkdownSyntax } from '../types.js';

const KMarkdownHardLineBreakSyntax: KMarkdownSyntax = {
  name: 'hard-line-break',
  matcher(text) {
    const matcher = /^([ \t]*[^ \t\n][^\n]*?)( {2,})\n([ \t]*)(?=[^ \t\n])/gm;
    return [...text.matchAll(matcher)].map((value) => ({
      startIndex: value.index + value[1].length,
      length: value[2].length + 1 + value[3].length,
      node: {
        name: 'hard-line-break',
        content: [],
      },
    }));
  },
};

export default KMarkdownHardLineBreakSyntax;
