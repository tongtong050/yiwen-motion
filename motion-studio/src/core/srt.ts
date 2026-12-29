import type { CaptionCue } from './types';

function parseTimestamp(raw: string): number {
  const cleaned = raw.trim().replace(',', '.');
  const parts = cleaned.split(':');
  if (parts.length !== 3) return 0;
  const h = Number(parts[0]) || 0;
  const m = Number(parts[1]) || 0;
  const s = Number(parts[2]) || 0;
  return Number((h * 3600 + m * 60 + s).toFixed(3));
}

export function parseSrt(content: string): CaptionCue[] {
  const blocks = content
    .replace(/\r\n/g, '\n')
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\n{2,}/);

  const cues: CaptionCue[] = [];
  let idx = 1;

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) continue;

    let timeLineIdx = 0;
    if (/^\d+$/.test(lines[0])) {
      timeLineIdx = 1;
    }
    const timeLine = lines[timeLineIdx];
    if (!timeLine || !timeLine.includes('-->')) continue;

    const [startRaw, endRaw] = timeLine.split('-->');
    const start = parseTimestamp(startRaw);
    const end = parseTimestamp(endRaw.split(/\s+/)[0] ?? endRaw);
    if (!(end > start)) continue;

    const textLines = lines.slice(timeLineIdx + 1);
    const zh = textLines[0] ?? '';
    const en = textLines.length > 1 ? textLines.slice(1).join(' ') : undefined;

    cues.push({
      id: `cap-${idx++}`,
      start,
      end,
      text: zh,
      ...(en ? { en } : {}),
    });
  }

  return cues;
}

export interface HighlightSegment {
  text: string;
  highlight: boolean;
}

/** Splits `text` by `*keyword*` markers for inline accent highlighting. */
export function parseHighlightSegments(text: string): HighlightSegment[] {
  const result: HighlightSegment[] = [];
  const regex = /\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result.push({ text: text.slice(lastIndex, match.index), highlight: false });
    }
    result.push({ text: match[1], highlight: true });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    result.push({ text: text.slice(lastIndex), highlight: false });
  }

  if (result.length === 0) {
    result.push({ text, highlight: false });
  }
  return result;
}
