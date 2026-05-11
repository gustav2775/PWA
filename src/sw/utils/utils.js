"use strict";

/**
 * Проверяет, является ли запрос GET
 */
function isGetRequest(request) {
  return request.method === 'GET';
}

/**
 * Проверяет, является ли запрос навигацией (загрузка страницы)
 */
function isNavigationRequest(request) {
  return request.mode === 'navigate' || request.destination === 'document';
}

/**
 * Проверяет, является ли URL API-запросом
 */
function isApiRequest(url) {
  return (
    url.pathname.startsWith('/api/') || url.pathname === '/api' || url.pathname.includes('/api/')
  );
}

/**
 * Проверяет, является ли URL статическим ресурсом
 */
function isStaticAsset(url) {
  return STATIC_EXTENSIONS.some((ext) => url.pathname.endsWith(ext));
}

/**
 * Определяет тип ресурса по URL
 */
function getResourceType(request) {
  const url = new URL(request.url);

  if (isApiRequest(url)) return 'api';
  if (isStaticAsset(url)) return 'asset';
  if (isNavigationRequest(request)) return 'document';

  return 'unknown';
}

/**
 * Создает оффлайн HTML-страницу
 */
function createOfflineHtmlResponse() {
  const offlineHtml = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PWA - Оффлайн режим</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f8fafc;
            color: #1f2937;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .offline-context {
            text-align: center;
            max-width: 400px;
        }
        .offline-icon {
            font-size: 4rem;
            margin-bottom: 1rem;
        }
        h1 {
            color: #374151;
            margin-bottom: 1rem;
        }
        p {
            color: #6b7280;
            margin-bottom: 2rem;
        }
        .retry-btn {
            background: #3b82f6;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            transition: background 0.2s;
        }
        .retry-btn:hover {
            background: #2563eb;
        }
    </style>
</head>
<body>
    <div class="offline-context">
        <div class="offline-icon">📶</div>
        <h1>Нет подключения к интернету</h1>
        <p>Приложение работает в оффлайн-режиме. Некоторые функции могут быть недоступны.</p>
        <button class="retry-btn" onclick="window.location.reload()">Попробовать снова</button>
    </div>
</body>
</html>`;

  return new Response(offlineHtml, {
    status: 200,
    statusText: 'OK',
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

/**
 * Создает оффлайн JSON-ответ
 */
function createOfflineJsonResponse() {
  return new Response(
    JSON.stringify({
      status: 'offline',
      message: 'Сеть недоступна. Попробуйте позже.',
      timestamp: new Date().toISOString(),
    }),
    {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'application/json' },
    },
  );
}

/**
 * Отправляет лог всем клиентам
 */
function broadcastLog(message, level = 'info') {
  // if (typeof message === 'object') {
  //   message = JSON.stringify(message);
  // }

  const logData = {
    type: 'SW_LOG',
    message,
    level,
    timestamp: new Date().toISOString(),
  };

  self.clients.matchAll().then((clients) => {
    clients.forEach((client) => {
      client.postMessage(logData);
    });
  });
}
