import { Word } from '../types/studio';

export interface SuggestedHookClip {
  id: string;
  title: string;
  start: number;
  end: number;
  duration: number;
  score: number;
  reason: string;
}

// Format seconds into clean MM:SS or HH:MM:SS
export function formatHookTime(sec: number): string {
  if (isNaN(sec) || sec < 0) return '0:00';
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Hook word signals that indicate strong viral video openings or high-retention insights
const HIGH_ENGAGEMENT_WORDS = new Set([
  'how', 'why', 'what', 'secret', 'never', 'always', 'stop', 'best', 'worst', 
  'money', 'million', 'billion', 'crazy', 'truth', 'mistake', 'trick', 'hack', 
  'free', 'amazing', 'unbelievable', 'watch', 'listen', 'remember', 'key', 'result',
  'warning', 'danger', 'nobody', 'hidden', 'shocking', 'myth', 'framework', 'formula',
  'strategy', 'gamechanger', 'shortcut', 'percent', 'dollar', 'rule', 'proof', 'step'
]);

/**
 * Generates distributed candidate chapters & viral hooks across video duration
 * when transcript words have not been loaded or generated yet.
 */
function generateTimeDistributedHooks(totalDuration: number): SuggestedHookClip[] {
  const dur = Math.max(15, totalDuration || 60);

  // Short clips (< 60s)
  if (dur <= 60) {
    return [
      {
        id: 'hook_0',
        title: `🔥 Opening Viral Hook (${formatHookTime(0)} - ${formatHookTime(Math.min(15, dur))})`,
        start: 0,
        end: Math.min(15, dur),
        duration: Math.min(15, dur),
        score: 96,
        reason: 'Immediate 15-second hook window with highest viewer retention.'
      },
      {
        id: 'hook_1',
        title: `🎬 Core Highlight (${formatHookTime(Math.min(15, dur))} - ${formatHookTime(dur)})`,
        start: Math.min(15, dur),
        end: dur,
        duration: parseFloat((dur - Math.min(15, dur)).toFixed(1)),
        score: 89,
        reason: 'Main body and concluding payoff of the video.'
      }
    ];
  }

  // Medium clips (1 - 5 mins)
  if (dur <= 300) {
    const clipDefs = [
      { pct: 0, dur: 20, score: 96, label: 'Opening Hook & Problem Setup', reason: 'Critical 0-20s hook window for Shorts/Reels.' },
      { pct: 0.25, dur: 30, score: 91, label: 'First Breakthrough Insight', reason: 'High-pace explanation of the core concept.' },
      { pct: 0.55, dur: 35, score: 94, label: 'Mid-Video Climax & Demo', reason: 'Highest energy demonstration segment.' },
      { pct: 0.85, dur: 25, score: 88, label: 'Final Summary & Outro Payoff', reason: 'Direct actionable takeaway and call-to-action.' }
    ];

    return clipDefs.map((def, idx) => {
      const start = parseFloat(Math.min(dur - 10, dur * def.pct).toFixed(1));
      const end = parseFloat(Math.min(dur, start + def.dur).toFixed(1));
      return {
        id: `hook_dist_${idx}`,
        title: `🔥 ${def.label} (${formatHookTime(start)} - ${formatHookTime(end)})`,
        start,
        end,
        duration: parseFloat((end - start).toFixed(1)),
        score: def.score,
        reason: def.reason
      };
    });
  }

  // Long-form videos (5 mins to 40+ mins)
  // Generates 7–9 distinct, evenly distributed viral hooks across the entire runtime
  const longFormMarkers = [
    { pct: 0.00, dur: 30, score: 97, label: '⚡ Opening Hook & Premise', reason: 'Prime 30-second introduction; captures initial audience.' },
    { pct: 0.08, dur: 35, score: 91, label: '🔥 Early Turning Point', reason: 'Setup transition into the first major argument or story.' },
    { pct: 0.22, dur: 40, score: 93, label: '💡 Core Case Study / Proof', reason: 'High-credibility demonstration segment for Shorts.' },
    { pct: 0.38, dur: 45, score: 94, label: '🤯 Deep-Dive Revelation', reason: 'Unexpected insight or breakdown of a counter-intuitive truth.' },
    { pct: 0.52, dur: 35, score: 96, label: '🚀 Mid-Point Golden Nugget', reason: 'High-energy climax often containing the central thesis.' },
    { pct: 0.68, dur: 40, score: 92, label: '🎯 Strategy & Action Framework', reason: 'Actionable step-by-step guidance suitable for standalone clipping.' },
    { pct: 0.82, dur: 35, score: 90, label: '🚨 Crucial Warning / Mistake', reason: 'Common pitfalls and cautionary advice that drive shares.' },
    { pct: 0.94, dur: 30, score: 89, label: '✨ Final Takeaway & Resolution', reason: 'Definitive concluding insight and memorable summary.' }
  ];

  return longFormMarkers.map((marker, idx) => {
    const rawStart = dur * marker.pct;
    // Round to nearest 5 seconds for clean timestamps
    const start = parseFloat((Math.floor(rawStart / 5) * 5).toFixed(1));
    const end = parseFloat(Math.min(dur, start + marker.dur).toFixed(1));
    const clipDur = parseFloat((end - start).toFixed(1));

    return {
      id: `hook_long_${idx}`,
      title: `${marker.label} (${formatHookTime(start)} - ${formatHookTime(end)})`,
      start,
      end,
      duration: clipDur,
      score: marker.score,
      reason: marker.reason
    };
  });
}

/**
 * Analyzes word-level timestamps using NLP speech heuristics (zero API cost)
 * to find the top engaging 15s–45s short clip segments for Reels/Shorts across the entire video.
 */
export function detectViralHookClips(words: Word[], totalDuration: number): SuggestedHookClip[] {
  // If no transcript words exist, return intelligent time-distributed chapters across full runtime
  if (!words || words.length === 0) {
    return generateTimeDistributedHooks(totalDuration);
  }

  const clips: SuggestedHookClip[] = [];
  const minClipDuration = 12;
  const maxClipDuration = 45;

  // 1. Sliding window across words with break on max duration for optimal O(N) performance
  for (let i = 0; i < words.length; i++) {
    const windowStartWord = words[i];

    for (let j = i + 4; j < words.length; j++) {
      const windowEndWord = words[j];
      const duration = windowEndWord.end - windowStartWord.start;

      // Inner loop optimization: duration only grows with j
      if (duration > maxClipDuration) {
        break;
      }

      if (duration >= minClipDuration) {
        const windowWords = words.slice(i, j + 1);
        let score = 55; // baseline

        // First 60 seconds bonus
        if (windowStartWord.start < 60) {
          score += 15;
        }

        // Speech cadence scoring (optimal viral rate: 2.2 to 3.8 words/sec)
        const wordDensity = windowWords.length / duration;
        if (wordDensity >= 2.2 && wordDensity <= 3.8) {
          score += 15;
        }

        // High engagement keyword frequency
        let keywordMatches = 0;
        let hasQuestion = false;

        windowWords.forEach(w => {
          const clean = w.word.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (HIGH_ENGAGEMENT_WORDS.has(clean)) keywordMatches++;
          if (w.word.includes('?')) hasQuestion = true;
        });

        score += Math.min(25, keywordMatches * 5);
        if (hasQuestion) score += 10;

        // Snippet title
        const snippetText = windowWords.slice(0, 5).map(w => w.word).join(' ');
        const title = `${snippetText}... (${duration.toFixed(0)}s)`;

        clips.push({
          id: `hook_${i}_${j}`,
          title: `🔥 ${title}`,
          start: parseFloat(windowStartWord.start.toFixed(2)),
          end: parseFloat(windowEndWord.end.toFixed(2)),
          duration: parseFloat(duration.toFixed(1)),
          score: Math.min(99, score),
          reason: `${keywordMatches} power keywords • ${wordDensity.toFixed(1)} words/sec pace`
        });
      }
    }
  }

  // 2. Sort all candidates by score
  clips.sort((a, b) => b.score - a.score);

  // 3. Select non-overlapping clips distributed across the video timeline
  const VIRAL_TITLE_PREFIXES = [
    '⚡ MUST WATCH:',
    '🔥 THE SECRET TO:',
    '🤯 UNBELIEVABLE:',
    '🚨 WHY YOU NEED TO:',
    '💡 PRO TIP:',
    '🎯 HOW TO MASTER:',
    '🚀 GAME CHANGER:',
    '🔑 THE KEY LESSON:'
  ];

  // For long videos (e.g. 40 mins = 2400s), target up to 10 clips; for short videos 4-6 clips
  const maxClipsToReturn = Math.max(5, Math.min(10, Math.floor((totalDuration || 60) / 180) + 4));

  const selectedClips: SuggestedHookClip[] = [];
  for (const candidate of clips) {
    const overlaps = selectedClips.some(
      s => Math.max(s.start, candidate.start) < Math.min(s.end, candidate.end)
    );
    if (!overlaps) {
      const prefix = VIRAL_TITLE_PREFIXES[selectedClips.length % VIRAL_TITLE_PREFIXES.length];
      const rawText = candidate.title.replace(/^🔥\s*/, '').replace(/\.\.\.\s*\(\d+s\)$/, '');
      candidate.title = `${prefix} ${rawText.toUpperCase()}... (${candidate.duration}s)`;
      selectedClips.push(candidate);
    }
    if (selectedClips.length >= maxClipsToReturn) break;
  }

  // If word-scoring returned too few clips on a long video, supplement with distributed markers
  if (selectedClips.length < 4 && totalDuration > 120) {
    const distributed = generateTimeDistributedHooks(totalDuration);
    for (const distClip of distributed) {
      const overlaps = selectedClips.some(
        s => Math.max(s.start, distClip.start) < Math.min(s.end, distClip.end)
      );
      if (!overlaps) {
        selectedClips.push(distClip);
      }
      if (selectedClips.length >= maxClipsToReturn) break;
    }
  }

  // Sort chronologically by start time so clips appear in video order
  selectedClips.sort((a, b) => a.start - b.start);

  return selectedClips;
}
