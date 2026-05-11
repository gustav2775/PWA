# Возможности ручной настройки Service Worker в PWA

## Что такое Service Worker

Service Worker - это скрипт, который браузер запускает в фоновом режиме, отдельно от веб-страницы. Он позволяет реализовать функциональность, не требующую взаимодействия с пользователем или веб-страницей.

## Основные возможности ручной настройки

### 1. Перехват и управление сетевыми запросами (Fetch API)

Service Worker может перехватывать все сетевые запросы приложения и управлять ими:

```javascript
self.addEventListener('fetch', (event) => {
  // Перехват всех запросов
  event.respondWith(
    // Логика обработки запроса
    fetch(event.request) // Или кастомная логика
  );
});
```

**Возможности:**
- Кэширование ресурсов
- Оффлайн-поддержка
- Модификация запросов/ответов
- Роутинг запросов
- Фолбэки при ошибках сети

### 2. Кэширование ресурсов (Cache API)

SW предоставляет Cache API для хранения ресурсов локально:

```javascript
// Открытие кэша
caches.open('my-cache-v1').then(cache => {
  // Добавление ресурсов
  cache.add('/style.css');
  cache.addAll(['/script.js', '/image.png']);

  // Получение из кэша
  cache.match('/style.css').then(response => {
    if (response) return response;
  });
});
```

**Стратегии кэширования:**
- **Cache First**: Сначала проверка кэша, затем сеть
- **Network First**: Сначала сеть, затем кэш
- **Stale While Revalidate**: Возврат кэша + обновление в фоне
- **Cache Only**: Только кэш
- **Network Only**: Только сеть

### 3. Фоновые синхронизации (Background Sync)

Позволяет выполнять задачи при восстановлении подключения:

```javascript
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});
```

### 4. Push-уведомления (Push API)

Получение и отображение push-уведомлений:

```javascript
self.addEventListener('push', (event) => {
  const data = event.data.json();
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: data.icon
  });
});
```

### 5. Управление жизненным циклом

**События жизненного цикла:**
- `install`: Установка SW
- `activate`: Активация SW
- `message`: Общение с основным потоком

```javascript
self.addEventListener('install', (event) => {
  // Предварительное кэширование
  event.waitUntil(
    caches.open('v1').then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('activate', (event) => {
  // Очистка старых кэшей
  event.waitUntil(
    caches.keys().then(names => {
      return Promise.all(
        names.filter(name => name !== currentCacheName)
             .map(name => caches.delete(name))
      );
    })
  );
});
```

### 6. Общение с основным потоком (Message API)

```javascript
// В SW
self.addEventListener('message', (event) => {
  const { type, payload } = event.data;
  // Обработка сообщений
});

// В основном потоке
navigator.serviceWorker.controller.postMessage({
  type: 'CUSTOM_MESSAGE',
  payload: data
});
```

### 7. Управление клиентами

```javascript
// Получение всех клиентов
self.clients.matchAll().then(clients => {
  clients.forEach(client => {
    // Отправка сообщений клиентам
    client.postMessage({ type: 'UPDATE', data });
  });
});

// Управление окнами
self.clients.openWindow('/new-page');
```

### 8. Периодические фоновые задачи (Periodic Background Sync)

```javascript
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'daily-sync') {
    event.waitUntil(doPeriodicTask());
  }
});
```

## Реализация перехвата сетевых запросов

### Базовая структура

```javascript
const CACHE_VERSION = 'v1';
const CACHE_NAMES = {
  pages: `pages-${CACHE_VERSION}`,
  assets: `assets-${CACHE_VERSION}`,
  api: `api-${CACHE_VERSION}`
};

function isStaticAsset(url) {
  const extensions = ['.js', '.css', '.png', '.jpg', '.svg'];
  return extensions.some(ext => url.pathname.endsWith(ext));
}

function isApiRequest(url) {
  return url.pathname.startsWith('/api/');
}

function cacheFirst(request, cacheName) {
  return caches.match(request).then(response => {
    if (response) return response;
    return fetch(request).then(networkResponse => {
      if (networkResponse.ok) {
        caches.open(cacheName).then(cache =>
          cache.put(request, networkResponse.clone())
        );
      }
      return networkResponse;
    });
  });
}

function networkFirst(request, cacheName) {
  return fetch(request).then(networkResponse => {
    if (networkResponse.ok) {
      caches.open(cacheName).then(cache =>
        cache.put(request, networkResponse.clone())
      );
    }
    return networkResponse;
  }).catch(() => {
    return caches.match(request);
  });
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (event.request.method !== 'GET') return;

  if (isApiRequest(url)) {
    event.respondWith(networkFirst(event.request, CACHE_NAMES.api));
  } else if (isStaticAsset(url)) {
    event.respondWith(cacheFirst(event.request, CACHE_NAMES.assets));
  } else if (event.request.destination === 'document') {
    event.respondWith(networkFirst(event.request, CACHE_NAMES.pages));
  }
});
```

## Преимущества ручной настройки

1. **Полный контроль**: Полная свобода в логике кэширования
2. **Производительность**: Оптимизация под конкретные нужды
3. **Отладка**: Легче отлаживать и мониторить
4. **Интеграция**: Легче интегрировать с существующими сервисами
5. **Расширяемость**: Легко добавлять новую функциональность

## Недостатки

1. **Сложность**: Требует глубокого понимания
2. **Поддержка**: Нужно самостоятельно поддерживать
3. **Тестирование**: Сложнее тестировать
4. **Обновления**: Ручное управление версиями

## Лучшие практики

1. **Версионирование кэшей**
2. **Обработка ошибок**
3. **Логирование**
4. **Тестирование в оффлайн-режиме**
5. **Очистка старых кэшей**
6. **Безопасность**: Проверка origin'ов
7. **Производительность**: Минимизация blocking операций</content>
<parameter name="filePath">/Users/gustav/Developments/PWA/SERVICE_WORKER_GUIDE.md
