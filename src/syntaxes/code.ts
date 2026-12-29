import { KMarkdownSyntax } from '../types.js';

const KMarkdownFencedCodeBlockSyntax: KMarkdownSyntax = {
  name: 'code-block-fenced',
  matcher(text) {
    const matcher = /^```[^\S\n]*([^\n]*)?\n([\s\S]*?)^[^\S\n]*```[^\S\n]*(?=\n|$)/gm;
    return [...text.matchAll(matcher)].map((value) => {
      return {
        startIndex: value.index,
        length: value[0].length,
        node: {
          name: 'code-block',
          content: [value[2]],
          option: {
            language: value[1],
          },
        },
      };
    });
  },
};
const KMarkdownIndentedCodeBlockSyntax: KMarkdownSyntax = {
  name: 'code-block-indented',
  matcher(text) {
    const matcher =
      /^(?: {4}|\t)(?=[^\n]*\S)[^\n]*(?:\n(?:(?: {4}|\t)(?=[^\n]*\S)[^\n]*|[ \t]*(?=\n(?: {4}|\t)(?=[^\n]*\S))))*\n?/gm;
    return [...text.matchAll(matcher)].map((value) => ({
      startIndex: value.index,
      length: value[0].length,
      node: {
        name: 'code-block',
        content: [value[0].replace(/^(?: {4}|\t)/gm, '').replace(/^[ \t]+$/gm, '')],
      },
    }));
  },
};
const KMarkdownCodeInlineSyntax: KMarkdownSyntax = {
  name: 'code-inline',
  matcher(text) {
    const matcher = /`([^`]+)`/gm;
    return [...text.matchAll(matcher)].map((value) => {
      return {
        startIndex: value.index,
        length: value[0].length,
        node: {
          name: 'code-inline',
          content: [value[1]],
        },
      };
    });
  },
};
export {
  KMarkdownFencedCodeBlockSyntax,
  KMarkdownIndentedCodeBlockSyntax,
  KMarkdownCodeInlineSyntax,
};
