import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { getRouteFromPath, getPathFromRoute } from '../src/services/router';
import { PAGE_METADATA_MAP, SITE_DOMAIN, PageRoute } from '../src/types/routes';
import {
  LOCAL_BUSINESS_SCHEMA,
  SOFTWARE_APPLICATION_SCHEMA,
  generateBreadcrumbSchema
} from '../src/services/seoManager';

describe('SEO, Routing, and Schema Engine', () => {
  it('should resolve clean URL slugs to proper PageRoutes', () => {
    assert.strictEqual(getRouteFromPath('/'), 'studio');
    assert.strictEqual(getRouteFromPath('/styles'), 'styles');
    assert.strictEqual(getRouteFromPath('/styles/'), 'styles');
    assert.strictEqual(getRouteFromPath('/features'), 'features');
    assert.strictEqual(getRouteFromPath('/youtube'), 'features');
    assert.strictEqual(getRouteFromPath('/pricing'), 'pricing');
    assert.strictEqual(getRouteFromPath('/unknown-slug'), 'studio');
    // GitHub Pages base path support
    assert.strictEqual(getRouteFromPath('/Brownie-Ai-Studio/'), 'studio');
    assert.strictEqual(getRouteFromPath('/Brownie-Ai-Studio/styles'), 'styles');
    assert.strictEqual(getRouteFromPath('/Brownie-Ai-Studio/pricing'), 'pricing');
  });

  it('should map PageRoutes back to exact slugs', () => {
    assert.strictEqual(getPathFromRoute('studio'), '/');
    assert.strictEqual(getPathFromRoute('styles'), '/styles');
    assert.strictEqual(getPathFromRoute('features'), '/features');
    assert.strictEqual(getPathFromRoute('pricing'), '/pricing');
  });

  it('should provide complete, unique SEO metadata for all 4 pages', () => {
    const routes: PageRoute[] = ['studio', 'styles', 'features', 'pricing'];

    routes.forEach((route) => {
      const meta = PAGE_METADATA_MAP[route];
      assert.ok(meta, `Metadata missing for route ${route}`);

      // Must never contain default/placeholder words like "white", "react", "Vite"
      assert.ok(!meta.title.toLowerCase().includes('white'), `Title contains "white": ${meta.title}`);
      assert.ok(!meta.title.toLowerCase().includes('vite'), `Title contains "vite": ${meta.title}`);
      assert.ok(!meta.title.toLowerCase().includes('untitled'), `Title contains "untitled": ${meta.title}`);

      // High-craft requirements
      assert.ok(meta.title.length > 20, `Title too short for ${route}: ${meta.title}`);
      assert.ok(meta.description.length > 50, `Description too short for ${route}: ${meta.description}`);
      assert.ok(meta.canonicalUrl.startsWith(SITE_DOMAIN), `Canonical must use ${SITE_DOMAIN}: ${meta.canonicalUrl}`);
      assert.ok(meta.h1.length > 10, `H1 heading missing or short for ${route}: ${meta.h1}`);
      assert.ok(meta.breadcrumbs.length >= 2, `Breadcrumbs must have at least 2 levels for ${route}`);
      assert.strictEqual(meta.breadcrumbs[0].name, 'Home');
    });
  });

  it('should generate valid LocalBusiness and WebApplication Schema.org JSON-LD', () => {
    // LocalBusiness validation
    assert.strictEqual(LOCAL_BUSINESS_SCHEMA['@type'], 'LocalBusiness');
    assert.strictEqual(LOCAL_BUSINESS_SCHEMA.name, 'BrownieAI Creative Technologies LLC');
    assert.strictEqual(LOCAL_BUSINESS_SCHEMA.address.addressLocality, 'San Francisco');
    assert.strictEqual(LOCAL_BUSINESS_SCHEMA.address.addressRegion, 'CA');
    assert.strictEqual(LOCAL_BUSINESS_SCHEMA.address.postalCode, '94104');
    assert.strictEqual(LOCAL_BUSINESS_SCHEMA.telephone, '+1-415-890-5520');
    assert.ok(LOCAL_BUSINESS_SCHEMA.geo.latitude > 0);

    // WebApplication validation
    assert.strictEqual(SOFTWARE_APPLICATION_SCHEMA['@type'], 'WebApplication');
    assert.strictEqual(SOFTWARE_APPLICATION_SCHEMA.name, 'BrownieAI Studio');
    assert.strictEqual(SOFTWARE_APPLICATION_SCHEMA.aggregateRating.ratingValue, '4.9');

    // BreadcrumbList generator
    const breadcrumbs = [
      { name: 'Home', url: `${SITE_DOMAIN}/`, position: 1 },
      { name: 'Styles', url: `${SITE_DOMAIN}/styles`, position: 2 }
    ];
    const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbs);
    assert.strictEqual(breadcrumbSchema['@type'], 'BreadcrumbList');
    assert.strictEqual(breadcrumbSchema.itemListElement.length, 2);
    assert.strictEqual(breadcrumbSchema.itemListElement[1].name, 'Styles');
  });

  it('should have valid sitemap.xml, robots.txt, and xlms.dxt on disk', () => {
    const sitemapPath = path.resolve('public', 'sitemap.xml');
    const robotsPath = path.resolve('public', 'robots.txt');
    const xlmsPath = path.resolve('public', 'xlms.dxt');

    assert.ok(fs.existsSync(sitemapPath), 'sitemap.xml must exist');
    assert.ok(fs.existsSync(robotsPath), 'robots.txt must exist');
    assert.ok(fs.existsSync(xlmsPath), 'xlms.dxt must exist');

    const sitemapContent = fs.readFileSync(sitemapPath, 'utf-8');
    assert.ok(sitemapContent.includes('<urlset'), 'sitemap.xml must have urlset tag');
    assert.ok(sitemapContent.includes('https://brownieai.studio/'), 'sitemap must have home url');
    assert.ok(sitemapContent.includes('https://brownieai.studio/styles'), 'sitemap must have /styles');
    assert.ok(sitemapContent.includes('https://brownieai.studio/features'), 'sitemap must have /features');
    assert.ok(sitemapContent.includes('https://brownieai.studio/pricing'), 'sitemap must have /pricing');

    const robotsContent = fs.readFileSync(robotsPath, 'utf-8');
    assert.ok(robotsContent.includes('User-agent: *'));
    assert.ok(robotsContent.includes('Sitemap: https://brownieai.studio/sitemap.xml'));
  });

  it('should verify all custom photos, OG social share images, and favicons exist', () => {
    const requiredAssets = [
      'favicon.svg',
      'favicon.ico',
      'apple-touch-icon.png',
      'site.webmanifest',
      'og-image.png',
      'twitter-image.png',
      'images/hero-studio-photo.png',
      'images/style-presets-photo.png',
      'images/features-suite-photo.png',
      'images/business-hq-photo.png'
    ];

    requiredAssets.forEach((asset) => {
      const fullPath = path.resolve('public', asset);
      assert.ok(fs.existsSync(fullPath), `Asset missing: ${asset}`);
      const stats = fs.statSync(fullPath);
      assert.ok(stats.size > 0, `Asset is empty: ${asset}`);
    });
  });
});
