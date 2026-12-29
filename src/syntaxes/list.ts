import { KMarkdownSyntax } from '../types.js';

const KMarkdownUnorderedListSyntax: KMarkdownSyntax = {
  name: 'unordered-list',
  matcher(text) {
    const matcher =
      /^([^\S\n]*)(-|\+)(?=[^\S\n]|$)[^\n]*(?:\n\1\2(?=[^\S\n]|$)[^\n]*|\n\1[^\S\n]+[^\n]*|\n\1[+-]{2,}[^\n]*)*/gm;
    const repeatedMarkers = /^[^\S\n]*[+-]{2,}/;
    return [...text.matchAll(matcher)]
      .filter((value) => !repeatedMarkers.test(value[0].split('\n', 1)[0]))
      .map((value) => {
        const indent = value[1];
        const usedTags = value[2];
        const content = [
          ...value[0].matchAll(
            new RegExp(
              `^${indent}\\${usedTags}(?=[^\\S\\n]|$)[^\\n]*(?:\\n${indent}[^\\S\\n]+[^\\n]*|\\n${indent}[+-]{2,}[^\\n]*)*`,
              'gm'
            )
          ),
        ].map((itemValue) => {
          return {
            name: 'unordered-list-item',
            content: [itemValue[0].replace(new RegExp(`^${indent}\\${usedTags}[^\\S\\n]*`), '')],
          };
        });
        return {
          startIndex: value.index,
          length: value[0].length,
          node: {
            name: 'unordered-list',
            content,
          },
        };
      });
  },
};
const KMarkdownOrderedListSyntax: KMarkdownSyntax = {
  name: 'ordered-list',
  matcher(text) {
    const matcher =
      /^([^\S\n]*)(\d+)\.(?=[^\S\n]|$)[^\n]*(?:\n\1\d+\.(?=[^\S\n]|$)[^\n]*|\n\1[^\S\n]+[^\n]*)*/gm;
    const repeatedMarkers = /^[^\S\n]*\d+\.(?:\d+\.)+/;
    return [...text.matchAll(matcher)]
      .filter((value) => !repeatedMarkers.test(value[0].split('\n', 1)[0]))
      .map((value) => {
        const indent = value[1];

        const content = [
          ...value[0].matchAll(
            new RegExp(
              `^${indent}(\\d+)\\.(?=[^\\S\\n]|$)[^\\n]*(?:\\n${indent}[^\\S\\n]+[^\\n]*)*`,
              'gm'
            )
          ),
        ].map((itemValue) => {
          return {
            name: 'ordered-list-item',
            content: [
              itemValue[0].replace(new RegExp(`^${indent}${itemValue[1]}\\.[^\\S\\n]*`), ''),
            ],
            option: {
              indexInWriting: Number(itemValue[1]),
            },
          };
        });
        return {
          startIndex: value.index,
          length: value[0].length,
          node: {
            name: 'ordered-list',
            content,
          },
        };
      });
  },
};
export { KMarkdownUnorderedListSyntax, KMarkdownOrderedListSyntax };
