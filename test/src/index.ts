setInterval(() => {}, 1000);
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { KMarkdownParser } from '../../src/index.js';
const testCode = fs.readFileSync('./test/test.md', 'utf-8');
console.time('parse');
const a = new KMarkdownParser({ autoParseLink: false });
console.timeEnd('parse');
console.log(a.parse(testCode));

const compact = a.parse(String.raw`||B|C|
|:---|:---:|---:|
|a\|b||c|
||b||
||||
|1|2|3|`).content;
const padded = a.parse(String.raw`| |B|C|
|:---|:---:|---:|
|a\|b| |c|
| |b| |
| | | |
|1|2|3|`).content;
assert.deepEqual(compact, padded);
const [table] = compact;
assert(typeof table !== 'string' && table.id === 'table');
assert.equal(table.content.length, 5);
assert(table.content.every((row) => typeof row !== 'string' && row.content.length === 3));

const header = '|A|B|\n|---|---|\n';
const rows = a.parse(header + '|1|2|\n|3|4|').content;
assert.deepEqual(a.parse(header + '|1|2| \n|3|4|').content, rows);
assert.deepEqual(a.parse(header + '|1|2|\n\t|3|4|').content, rows);
