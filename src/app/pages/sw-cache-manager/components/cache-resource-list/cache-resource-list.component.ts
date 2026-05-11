import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NetworkCacheService, CacheInfo, CacheState } from '../../../../services/network-cache.service';

@Component({
  selector: 'app-cache-resource-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cache-resource-list.component.html',
  styleUrls: ['./cache-resource-list.component.css'],
})

export class CacheResourceListComponent {
  private cacheService = inject(NetworkCacheService);

  cacheState = this.cacheService.cacheState;

  isClearing = false;
  testResponse: string | null = null;

  refreshCacheInfo(): void {
    this.cacheService.getCacheInfo();
  }

  clearSpecificCache(cacheName: string): void {
    this.isClearing = true;
    this.cacheService
      .clearCache(cacheName)
      .then(() => {
        this.isClearing = false;
        this.refreshCacheInfo();
      })
      .catch((error) => {
        this.isClearing = false;
        alert(`Ошибка: ${error.message}`);
      });
  }

  getTotalItems(state: unknown): number {
    const cacheState = state as CacheState | null;
    if (!cacheState) return 0;
    return cacheState.caches.reduce((sum, cache) => sum + cache.size, 0);
  }

  getCaches(state: unknown): CacheInfo[] {
    const cacheState = state as CacheState | null;
    return cacheState?.caches || [];
  }

  getCacheCount(state: unknown): number {
    const cacheState = state as CacheState | null;
    return cacheState?.caches.length || 0;
  }

  getTimestamp(state: unknown): string {
    const cacheState = state as CacheState | null;
    return cacheState?.timestamp || '';
  }

  extractPath(url: string): string {
    try {
      return new URL(url).pathname;
    } catch {
      return url;
    }
  }

  formatDate(dateString: string): string {
    try {
      return new Date(dateString).toLocaleString('ru-RU');
    } catch {
      return dateString;
    }
  }
}
