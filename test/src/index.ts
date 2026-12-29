import fs from 'node:fs';
import assert from 'node:assert/strict';
import { KMarkdownParser } from '../../src/index.js';

const parser = new KMarkdownParser({ autoParseLink: false });
const hardBreakRoot = parser.parse('first  \nsecond');
function asNode(value: (typeof hardBreakRoot.content)[number]) {
	assert.equal(typeof value, 'object');
	return value as Exclude<typeof value, string>;
}
assert.equal(hardBreakRoot.content.length, 1, 'hard break must not split the block');
const hardBreakParagraph = asNode(hardBreakRoot.content[0]);
assert.equal(hardBreakParagraph.id, 'paragraph');
assert.deepEqual(
	hardBreakParagraph.content.map((node) => (typeof node === 'string' ? node : node.id)),
	['first', 'hard-line-break', 'second\n']
);

const indentedHardBreakRoot = parser.parse('first  \n  second');
const indentedHardBreakParagraph = asNode(indentedHardBreakRoot.content[0]);
assert.deepEqual(
	indentedHardBreakParagraph.content.map((node) => (typeof node === 'string' ? node : node.id)),
	['first', 'hard-line-break', 'second\n'],
	'indentation before next-line content must not hide a valid hard break'
);

const blankLineRoot = parser.parse('first\n\nsecond');
assert.deepEqual(
	blankLineRoot.content.map((node) => asNode(node).id),
	['paragraph', 'paragraph'],
	'two consecutive line feeds must still split paragraphs'
);

for (const blankLine of ['   ', '\t\t']) {
	const whitespaceBlankLineRoot = parser.parse(`first\n${blankLine}\nsecond`);
	assert.deepEqual(
		whitespaceBlankLineRoot.content.map((node) => asNode(node).id),
		['paragraph', 'paragraph'],
		'blank lines containing only spaces or tabs must split paragraphs'
	);
	assert.ok(
		whitespaceBlankLineRoot.content.every((node) => {
			const paragraph = asNode(node);
			return paragraph.content.every(
				(child) => typeof child === 'string' || child.id !== 'hard-line-break'
			);
		}),
		'whitespace-only blank lines must not create hard-line-break nodes'
	);
}

const singleSpaceRoot = parser.parse('first \nsecond');
const singleSpaceParagraph = asNode(singleSpaceRoot.content[0]);
assert.equal(singleSpaceParagraph.id, 'paragraph');
assert.ok(
	singleSpaceParagraph.content.every(
		(node) => typeof node === 'string' || node.id !== 'hard-line-break'
	),
	'a single trailing space must not create a hard break'
);

const tabRoot = parser.parse('first\t\nsecond');
const tabParagraph = asNode(tabRoot.content[0]);
assert.ok(
	tabParagraph.content.every(
		(node) => typeof node === 'string' || node.id !== 'hard-line-break'
	),
	'a tab before a line ending must not create a hard break in this dialect'
);

const trailingSpacesRoot = parser.parse('first  ');
const trailingSpacesParagraph = asNode(trailingSpacesRoot.content[0]);
assert.ok(
	trailingSpacesParagraph.content.every(
		(node) => typeof node === 'string' || node.id !== 'hard-line-break'
	),
	'trailing spaces at the end of a block must not create a hard break'
);

const codeWithInlineFence = parser.parse('```\nfirst ``` inside\nlast\n```   \nafter');
const fencedCode = asNode(codeWithInlineFence.content[0]);
assert.equal(fencedCode.id, 'code-block');
assert.equal(fencedCode.content[0], 'first ``` inside\nlast\n');
assert.equal(asNode(codeWithInlineFence.content[1]).id, 'paragraph');

const codeWithNonClosingFenceLine = parser.parse('```\nfirst\n``` trailing text\nlast\n```');
const nonClosingFenceCode = asNode(codeWithNonClosingFenceLine.content[0]);
assert.equal(nonClosingFenceCode.id, 'code-block');
assert.equal(nonClosingFenceCode.content[0], 'first\n``` trailing text\nlast\n');

function nodeIds(value: (typeof hardBreakRoot.content)[number]): string[] {
	if (typeof value === 'string') return [];
	return [value.id, ...value.content.flatMap((child) => nodeIds(child))];
}

for (const source of ['-foo', '1.foo', '++++', '----', '1.2.3.4.']) {
	const ids = parser.parse(source).content.flatMap((node) => nodeIds(node));
	assert.ok(
		!ids.includes('unordered-list') && !ids.includes('ordered-list'),
		`${JSON.stringify(source)} must not be interpreted as a list`
	);
}

for (const source of ['+ + + + 你好', '- - - - 你好', '1. 2. 3. 4. 你好']) {
	const ids = parser.parse(source).content.flatMap((node) => nodeIds(node));
	assert.ok(
		ids.filter((id) => id === 'unordered-list' || id === 'ordered-list').length >= 2,
		`${JSON.stringify(source)} should remain a nested list`
	);
}

for (const source of ['- word', '+ word', '1. word', '2. word', '-', '+', '1.', '2.']) {
	const ids = parser.parse(source).content.flatMap((node) => nodeIds(node));
	assert.ok(
		ids.includes(source.match(/^\d/) ? 'ordered-list' : 'unordered-list'),
		`${JSON.stringify(source)} should remain a valid list item`
	);
}

const invalidMarkerContinuation = parser.parse('+ 123\n++456\n+ 789');
assert.equal(invalidMarkerContinuation.content.length, 1);
const continuedList = asNode(invalidMarkerContinuation.content[0]);
assert.equal(continuedList.id, 'unordered-list');
assert.deepEqual(
	continuedList.content.map((item) => asNode(item).content[0]),
	['123\n++456', '789'],
	'a repeated marker line must continue the current item before the next valid item'
);

const testCode = fs.readFileSync('./test/test.md', 'utf-8');
console.time('parse');
console.timeEnd('parse');
console.log(parser.parse(testCode));
