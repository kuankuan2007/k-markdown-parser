import { KMarkdownSyntax } from '../types.js';

const KMarkdownQuoteSyntax: KMarkdownSyntax = {
  name: 'quote',
  matcher(text) {
    const matcher = /^[^\S\n]*>[^\n]*(?:\n[^\S\n]*>[^\n]*)*/gm;
    return [...text.matchAll(matcher)].map((value) => {
      const content = value[0]
        .replaceAll(/^[^\S\n]*>[^\S\n]*/gm, '')
        .replaceAll(/^[^\S\n]*$/gm, '');
      return {
        startIndex: value.index,
        length: value[0].length,
        node: {
          name: 'quote-block',
          content: [content],
        },
      };
    });
  },
};
export default KMarkdownQuoteSyntax;
