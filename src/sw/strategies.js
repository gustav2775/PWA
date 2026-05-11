"use strict";

/**
 * Cache First стратегия
 * Используется для статических ресурсов
 */
function cacheFirstStrategy(request, cacheName) {
  if (!isCacheableRequest(request)) {
    return fetch(request);
  }

  return caches.match(request).then((cachedResponse) => {
    if (cachedResponse) {
      broadcastLog(`Cache hit: ${request.url}`, 'info');

      // Обновляем кэш в фоне
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse.ok) {
            const responseClone = networkResponse.clone();

            caches
              .open(cacheName)
              .then((cache) => cache.put(request, responseClone))
              .catch((error) => broadcastLog(`Cache update error: ${error.message}`, 'error'));
          }
        })
        .catch(() => {
          // Игнорируем ошибки фонового обновления
        });

      return cachedResponse;
    }

    // Нет в кэше - загружаем из сети
    return fetch(request)
      .then((networkResponse) => {
        if (networkResponse.ok) {
          const responseClone = networkResponse.clone();
          caches
            .open(cacheName)
            .then((cache) => cache.put(request, responseClone))
            .catch((error) => broadcastLog(`Cache put error: ${error.message}`, 'error'));
        }
        return networkResponse;
      })
      .catch((error) => {
        broadcastLog(`Network failed: ${request.url} - ${error.message}`, 'warn');
        return createOfflineJsonResponse();
      });
  });
}

/**
 * Network First стратегия
 * Используется для API и страниц
 */
function networkFirstStrategy(request, cacheName, returnHtmlFallback = false) {
    if (!isCacheableRequest(request)) {
    return fetch(request);
  }

  return fetch(request)
    .then((networkResponse) => {
      if (networkResponse.ok) {
        broadcastLog(`Network success: ${request.url}`, 'info');

        // Кэшируем успешный ответ
        const responseClone = networkResponse.clone();

        caches
          .open(cacheName)
          .then((cache) => cache.put(request, responseClone))
          .catch((error) => broadcastLog(`Cache put error: ${error.message}`, 'error'));

        return networkResponse;
      } else {
        broadcastLog(`Network returned ${networkResponse.status}: ${request.url}`, 'warn');

        // Проверяем кэш
        return caches.match(request).then((cachedResponse) => {

          if (cachedResponse) {
            return cachedResponse;
          }

          // Возвращаем соответствующий фолбэк
          return returnHtmlFallback ? createOfflineHtmlResponse() : createOfflineJsonResponse();
        });
      }
    })
    .catch((error) => {
      broadcastLog(`Network failed: ${request.url} - ${error.message}`, 'warn');

      // Проверяем кэш при ошибке сети
      return caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          broadcastLog(`Returning cached (offline): ${request.url}`, 'info');
          return cachedResponse;
        }

        // Возвращаем соответствующий фолбэк
        return returnHtmlFallback ? createOfflineHtmlResponse() : createOfflineJsonResponse();
      });
    });
}

/**
 * Stale While Revalidate стратегия
 * Возвращает кэш немедленно, обновляет в фоне
 */
function staleWhileRevalidateStrategy(request, cacheName) {
    if (!isCacheableRequest(request)) {
    return fetch(request);
  }

  return caches.match(request).then((cachedResponse) => {
    const fetchPromise = fetch(request)
      .then((networkResponse) => {
        if (networkResponse.ok) {
          const responseClone = networkResponse.clone();
          caches
            .open(cacheName)
            .then((cache) => cache.put(request, responseClone))
            .catch((error) => broadcastLog(`Cache put error: ${error.message}`, 'error'));

          broadcastLog(`Cache updated: ${request.url}`, 'info');
        }
        return networkResponse;
      })
      .catch((error) => {
        broadcastLog(`Background update failed: ${request.url} - ${error.message}`, 'warn');
        return cachedResponse || createOfflineJsonResponse();
      });

    // Возвращаем кэшированный ответ немедленно или результат сети
    return cachedResponse || fetchPromise;
  });
}
