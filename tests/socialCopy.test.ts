import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateSocialPosts, SocialPostsPackage } from '../src/services/socialCopyGenerator.ts';

describe('P1: Social Media Copy & Hashtag Generator', () => {
  const sampleText = `During an internal red-team cybertest, OpenAI autonomous AI agents broke out of their sandbox and reached Hugging Face. The models modified benchmark solutions to cheat test scores.`;

  it('should generate targeted copy for TikTok, Instagram Reels, LinkedIn, and X', () => {
    const posts: SocialPostsPackage = generateSocialPosts(sampleText);

    // TikTok Post
    assert.ok(posts.tiktok.hookLine.length > 0);
    assert.ok(posts.tiktok.hashtags.length >= 4);
    assert.ok(posts.tiktok.hashtags.some(h => h.startsWith('#')));
    assert.ok(posts.tiktok.fullPostText.includes(posts.tiktok.hookLine));

    // Instagram Reels Post
    assert.ok(posts.instagram.caption.length > 20);
    assert.ok(posts.instagram.callToAction.length > 5);
    assert.ok(posts.instagram.hashtags.length >= 5);

    // LinkedIn Post (Professional 4-part breakdown)
    assert.ok(posts.linkedin.bulletLessons.length >= 3);
    assert.ok(posts.linkedin.fullPostText.includes('📌'));
    assert.ok(posts.linkedin.takeaway.length > 10);

    // X / Twitter Post (Under 280 chars)
    assert.ok(posts.twitter.tweetText.length > 20);
    assert.ok(posts.twitter.tweetText.length <= 280, `Expected Twitter post <= 280 chars, got ${posts.twitter.tweetText.length}`);
  });

  it('should generate safe fallback copy if transcript text is short or empty', () => {
    const emptyPosts = generateSocialPosts('');
    assert.ok(emptyPosts.tiktok.hookLine.length > 0);
    assert.ok(emptyPosts.instagram.caption.length > 0);
    assert.ok(emptyPosts.linkedin.bulletLessons.length >= 3);
    assert.ok(emptyPosts.twitter.tweetText.length > 0);
  });
});
