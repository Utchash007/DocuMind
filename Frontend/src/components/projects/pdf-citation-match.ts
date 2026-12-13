type SourceOffset = { node: Text; offset: number; end: number };
export type HighlightRect = { top: number; left: number; width: number; height: number };

const ligatures: Record<string, string> = { "ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl", "ﬅ": "st", "ﬆ": "st" };

function normalizeParts(parts: { text: string; node?: Text }[]) {
  let text = "";
  const offsets: (SourceOffset | undefined)[] = [];
  for (const part of parts) {
    let offset = 0;
    for (const char of part.text) {
      const end = offset + char.length;
      const location = part.node ? { node: part.node, offset, end } : undefined;
      offset = end;
      if (char === "\u00ad") continue;
      const normalized = /\s/u.test(char) ? " " : (ligatures[char] ?? char);
      if (normalized === " " && (!text || text.endsWith(" "))) continue;
      text += normalized;
      for (let i = 0; i < normalized.length; i++) offsets.push(location);
    }
  }
  return { text: text.trimEnd(), offsets };
}

export function matchCitation(layer: HTMLElement, quote: string, page: HTMLElement = layer): HighlightRect[] {
  const parts: { text: string; node?: Text }[] = [];
  const walker = document.createTreeWalker(layer, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node instanceof Text) parts.push({ text: node.data, node });
    else if (node instanceof HTMLBRElement) parts.push({ text: " " });
  }
  const normalized = normalizeParts(parts);
  const target = normalizeParts([{ text: quote }]).text;
  if (!target) return [];
  const start = normalized.text.indexOf(target);
  if (start < 0 || normalized.text.indexOf(target, start + 1) >= 0) return [];
  const matches = new Map<Text, { start: number; end: number }>();
  for (const source of normalized.offsets.slice(start, start + target.length)) {
    if (!source) continue;
    const prior = matches.get(source.node);
    matches.set(source.node, { start: prior?.start ?? source.offset, end: source.end });
  }
  const bounds = page.getBoundingClientRect();
  const result: HighlightRect[] = [];
  for (const [node, segment] of matches) {
    const range = document.createRange();
    range.setStart(node, segment.start);
    range.setEnd(node, segment.end);
    for (const rect of range.getClientRects()) {
      if (rect.width < 1 || rect.height < 1) continue;
      const next = { top: rect.top - bounds.top, left: rect.left - bounds.left, width: rect.width, height: rect.height };
      const last = result.at(-1);
      if (last) {
        const horizontal = Math.abs(last.top - next.top) < Math.min(last.height, next.height) * 0.4;
        const vertical = Math.abs(last.left - next.left) < Math.min(last.width, next.width) * 0.4;
        const horizontalGap = Math.max(next.left - last.left - last.width, last.left - next.left - next.width);
        const verticalGap = Math.max(next.top - last.top - last.height, last.top - next.top - next.height);
        if ((horizontal && horizontalGap > Math.max(last.height, next.height) * 3) ||
            (vertical && verticalGap > Math.max(last.width, next.width) * 3) ||
            (!horizontal && !vertical && horizontalGap > Math.max(last.height, next.height) * 3 &&
              verticalGap > Math.max(last.width, next.width) * 3)) return [];
      }
      result.push(next);
    }
  }
  return result;
}
