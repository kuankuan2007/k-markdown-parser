import assert from 'node:assert/strict';
import { test } from 'node:test';
import { KMarkdownNode, KMarkdownParser, buildSyntaxesGroup, defaultNodeMap, defaultSyntaxes } from '../dist/index.mjs';

function parse(source, options = {}) {
  const originalLog = console.log;
  console.log = () => {};
  try {
    return new KMarkdownParser(options).parse(source);
  } finally {
    console.log = originalLog;
  }
}

function visit(node, callback) {
  if (typeof node === 'string') return;
  callback(node);
  for (const child of node.content) visit(child, callback);
}

function findNodes(root, id) {
  const found = [];
  visit(root, (node) => {
    if (node.id === id) found.push(node);
  });
  return found;
}

function findNode(root, id) {
  const found = findNodes(root, id)[0];
  assert.ok(found, `expected a ${id} node`);
  return found;
}

function textOf(node) {
  return node.content.map((child) => typeof child === 'string' ? child : textOf(child)).join('');
}

function directNodeIds(node) {
  return node.content.filter((child) => typeof child !== 'string').map((child) => child.id);
}

test('parser returns a root node and handles empty and plain input', () => {
  const empty = parse('');
  assert.equal(empty.id, 'root');
  assert.equal(empty.createBy, null);
  assert.deepEqual(empty.content, []);

  const tree = parse('plain paragraph');
  assert.deepEqual(directNodeIds(tree), ['paragraph']);
  assert.match(textOf(findNode(tree, 'paragraph')), /^plain paragraph/);
});

test('line endings and escaped-character conversion round-trip', () => {
  const parser = new KMarkdownParser();
  assert.equal(parser.markdown2Inner('a\r\nb\rc'), 'a\nb\nc');
  assert.equal(parser.markdown2Inner(String.raw`\a \b`), 'a b');

  const escaped = parser.markdown2Inner(String.raw`\*`);
  assert.equal(escaped, '¨AS');
  assert.equal(parser.inner2Markdown(escaped), String.raw`\*`);
  assert.equal(parser.inner2Plant(escaped), '*');

  const marker = parser.markdown2Inner('¨');
  assert.equal(marker, '¨SE');
  assert.equal(parser.inner2Markdown(marker), '¨');
  assert.equal(parser.inner2Plant(marker), '¨');
  assert.equal(parser.inner2Markdown('a\nb'), 'a\r\nb');
});

test('blank lines split paragraphs and accept Unicode whitespace-only lines', () => {
  for (const blankLine of ['', '   ', '\t\t', '\u00a0', '\u2003']) {
    const tree = parse(`first\n${blankLine}\nsecond`);
    assert.deepEqual(directNodeIds(tree), ['paragraph', 'paragraph'], JSON.stringify(blankLine));
  }

  const singleLineBreak = parse('first\nsecond');
  assert.deepEqual(directNodeIds(singleLineBreak), ['paragraph']);

  const multipleBlankLines = parse('first\n\n\nsecond');
  assert.deepEqual(directNodeIds(multipleBlankLines), ['paragraph', 'paragraph']);
});

test('ATX and Setext headings expose their levels and optional id', () => {
  const atx = findNode(parse('## Heading{overview}'), 'title');
  assert.equal(atx.args.level, 2);
  assert.equal(atx.args.id, 'overview');
  assert.match(textOf(atx), /Heading/);

  const setextTop = findNode(parse('Top\n==='), 'title');
  assert.equal(setextTop.args.level, 1);
  const setextSub = findNode(parse('Section\n---'), 'title');
  assert.equal(setextSub.args.level, 2);
});

test('thematic breaks and quote blocks are recognized without swallowing following tables', () => {
  const breakTree = parse('before\n\n***\n\nafter');
  assert.equal(findNode(breakTree, 'line-between').content.length, 0);

  const quoteAndTable = parse('> quoted text\n\n| Name |\n| --- |\n| value |');
  assert.deepEqual(directNodeIds(quoteAndTable), ['quote-block', 'table']);
  assert.match(textOf(findNode(quoteAndTable, 'quote-block')), /quoted text/);
});

test('fenced and indented code blocks share a node type and preserve their contents', () => {
  const fenced = parse('```ts\nconst value = `inside`;\n```');
  const codeBlock = findNode(fenced, 'code-block');
  assert.equal(codeBlock.args.language, 'ts');
  assert.equal(codeBlock.createBy, 'code-block-fenced');
  assert.equal(codeBlock.content[0], 'const value = `inside`;\n');

  const indented = parse('    const first = 1;\n\tconst second = 2;\n\n    const third = 3;\noutside');
  const indentedCodeBlock = findNode(indented, 'code-block');
  assert.equal(indentedCodeBlock.createBy, 'code-block-indented');
  assert.equal(indentedCodeBlock.content[0], 'const first = 1;\nconst second = 2;\n\nconst third = 3;\n');
  assert.equal(textOf(findNode(indented, 'paragraph')).trim(), 'outside');

  const inline = parse('use `**literal**` here');
  const codeInline = findNode(inline, 'code-inline');
  assert.equal(codeInline.content[0], '**literal**');
  assert.equal(findNodes(codeInline, 'bold').length, 0);
});

test('inline formatting creates bold, italic, deletion, subscript, and superscript nodes', () => {
  const tree = parse('**bold** *italic* ~~removed~~ ^high^');
  for (const id of ['bold', 'italic', 'delete-line', 'superscript']) {
    assert.ok(findNodes(tree, id).length > 0, `expected ${id}`);
  }
  assert.equal(textOf(findNode(tree, 'bold')), 'bold');
  assert.equal(textOf(findNode(tree, 'italic')), 'italic');
  assert.equal(textOf(findNode(tree, 'delete-line')), 'removed');
  assert.equal(textOf(findNode(tree, 'superscript')), 'high');

  assert.equal(textOf(findNode(parse('~low~'), 'subscript')), 'low');
});

test('hard line breaks require two trailing spaces and following line content', () => {
  const valid = parse('first  \nsecond');
  assert.equal(findNodes(valid, 'hard-line-break').length, 1);

  for (const source of ['first \nsecond', 'first\t\nsecond', 'first  ']) {
    assert.equal(findNodes(parse(source), 'hard-line-break').length, 0, source);
  }
});

test('unordered and ordered lists retain item text and written indexes', () => {
  const unordered = findNode(parse('+ first\n+ second'), 'unordered-list');
  assert.deepEqual(unordered.content.map((item) => textOf(item).trim()), ['first', 'second']);

  const ordered = findNode(parse('2. second\n5. fifth'), 'ordered-list');
  assert.deepEqual(ordered.content.map((item) => item.args.indexInWriting), [2, 5]);
  assert.deepEqual(ordered.content.map((item) => textOf(item).trim()), ['second', 'fifth']);

  for (const invalid of ['-foo', '1.foo', '++++', '1.2.3.4.']) {
    assert.equal(findNodes(parse(invalid), 'unordered-list').length + findNodes(parse(invalid), 'ordered-list').length, 0);
  }
});

test('task lists expose completion state for each item', () => {
  const taskList = findNode(parse('- [x] done\n- [ ] todo'), 'task-list');
  const items = findNodes(taskList, 'task-list-item');
  assert.deepEqual(items.map((item) => item.args.finished), [true, false]);
  assert.match(textOf(items[0]), /done/);
  assert.match(textOf(items[1]), /todo/);
});

test('tables parse header, body, and column alignment', () => {
  const table = findNode(parse('| Left | Center | Right |\n|:---|:---:|---:|\n| a | b | c |'), 'table');
  const rows = table.content.filter((node) => node.id === 'table-row');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].args.isHeader, true);
  assert.equal(rows[1].args.isHeader, false);
  assert.deepEqual(rows[0].content.map((cell) => cell.args.align), ['left', 'center', 'right']);
  assert.deepEqual(rows[1].content.map(textOf), ['a', 'b', 'c']);
});

test('tables preserve empty cells and whitespace around body rows', () => {
  const compact = parse(String.raw`||B|
|---|---|
|a\|b||
||2|
|||
|1|2|`);
  const padded = parse(String.raw`| |B|
|---|---|
|a\|b| |
| |2|
| | |
|1|2|`);
  assert.deepEqual(compact, padded);
  const table = findNode(compact, 'table');
  assert.equal(table.content.length, 5);
  assert.ok(table.content.every((row) => row.content.length === 2));

  const header = '|A|B|\n|---|---|\n';
  const plainRows = parse(`${header}|1|2|\n|3|4|`);
  const whitespaceRows = parse(`${header}|1|2| \n   |3|4|`);
  assert.deepEqual(whitespaceRows, plainRows);
  assert.deepEqual(directNodeIds(whitespaceRows), ['table']);
  assert.deepEqual(directNodeIds(compact), ['table']);
});

test('inline and block LaTeX are distinguished', () => {
  const inline = parse('Value $x + y$');
  assert.equal(textOf(findNode(inline, 'latex-inline')), 'x + y');

  const block = parse('$$ x + y $$');
  assert.equal(textOf(findNode(block, 'latex-block')), 'x + y');
  assert.equal(findNodes(block, 'latex-inline').length, 0);
});

test('links support explicit, raw, automatic, and disabled automatic parsing', () => {
  const explicit = findNode(parse('[Guide](<https://example.com> "Docs")', { autoParseLink: false }), 'link');
  assert.equal(explicit.args.href, 'https://example.com');
  assert.equal(explicit.args.title, 'Docs');
  assert.equal(textOf(explicit), 'Guide');

  const raw = findNode(parse('<https://example.com>', { autoParseLink: false }), 'link');
  assert.equal(raw.args.href, 'https://example.com');

  const automatic = findNode(parse('Visit https://example.com'), 'link');
  assert.equal(automatic.args.href, 'https://example.com');

  const disabled = parse('Visit https://example.com', { autoParseLink: false });
  assert.equal(findNodes(disabled, 'link').length, 0);
});

test('images preserve source, alt text, and optional title', () => {
  const image = findNode(parse('![diagram](<images/flow chart.png> "Flow")'), 'image');
  assert.equal(image.args.src, 'images/flow chart.png');
  assert.equal(image.args.alt, 'diagram');
  assert.equal(image.args.title, 'Flow');
});

test('automatic and raw email addresses expose the normalized address', () => {
  const automatic = findNode(parse('Mail user@example.com', { autoParseLink: false }), 'email');
  assert.equal(automatic.args.email, 'user@example.com');

  const raw = findNode(parse('<mailto:user@example.com>', { autoParseLink: false }), 'email');
  assert.equal(raw.args.email, 'user@example.com');
});

test('emoji tokens expose their short name', () => {
  const emoji = findNode(parse('Hello :wave_2:'), 'emoji');
  assert.equal(emoji.args.name, 'wave_2');
  assert.equal(emoji.content.length, 0);
});

test('nested XML elements expose names, attributes, and child elements', () => {
  const xml = findNode(parse('<note role="tip">hello <em>world</em></note>'), 'xml');
  assert.equal(xml.args.name, 'note');
  assert.equal(xml.args.attributes.role, 'tip');

  const emphasis = findNodes(xml, 'xml')[1];
  assert.ok(emphasis);
  assert.equal(emphasis.args.name, 'em');
  assert.equal(textOf(emphasis), 'world');
});

test('syntax groups expand named and relative next-group references', () => {
  const groups = buildSyntaxesGroup([
    { name: 'first', syntaxes: [], next: ['second', null] },
    { name: 'second', syntaxes: [], next: null },
    { name: 'third', syntaxes: [], next: null },
  ]);
  assert.deepEqual(groups[0].nextGroups.map((group) => group.name), ['second', 'third']);
  assert.deepEqual(groups[1].nextGroups, []);
  assert.throws(
    () => buildSyntaxesGroup([{ name: 'broken', syntaxes: [], next: 'missing' }]),
    /Next group missing not found/
  );
});

test('custom syntax and node-map entries participate in the parser pipeline', () => {
  class HighlightNode extends KMarkdownNode {
    id = 'highlight';
  }
  const highlightSyntax = {
    name: 'highlight',
    matcher(source) {
      return [...source.matchAll(/==(.+?)==/g)].map((match) => ({
        startIndex: match.index,
        length: match[0].length,
        node: { name: 'highlight', content: [match[1]] },
      }));
    },
  };
  const syntaxes = defaultSyntaxes.map((group) =>
    group.name === 'inline' ? { ...group, syntaxes: [...group.syntaxes, highlightSyntax] } : group
  );
  const highlight = findNode(
    parse('Use ==marked== text', { syntaxes, nodeMap: { ...defaultNodeMap, highlight: HighlightNode } }),
    'highlight'
  );
  assert.ok(highlight instanceof HighlightNode);
  assert.equal(textOf(highlight), 'marked');
});
