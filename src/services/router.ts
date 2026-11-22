import { PageRoute, PageSlug, PAGE_METADATA_MAP } from '../types/routes';
import { updateSeoForRoute } from './seoManager';

export function getRouteFromPath(pathname: string): PageRoute {
  const clean = pathname.toLowerCase().replace(/\/$/, '') || '/';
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
  const path = getPathFromRoute(route);
  if (window.location.pathname !== path) {
    if (replace) {
      window.history.replaceState({ route }, '', path);
    } else {
      window.history.pushState({ route }, '', path);
    }
  }
  updateSeoForRoute(route);
}
