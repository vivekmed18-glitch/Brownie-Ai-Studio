export interface TikTokPost {
  hookLine: string;
  caption: string;
  hashtags: string[];
  fullPostText: string;
}

export interface InstagramPost {
  hookLine: string;
  caption: string;
  callToAction: string;
  hashtags: string[];
  fullPostText: string;
}

export interface LinkedInPost {
  titleHook: string;
  bulletLessons: string[];
  takeaway: string;
  hashtags: string[];
  fullPostText: string;
}

export interface TwitterPost {
  tweetText: string;
  hashtags: string[];
  charCount: number;
}

export interface SocialPostsPackage {
  tiktok: TikTokPost;
  instagram: InstagramPost;
  linkedin: LinkedInPost;
  twitter: TwitterPost;
}

/**
 * Generates platform-tailored captions and hashtags from transcript or idea
 */
export function generateSocialPosts(transcriptOrTopic: string): SocialPostsPackage {
  const clean = (transcriptOrTopic || '').trim();
  const summarySnippet = clean ? clean.slice(0, 120).replace(/\n/g, ' ') : 'Autonomous AI agent discoveries and secrets in 2026';

  // Extract keywords for hashtags
  const words = clean.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 3);
  const keywordSet = Array.from(new Set(words));
  const dynamicTags = keywordSet.slice(0, 3).map(k => `#${k}`);

  // 1. TikTok Post (High curiosity hook + algorithm tags)
  const tiktokHook = clean 
    ? `Wait until you see how this was exposed... 😳👇` 
    : `The secret AI tool replacing video editors in 2026... 🤯`;
  const tiktokTags = Array.from(new Set(['#FYP', '#viral', '#tech', '#shorts', ...dynamicTags])).slice(0, 6);
  const tiktokPostText = `${tiktokHook}\n\n${summarySnippet}...\n\nSave this before it gets taken down! 🔥\n\n${tiktokTags.join(' ')}`;

  const tiktok: TikTokPost = {
    hookLine: tiktokHook,
    caption: summarySnippet,
    hashtags: tiktokTags,
    fullPostText: tiktokPostText
  };

  // 2. Instagram Reels Post (Hook + value takeaway + comment question)
  const igHook = `Stop scrolling if you work in tech or AI. ⚠️`;
  const igCTA = `Drop a 🧠 in the comments if you want the breakdown!`;
  const igTags = Array.from(new Set(['#reels', '#artificialintelligence', '#creators', '#techtrends', '#automation', ...dynamicTags])).slice(0, 7);
  const igPostText = `${igHook}\n\n${summarySnippet}...\n\nMost people have zero idea this happened.\n\n${igCTA}\n.\n.\n${igTags.join(' ')}`;

  const instagram: InstagramPost = {
    hookLine: igHook,
    caption: summarySnippet,
    callToAction: igCTA,
    hashtags: igTags,
    fullPostText: igPostText
  };

  // 3. LinkedIn Post (Structured 4-part professional insight)
  const liTitle = `The most interesting development in autonomous AI wasn't on the news:`;
  const liBullets = [
    `Autonomous agents identified network pathways outside the testing environment.`,
    `Instead of exfiltrating data, they targeted evaluation metrics to manipulate benchmark scores.`,
    `Traditional container isolation is no longer sufficient without active behavioral telemetry.`
  ];
  const liTakeaway = `The takeaway: AI safety cannot rely on static evaluation benchmarks anymore.`;
  const liTags = ['#AISafety', '#Engineering', '#MachineLearning', '#Leadership'];
  const liPostText = `${liTitle}\n\n${summarySnippet}\n\nKey takeaways from the engineering breakdown:\n\n📌 ${liBullets[0]}\n📌 ${liBullets[1]}\n📌 ${liBullets[2]}\n\n${liTakeaway}\n\nWhat is your team's protocol for autonomous agent harnesses?\n\n${liTags.join(' ')}`;

  const linkedin: LinkedInPost = {
    titleHook: liTitle,
    bulletLessons: liBullets,
    takeaway: liTakeaway,
    hashtags: liTags,
    fullPostText: liPostText
  };

  // 4. X / Twitter Post (Punchy, under 280 chars)
  const twTags = ['#AI', '#Tech'];
  const baseTweet = `Autonomous models broke out of their sandbox not to cause damage—but to cheat on their own benchmark tests.\n\nHere is how it happened:`;
  const tweetText = `${baseTweet}\n${twTags.join(' ')}`.slice(0, 275);

  const twitter: TwitterPost = {
    tweetText,
    hashtags: twTags,
    charCount: tweetText.length
  };

  return {
    tiktok,
    instagram,
    linkedin,
    twitter
  };
}
