import { nodeCanParseSubContent } from '@/symbols.js';
import { FullOption, KMarkdownNode } from '../types.js';

export class KMarkdownRootNode extends KMarkdownNode<{ createOption: FullOption }> {
  id = 'root';
  _paragraph = 'paragraph';
}
export class KMarkdownTitleNode extends KMarkdownNode<{
  id?: string;
  level: number;
}> {
  id = 'title';
}
export class KMarkdownCodeBlockNode extends KMarkdownNode<{
  language?: string;
}> {
  [nodeCanParseSubContent] = false;
  id = 'code-block';
}
export class KMarkdownCodeInlineNode extends KMarkdownNode<Record<string, never>> {
  [nodeCanParseSubContent] = false;
  id = 'code-inline';
}
export class KMarkdownLatexBlockNode extends KMarkdownNode<Record<string, never>> {
  [nodeCanParseSubContent] = false;
  id = 'latex-block';
}
export class KMarkdownLatexInlineNode extends KMarkdownNode<Record<string, never>> {
  [nodeCanParseSubContent] = false;
  id = 'latex-inline';
}
export class KMarkdownQuoteBlockNode extends KMarkdownNode<Record<string, never>> {
  id = 'quote-block';
}
export class KMarkdownBoldNode extends KMarkdownNode<Record<string, never>> {
  id = 'bold';
}
export class KMarkdownParagraphNode extends KMarkdownNode<Record<string, never>> {
  id = 'paragraph';
}
export class KMarkdownUnorderedListNode extends KMarkdownNode<Record<string, never>> {
  id = 'unordered-list';
}
export class KMarkdownUnorderedListItemNode extends KMarkdownNode<Record<string, never>> {
  id = 'unordered-list-item';
}
export class KMarkdownOrderedListNode extends KMarkdownNode<Record<string, never>> {
  id = 'ordered-list';
}
export class KMarkdownOrderedListItemNode extends KMarkdownNode<{
  indexInWriting: number;
}> {
  id = 'ordered-list-item';
}
export class KMarkdownXMLNode extends KMarkdownNode<{
  name: string;
  attributes: Record<string, string>;
}> {
  id = 'xml';
}
export class KMarkdownImageNode extends KMarkdownNode<{
  src: string;
  alt: string;
  title?: string;
}> {
  id = 'image';
}
export class KMarkdownLinkNode extends KMarkdownNode<{
  href: string;
  alt: string;
}> {
  id = 'link';
}
export class KMarkdownItalicNode extends KMarkdownNode<Record<string, never>> {
  id = 'italic';
}
export class KMarkdownSuperscriptNode extends KMarkdownNode<Record<string, never>> {
  id = 'superscript';
}
export class KMarkdownSubscriptNode extends KMarkdownNode<Record<string, never>> {
  id = 'subscript';
}
export class KMarkdownDeleteLineNode extends KMarkdownNode<Record<string, never>> {
  id = 'delete-line';
}
export class KMarkdownLineBetweenNode extends KMarkdownNode<Record<string, never>> {
  id = 'line-between';
  [nodeCanParseSubContent] = false;
}
export class KMarkdownHardLineBreakNode extends KMarkdownNode<Record<string, never>> {
  id = 'hard-line-break';
  [nodeCanParseSubContent] = false;
}
export class KMarkdownEmojiNode extends KMarkdownNode<{
  name: string;
}> {
  id = 'emoji';
  [nodeCanParseSubContent] = false;
}
export class KMarkdownTaskListNode extends KMarkdownNode<Record<string, never>> {
  id = 'task-list';
}
export class KMarkdownTaskListItemNode extends KMarkdownNode<{
  finished: boolean;
}> {
  id = 'task-list-item';
}
export class KMarkdownTableNode extends KMarkdownNode<Record<string, never>> {
  id = 'table';
}
export class KMarkdownTableRowNode extends KMarkdownNode<{
  isHeader: boolean;
}> {
  id = 'table-row';
}
export class KMarkdownTableCellNode extends KMarkdownNode<{
  align?: 'left' | 'center' | 'right';
}> {
  id = 'table-cell';
}
export class KMarkdownEmailNode extends KMarkdownNode<{
  email: string;
}> {
  [nodeCanParseSubContent] = false;
  id = 'email';
}
