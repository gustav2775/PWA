"use strict";

/**
 * Добавляет URL в кэш
 */
function cacheUrl(url, cacheName = CACHE_NAMES.assets) {
  return caches.open(cacheName).then((cache) => cache.add(url));
}

/**
 * Удаляет URL из кэша
 */
function removeFromCache(url, cacheName = null) {
  if (cacheName) {
    return caches.open(cacheName).then((cache) => cache.delete(url));
  } else {
    return caches.keys().then((names) => {
      return Promise.all(
        names.map((name) => {
          return caches.open(name).then((cache) => cache.delete(url));
        }),
      );
    });
  }
}

/**
 * Очищает старые версии кэшей
 */
function cleanupOldCaches() {
  const currentCacheNames = Object.values(CACHE_NAMES);

  return caches.keys().then((cacheNames) => {
    return Promise.all(
      cacheNames.map((cacheName) => {
        if (!currentCacheNames.includes(cacheName)) {
          broadcastLog(`Deleting old cache: ${cacheName}`, 'info');
          return caches.delete(cacheName);
        }
      }),
    );
  });
}
/**
 * Удаляет URL из кэша
 */
function removeFromCache(url, cacheName = null) {
  if (cacheName) {
    return caches.open(cacheName).then((cache) => cache.delete(url));
  } else {
    return caches.keys().then((names) => {
      return Promise.all(
        names.map((name) => {
          return caches.open(name).then((cache) => cache.delete(url));
        }),
      );
    });
  }
}

/**
 * Очистка кэша
 * @param {string} cacheName - Имя кэша для очистки (если не указано, очищает все)
 * @returns {Promise<void>}
 */
function clearCache(cacheName = null) {
  if (cacheName) {
    return caches.delete(cacheName);
  } else {
    return caches.keys().then((names) => {
      return Promise.all(names.map((name) => caches.delete(name)));
    });
  }
}

/**
 * Получение информации о кэше
 * @returns {Promise<Object>}
 */
function getCacheInfo() {
  return caches.keys().then((cacheNames) => {
    return Promise.all(
      cacheNames.map((cacheName) => {
        return caches.open(cacheName).then((cache) => {
          return cache.keys().then((requests) => ({
            name: cacheName,
            size: requests.length,
            urls: requests.map((r) => r.url),
          }));
        });
      }),
    ).then((caches) => ({
      caches,
      timestamp: new Date().toISOString(),
    }));
  });
}

/**
 * Добавление URL в кэш
 * @param {string} url - URL для кэширования
 * @param {string} cacheName - Имя кэша (по умолчанию assets)
 * @returns {Promise<void>}
 */
function addToCache(url, cacheName = CACHE_NAMES.assets) {
  return caches.open(cacheName).then((cache) => {
    return cache.add(url);
  });
}

/**
 * Получает информацию о всех кэшах
 */
function getCacheInfo() {
  return caches.keys().then((cacheNames) => {
    return Promise.all(
      cacheNames.map((cacheName) => {
        return caches.open(cacheName).then((cache) => {
          return cache.keys().then((requests) => ({
            name: cacheName,
            size: requests.length,
            urls: requests.map((r) => r.url).slice(0, 10), // Ограничиваем для производительности
          }));
        });
      }),
    );
  });
}

/**
 * Получает размер кэша в байтах (примерно)
 */
function getCacheSize(cacheName) {
  return caches.open(cacheName).then((cache) => {
    return cache.keys().then((requests) => {
      return Promise.all(
        requests.map((request) => {
          return cache.match(request).then((response) => {
            return response ? response.blob().then((blob) => blob.size) : 0;
          });
        }),
      ).then((sizes) => sizes.reduce((total, size) => total + size, 0));
    });
  });
}

function isCacheableRequest(request) {
  const url = new URL(request.url);

  // Только http/https
  if (!url.protocol.startsWith('http')) {
    return false;
  }

  // Не кешируем запросы с auth
  if (request.headers.has('Authorization')) {
    return false;
  }

  // Не кешируем chrome-extension
  if (url.protocol === 'chrome-extension:') {
    return false;
  }

  // Не кешируем no-store
  if (request.cache === 'no-store') {
    return false;
  }

  return true;
}
