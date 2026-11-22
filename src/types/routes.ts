export type PageRoute = 'studio' | 'styles' | 'features' | 'pricing';
export type PageSlug = '/' | '/styles' | '/features' | '/pricing';

export interface BreadcrumbItem {
  name: string;
  url: string;
  position: number;
}

export interface PageMetadata {
  route: PageRoute;
  slug: PageSlug;
  title: string;
  description: string;
  canonicalUrl: string;
  h1: string;
  ogImage: string;
  twitterImage: string;
  breadcrumbs: BreadcrumbItem[];
}

export const SITE_DOMAIN = 'https://brownieai.studio';

export const PAGE_METADATA_MAP: Record<PageRoute, PageMetadata> = {
  studio: {
    route: 'studio',
    slug: '/',
    title: 'BrownieAI Studio — Next-Gen AI Video Caption & Shorts Editor',
    description: 'Transform long-form videos into viral short-form clips with in-browser AI captions, Alex Hormozi & MrBeast presets, frame-accurate timeline, and 1-click export.',
    canonicalUrl: `${SITE_DOMAIN}/`,
    h1: 'AI Video Captioning & Viral Shorts Editing Studio',
    ogImage: `${SITE_DOMAIN}/og-image.png`,
    twitterImage: `${SITE_DOMAIN}/twitter-image.png`,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_DOMAIN}/`, position: 1 },
      { name: 'Studio', url: `${SITE_DOMAIN}/`, position: 2 }
    ]
  },
  styles: {
    route: 'styles',
    slug: '/styles',
    title: 'Viral Caption Styles & Kinetic Typography Presets — BrownieAI Studio',
    description: 'Explore 20+ viral caption presets including Hormozi Bold, MrBeast Pop, and Karaoke Wave. Customizable typography, animations, and auto-emoji highlights.',
    canonicalUrl: `${SITE_DOMAIN}/styles`,
    h1: 'Viral Caption Styles & Kinetic Typography Presets',
    ogImage: `${SITE_DOMAIN}/images/style-presets-photo.png`,
    twitterImage: `${SITE_DOMAIN}/images/style-presets-photo.png`,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_DOMAIN}/`, position: 1 },
      { name: 'Caption Styles', url: `${SITE_DOMAIN}/styles`, position: 2 }
    ]
  },
  features: {
    route: 'features',
    slug: '/features',
    title: 'Autonomous YouTube Studio & AI Video Tools Suite — BrownieAI Studio',
    description: '11 autonomous YouTube agent skills in one suite: viral hook scoring, retention safeguards, jump-cut silence removal, SEO tags, and multi-language translation.',
    canonicalUrl: `${SITE_DOMAIN}/features`,
    h1: 'Autonomous YouTube Studio & AI Video Engineering Suite',
    ogImage: `${SITE_DOMAIN}/images/features-suite-photo.png`,
    twitterImage: `${SITE_DOMAIN}/images/features-suite-photo.png`,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_DOMAIN}/`, position: 1 },
      { name: 'Features & YouTube Suite', url: `${SITE_DOMAIN}/features`, position: 2 }
    ]
  },
  pricing: {
    route: 'pricing',
    slug: '/pricing',
    title: 'Pricing Plans & Creative Agency Solutions — BrownieAI Studio',
    description: 'Affordable plans for solo creators, video editors, and agencies. 100% private in-browser WebGPU processing with unlimited exports and zero watermarks.',
    canonicalUrl: `${SITE_DOMAIN}/pricing`,
    h1: 'BrownieAI Studio Pricing & Enterprise Creator Plans',
    ogImage: `${SITE_DOMAIN}/images/business-hq-photo.png`,
    twitterImage: `${SITE_DOMAIN}/images/business-hq-photo.png`,
    breadcrumbs: [
      { name: 'Home', url: `${SITE_DOMAIN}/`, position: 1 },
      { name: 'Pricing & Local Business', url: `${SITE_DOMAIN}/pricing`, position: 2 }
    ]
  }
};
