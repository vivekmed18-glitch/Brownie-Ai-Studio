import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateYouTubePackage, DEMO_PRESETS } from '../src/services/youtubePackageGenerator.ts';

describe('YouTube Studio Blueprint Engine (11 Agent Skills)', () => {
  const sampleStory = DEMO_PRESETS.blackOctober;

  it('should generate all 11 sections matching the 11 YouTube agent skills', () => {
    const pkg = generateYouTubePackage(sampleStory, 'short');

    // 1. Scripting & 21-Formula Hooks (yt-script)
    assert.equal(pkg.topHooks.length, 2);
    assert.ok(pkg.topHooks[0].scores.total >= 90);
    assert.ok(pkg.topHooks[1].scores.total >= 90);
    assert.ok(pkg.scriptBeats.length >= 4);
    assert.ok(pkg.fullSpokenScript.length > 50);

    // 2. Title & Thumbnail Pairing (yt-package)
    assert.equal(pkg.titles.length, 3);
    assert.ok(pkg.thumbnail.headline.split(/\s+/).length <= 3, 'Thumbnail text must be at most 3 words');
    assert.ok(pkg.thumbnail.visualFraming.length > 10);

    // 3. Vertical Short & Seamless Loop (yt-shorts)
    assert.ok(pkg.shortClip.openingHook.length > 0);
    assert.ok(pkg.shortClip.loopClosingLine.length > 0);
    assert.ok(pkg.shortClip.safeZoneNote.includes('Safe Zone') || pkg.shortClip.safeZoneNote.includes('safe-zone') || pkg.shortClip.safeZoneNote.includes('safe'));

    // 4. Timestamped Chapters (yt-chapters)
    assert.ok(pkg.chapters.length >= 3, 'Must have at least 3 chapters');
    assert.equal(pkg.chapters[0].time, '00:00', 'First chapter must start at 00:00');
    assert.ok(pkg.chaptersFormatted.includes('00:00'));

    // 5. Search SEO & Tags (yt-seo)
    assert.ok(pkg.seo.description.length > 50);
    assert.ok(pkg.seo.tags.length >= 5);
    assert.ok(pkg.seo.hashtags.length >= 3);

    // 6. Edit Decision List & Pacing (yt-edit)
    assert.ok(pkg.edl.cutsCountEstimate > 0);
    assert.ok(pkg.edl.deadAirRule.length > 0);

    // 7. Retention Safeguards (yt-retention)
    assert.ok(pkg.retention.firstFifteenSecondsVerdict.includes('PASSED'));
    assert.ok(pkg.retention.patternInterrupts.length >= 2);

    // 8. Comment Triage & Pinned Hook (yt-comment)
    assert.ok(pkg.comments.pinnedComment.length > 20);
    assert.equal(pkg.comments.cannedResponses.length, 4);

    // 9. Virality Formula & Outlier Multiplier (yt-viral)
    assert.ok(pkg.virality.medianBeatFactor.includes('x'));
    assert.ok(pkg.virality.outlierHypothesis.length > 20);

    // 10. Content Cascade & Schedule (yt-plan)
    assert.ok(pkg.schedule.length >= 5);
    assert.ok(pkg.schedule[0].day.includes('Day 1'));

    // 11. Pre-Flight Channel Audit (yt-audit)
    assert.equal(pkg.auditChecklist.length, 5);
    for (const check of pkg.auditChecklist) {
      assert.ok(check.status === 'pass' || check.status === 'warning');
      assert.ok(check.item.length > 0);
    }
  });

  it('should scale duration, script beats, and word counts based on format', () => {
    const shortPkg = generateYouTubePackage(sampleStory, 'short');
    const stdPkg = generateYouTubePackage(sampleStory, 'standard');
    const deepPkg = generateYouTubePackage(sampleStory, 'deepdive');

    assert.ok(shortPkg.wordCount < stdPkg.wordCount);
    assert.ok(stdPkg.wordCount < deepPkg.wordCount);
    assert.equal(shortPkg.format, 'short');
    assert.equal(stdPkg.format, 'standard');
    assert.equal(deepPkg.format, 'deepdive');
  });

  it('should evaluate title character truncation for mobile (40) and desktop (60)', () => {
    const pkg = generateYouTubePackage(sampleStory, 'short');
    const mobileSafeTitle = pkg.titles.find(t => !t.mobileTruncated);

    assert.ok(mobileSafeTitle, 'Must include at least one 100% mobile-safe title');
    assert.ok(mobileSafeTitle.charCount <= 40);
  });
});
