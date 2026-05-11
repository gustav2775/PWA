import { Injectable, signal } from '@angular/core';

export interface CacheInfo {
  name: string;
  size: number;
  urls: string[];
}

export interface CacheState {
  caches: CacheInfo[];
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class NetworkCacheService {
  readonly cacheState = signal<CacheState | null>(null);
  readonly updateNotification = signal<string | null>(null);

  constructor() {
    this.setupServiceWorkerMessages();
  }

  /**
   * Получить информацию о кэшах
   */
  getCacheInfo(): void {
    if ('serviceWorker' in navigator) {
      const channel = new MessageChannel();
      navigator.serviceWorker.controller?.postMessage(
        { type: 'GET_CACHE_INFO' },
        [channel.port2]
      );

      channel.port1.onmessage = (event) => {
        if (event.data.success && event.data.data) {
          this.cacheState.set(event.data.data);
        }
      };
    }
  }

  /**
   * Очистить кэш
   */
  clearCache(cacheName?: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if ('serviceWorker' in navigator) {
        const channel = new MessageChannel();
        navigator.serviceWorker.controller?.postMessage(
          { type: 'CLEAR_CACHE', payload: { cacheName } },
          [channel.port2]
        );

        channel.port1.onmessage = (event) => {
          if (event.data.success) {
            this.getCacheInfo();
            resolve();
          } else {
            reject(new Error(event.data.error));
          }
        };
      } else {
        reject(new Error('Service Worker not available'));
      }
    });
  }

  /**
   * Кэшировать URL
   */
  cacheUrl(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if ('serviceWorker' in navigator) {
        const channel = new MessageChannel();
        navigator.serviceWorker.controller?.postMessage(
          { type: 'CACHE_URL', payload: { url } },
          [channel.port2]
        );

        channel.port1.onmessage = (event) => {
          if (event.data.success) {
            resolve();
          } else {
            reject(new Error('Failed to cache URL'));
          }
        };
      } else {
        reject(new Error('Service Worker not available'));
      }
    });
  }

  /**
   * Настройка слушателей сообщений от Service Worker
   */
  private setupServiceWorkerMessages(): void {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        const { type, url, timestamp } = event.data;

        if (type === 'CACHE_UPDATED') {
          const urlPath = new URL(url).pathname;
          this.updateNotification.set(`Обновлен кэш: ${urlPath}`);
          setTimeout(() => this.updateNotification.set(null), 3000);
        }
      });
    }
  }

  /**
   * Сделать пробный сетевой запрос к API
   */
  testApiRequest(endpoint: string = '/api/test'): Promise<Response> {
    return fetch(endpoint);
  }

}
