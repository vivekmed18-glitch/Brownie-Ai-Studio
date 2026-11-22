import { PageRoute, PageSlug, PAGE_METADATA_MAP } from '../types/routes';
import { updateSeoForRoute } from './seoManager';

export function getRouteFromPath(pathname: string): PageRoute {
  // Normalize and strip GitHub Pages repository subpath if present
  const withoutGhPages = pathname.replace(/^\/Brownie-Ai-Studio\/?/i, '/');
  const clean = withoutGhPages.toLowerCase().replace(/\/$/, '') || '/';
  if (clean === '/styles') return 'styles';
  if (clean === '/features' || clean === '/tools' || clean === '/youtube') return 'features';
  if (clean === '/pricing' || clean === '/about' || clean === '/contact') return 'pricing';
  return 'studio';
}

export function getPathFromRoute(route: PageRoute): PageSlug {
  return PAGE_METADATA_MAP[route]?.slug || '/';
}

export function navigateToRoute(route: PageRoute, replace: boolean = false): void {
  if (typeof window === 'undefined') return;
  const isGhPages = window.location.pathname.toLowerCase().startsWith('/brownie-ai-studio');
  const basePath = isGhPages ? '/Brownie-Ai-Studio' : '';
  const slug = getPathFromRoute(route);
  const path = slug === '/' ? (basePath || '/') : `${basePath}${slug}`;
  if (window.location.pathname !== path) {
    if (replace) {
      window.history.replaceState({ route }, '', path);
    } else {
      window.history.pushState({ route }, '', path);
    }
  }
  updateSeoForRoute(route);
}
