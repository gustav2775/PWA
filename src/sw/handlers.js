'use strict';

/**
 * Обработчик установки SW
 */
function handleInstall(event) {
  if (!event.isUpdate) {
    broadcastLog('[SW install] new version', 'info');

    event.waitUntil(
      caches
        .open(OFFLINE_CACHE)
        .then((cache) => cache.addAll(PRECACHE_URLS))
        .then(() => {
          broadcastLog('Precached essential resources', 'info');
          self.skipWaiting();
        })
        .catch((error) => {
          broadcastLog(`Install error: ${error.message}`, 'error');
        }),
    );
  }
}

/**
 * Основная функция перехвата fetch-событий
 */
function handleFetchEvent(event) {
  const { request } = event;

  // Пропускаем не-GET запросы
  if (!isGetRequest(request)) {
    return;
  }

  const resourceType = getResourceType(request);
  broadcastLog(`Processing ${resourceType} request: ${request.url}`, 'info');

  switch (resourceType) {
    case 'api':
      // API запросы - Network First
      event.respondWith(networkFirstStrategy(request, CACHE_NAMES.api, false));
      break;

    case 'asset':
      // Статические ресурсы - Cache First
      event.respondWith(networkFirstStrategy(request, CACHE_NAMES.assets));
      break;

    case 'document':
      // Страницы - Network First с HTML фолбэком
      event.respondWith(networkFirstStrategy(request, CACHE_NAMES.pages, true));
      break;

    default:
      // Остальные запросы - Network First
      event.respondWith(networkFirstStrategy(request, CACHE_NAMES.api, false));
      break;
  }
}

/**
 * Обработчик события изменения состояния SW
 */
function handleStateChange(event) {
  console.log(event, 'SW state change event');

  broadcastLog('SW state change event', 'info');
}

/**
 * Обработчик активации SW
 */
function handleActivate(event) {
  broadcastLog('SW activate event', 'info');

  event.waitUntil(
    cleanupOldCaches().then(() => {
      broadcastLog('SW activated and old caches cleaned', 'info');
      return self.clients.claim();
    }),
  );
}

/**
 * Обработчик сообщений от клиентов
 */
function handleMessage(event) {
  const { type, payload } = event.data;
  const port = event.ports[0];

  broadcastLog(`Received message: ${type}`, 'info');

  if (!port) return;

  switch (type) {
    case 'GET_CACHE_INFO':
      getCacheInfo()
        .then((caches) => {
          port.postMessage({
            success: true,
            data: {
              caches,
              timestamp: new Date().toISOString(),
            },
          });
        })
        .catch((error) => {
          port.postMessage({ success: false, error: error.message });
        });
      break;

    case 'CLEAR_CACHE':
      const cacheNameToClear = payload?.cacheName;
      clearCache(cacheNameToClear)
        .then(() => port.postMessage({ success: true }))
        .catch((error) => port.postMessage({ success: false, error: error.message }));
      break;

    case 'CACHE_URL':
      if (payload?.url) {
        cacheUrl(payload.url)
          .then(() => port.postMessage({ success: true }))
          .catch((error) => port.postMessage({ success: false, error: error.message }));
      } else {
        port.postMessage({ success: false, error: 'URL required' });
      }
      break;

    case 'GET_CACHE_SIZE':
      if (payload?.cacheName) {
        getCacheSize(payload.cacheName)
          .then((size) => port.postMessage({ success: true, data: { size } }))
          .catch((error) => port.postMessage({ success: false, error: error.message }));
      } else {
        port.postMessage({ success: false, error: 'Cache name required' });
      }
      break;

    default:
      port.postMessage({ success: false, error: 'Unknown message type' });
      break;
  }
}

/**
 * Обработчик ошибок сообщений
 */
function handleMessageError(event) {
  broadcastLog(`Message error: ${event.message}`, 'error');
}

/**
 * Обработчик фоновой синхронизации
 */
function handleSync(event) {
  broadcastLog(`Background sync: ${event.tag}`, 'info');

  if (event.tag === 'background-sync') {
    event.waitUntil(
      fetch('/api/sync')
        .then((response) => response.json())
        .then((data) => {
          broadcastLog(`Background sync completed: ${JSON.stringify(data)}`, 'info');
          // Уведомляем клиентов
          self.clients.matchAll().then((clients) => {
            clients.forEach((client) => {
              client.postMessage({ type: 'SYNC_COMPLETED', data });
            });
          });
        })
        .catch((error) => {
          broadcastLog(`Background sync failed: ${error.message}`, 'error');
        }),
    );
  }
}

/**
 * Создает оффлайн HTML-ответ
 */
function handlePeriodicSync(event) {
  broadcastLog(`Periodic sync: ${event.tag}`, 'info');

  if (event.tag === 'periodic-sync') {
    event.waitUntil(
      fetch('/api/periodic-sync')
        .then((response) => response.json())
        .then((data) => {
          broadcastLog(`Periodic sync completed: ${JSON.stringify(data)}`, 'info');
          // Уведомляем клиентов
          self.clients.matchAll().then((clients) => {
            clients.forEach((client) => {
              client.postMessage({ type: 'PERIODIC_SYNC_COMPLETED', data });
            });
          });
        })
        .catch((error) => {
          broadcastLog(`Periodic sync failed: ${error.message}`, 'error');
        }),
    );
  }
}

/**
 * Обработчик push-уведомлений
 */
function handleNotificationPush(event) {
  broadcastLog('Push notification received', 'info');
  if (!event.data) {
    return;
  }

  const payload = event.data.json();

  console.log('Push payload:', payload);

  /**
   * fallback для старых браузеров
   */
  if (!payload.notification) {
    return;
  }

  event.waitUntil(
    self.registration.showNotification(payload.notification.title, {
      body: payload.notification.body,
      icon: payload.notification.icon,
      badge: payload.notification.badge,
      data: payload.notification.data,
      actions: payload.notification.actions,
    }),
  );
}

/**
 * Обработчик клика по уведомлению
 */
function handleNotificationClick(event) {
  event.notification.close();

  const url = event.notification.data?.url || '/';

  event.waitUntil(clients.openWindow(url));
}

/**
 * Обработчик закрытия уведомления
 */
function handleNotificationClose(event) {
  broadcastLog('Notification closed', 'info');
}

async function handleShare(request) {
  const formData = await request.formData();

  const title = formData.get('title');
  const text = formData.get('text');
  const url = formData.get('url');

  return Response.redirect('/shared', 303);
}
