import { Word } from '../types/studio';

/**
 * Formats seconds into standard SRT timestamp format: HH:MM:SS,mmm
 */
export function formatSrtTimestamp(sec: number): string {
  if (isNaN(sec) || sec < 0) sec = 0;
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);
  const ms = Math.floor((sec % 1) * 1000);

  return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')},${ms.toString().padStart(3, '0')}`;
}

/**
 * Parses ASS or SRT content string into Word[] array with timestamps
 */
export function parseSubtitleContent(content: string): Word[] {
  if (!content) return [];
  const wordsResult: Word[] = [];
  const lines = content.split(/\r?\n/);
  let currentStart = 0;
  let currentEnd = 0;

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('[') || trimmed.startsWith('Format:') || trimmed.startsWith('Style:')) {
      return; // Skip ASS section headers
    }

    // Match SRT timing line: 00:00:01,200 --> 00:00:03,500
    const srtMatch = trimmed.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{2,3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{2,3})/);
    if (srtMatch) {
      currentStart = parseInt(srtMatch[1])*3600 + parseInt(srtMatch[2])*60 + parseInt(srtMatch[3]) + parseInt(srtMatch[4])/1000;
      currentEnd = parseInt(srtMatch[5])*3600 + parseInt(srtMatch[6])*60 + parseInt(srtMatch[7]) + parseInt(srtMatch[8])/1000;
      return;
    }

    // Match ASS Dialogue line (e.g. Dialogue: 0,0:00:00.00,0:00:03.33,Sub,,0,0,0,,Here is the)
    if (trimmed.toLowerCase().startsWith('dialogue:')) {
      const colonIdx = trimmed.indexOf(':');
      const rest = trimmed.slice(colonIdx + 1).trim();
      const parts = rest.split(',');
      if (parts.length >= 4) {
        const parseAssTime = (tStr: string) => {
          const timeParts = tStr.trim().split(/[:.]/);
          const hrs = parseInt(timeParts[0]) || 0;
          const mins = parseInt(timeParts[1]) || 0;
          const secs = parseInt(timeParts[2]) || 0;
          const ms = parseInt(timeParts[3]) || 0;
          return hrs * 3600 + mins * 60 + secs + (ms < 100 ? ms / 100 : ms / 1000);
        };

        currentStart = parseAssTime(parts[1]);
        currentEnd = parseAssTime(parts[2]);

        const textRaw = (parts.length >= 10 ? parts.slice(9).join(',') : parts[parts.length - 1])
          .replace(/\{[^}]+\}/g, '')
          .replace(/\\N/gi, ' ')
          .replace(/\\n/gi, ' ')
          .trim();

        const rawWords = textRaw
          .split(/\s+/)
          .map(w => w.trim())
          .filter(w => w.length > 0);

        if (rawWords.length > 0 && currentEnd > currentStart) {
          const dur = (currentEnd - currentStart) / rawWords.length;
          rawWords.forEach((w, idx) => {
            wordsResult.push({
              id: `word_ass_${wordsResult.length}_${Date.now()}`,
              word: w,
              start: parseFloat((currentStart + idx * dur).toFixed(2)),
              end: parseFloat((currentStart + (idx + 1) * dur).toFixed(2))
            });
          });
        }
      }
      return;
    }

    // Skip numeric SRT index lines
    if (/^\d+$/.test(trimmed)) {
      return;
    }

    // Text line from SRT block
    if (currentEnd > currentStart && trimmed.length > 0) {
      const lineWords = trimmed.split(/\s+/).filter(w => w.length > 0);
      if (lineWords.length > 0) {
        const dur = (currentEnd - currentStart) / lineWords.length;
        lineWords.forEach((w, idx) => {
          wordsResult.push({
            id: `word_srt_${wordsResult.length}_${Date.now()}`,
            word: w,
            start: parseFloat((currentStart + idx * dur).toFixed(2)),
            end: parseFloat((currentStart + (idx + 1) * dur).toFixed(2))
          });
        });
        currentStart = 0;
        currentEnd = 0;
      }
    }
  });

  return wordsResult;
}

/**
 * Generates an SRT format string from Word[]
 */
export function generateSrtContent(words: Word[]): string {
  let srtContent = '';
  words.forEach((w, index) => {
    srtContent += `${index + 1}\n${formatSrtTimestamp(w.start)} --> ${formatSrtTimestamp(w.end)}\n${w.word}\n\n`;
  });
  return srtContent;
}
