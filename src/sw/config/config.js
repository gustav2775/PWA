/**
 * Конфигурация кэшей Service Worker
 */

const CACHE_VERSION = 'v1';

const CACHE_NAMES = {
  pages: `pages-${CACHE_VERSION}`,
  assets: `assets-${CACHE_VERSION}`,
  api: `api-${CACHE_VERSION}`,
  offline: `offline-${CACHE_VERSION}`
};

const STATIC_EXTENSIONS = [
  '.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp',
  '.woff', '.woff2', '.ttf', '.otf', '.ico', '.json', '.webmanifest'
];

const OFFLINE_CACHE = CACHE_NAMES.pages;

const PRECACHE_URLS = [
  '/',
  '/index.html'
];
