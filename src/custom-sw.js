'use strict';

/**
 * Custom Service Worker с поддержкой перехвата и управления сетевыми запросами
 *
 * Модульная архитектура:
 * - Конфигурация кэшей
 * - Утилиты для работы с запросами
 * - Стратегии кэширования
 * - Перехват и маршрутизация запросов
 * - Обработчики событий жизненного цикла
 */

importScripts('./sw/config/config.js');
importScripts('./sw/utils/cache.utils.js');
importScripts('./sw/utils/utils.js');
importScripts('./sw/strategies.js');
importScripts('./sw/handlers.js');

// ============ РЕГИСТРАЦИЯ ОБРАБОТЧИКОВ ============

// Регистрируем обработчики событий жизненного цикла и перехвата
self.addEventListener('install', handleInstall);
self.addEventListener('activate', handleActivate);
self.addEventListener('statechange', handleStateChange);

// Регистрируем обработчики событий перехвата
self.addEventListener('fetch', handleFetchEvent);
self.addEventListener('sync', handleSync);
self.addEventListener('periodicsync', handleSync);
self.addEventListener('message', handleMessage);
self.addEventListener('messageerror', handleMessageError);

// Регистрируем обработчики для пуш-уведомлений
self.addEventListener('push', handleNotificationPush);
self.addEventListener('notificationclick', handleNotificationClick);
self.addEventListener('notificationclose', handleNotificationClose);
