import { tagStarterSelfReplaceName } from './options.js';
import { FullOption } from './types.js';

export function markdown2Inner(text: string, options: FullOption) {
  text = text.replaceAll('\r\n', '\n');
  text = text.replaceAll('\r', '\n');

  text = text.replaceAll(
    options.replacerTagStart,
    `${options.replacerTagStart}${options.replacerTagMap[tagStarterSelfReplaceName]}`
  );
  text = text.replace(/\\\\/g, `${options.replacerTagStart}${options.replacerTagMap['\\']}`);
  for (const char in options.replacerTagMap) {
    if (char === '\\') continue;
    text = text.replace(
      new RegExp(`\\\\\\${char}`, 'g'),
      `${options.replacerTagStart}${options.replacerTagMap[char]}`
    );
  }
  text = text.replaceAll('\\(.)', '$1');
  return text;
}
export function inner2Markdown(text: string, options: FullOption) {
  text = text.replaceAll('\n', '\r\n');

  for (const char in options.replacerTagMap) {
    text = text.replace(
      new RegExp(`\\${options.replacerTagStart}\\${options.replacerTagMap[char]}`, 'g'),
      `\\${char}`
    );
  }
  text = text.replace(
    new RegExp(
      `\\${options.replacerTagStart}\\${options.replacerTagMap[tagStarterSelfReplaceName]}`,
      'g'
    ),
    options.replacerTagStart
  );
  return text;
}

export function inner2Plant(text: string, options: FullOption) {
  let target = text.replaceAll('\n', '\r\n');

  for (const char in options.replacerTagMap) {
    target = target.replace(
      new RegExp(`\\${options.replacerTagStart}${options.replacerTagMap[char]}`, 'g'),
      char
    );
  }
  target = target.replace(
    new RegExp(
      `\\${options.replacerTagStart}${options.replacerTagMap[tagStarterSelfReplaceName]}`,
      'g'
    ),
    options.replacerTagStart
  );
  return target;
}
export function plantToInner(text: string, options: FullOption): string {
  text = text.replaceAll('\r\n', '\n');
  text = text.replaceAll('\r', '\n');
  for (const char in options.replacerTagMap) {
    text = text.replaceAll(char, `${options.replacerTagStart}${options.replacerTagMap[char]}`);
  }
  text = text.replace(
    options.replacerTagStart,
    `${options.replacerTagStart}${options.replacerTagMap[tagStarterSelfReplaceName]}`
  );
  return text;
}
