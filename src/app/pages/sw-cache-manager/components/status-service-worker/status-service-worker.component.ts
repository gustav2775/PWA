import { Component, OnInit, inject, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NetworkCacheService, CacheState } from '../../../../services/network-cache.service';

@Component({
  selector: 'app-status-service-worker',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-service-worker.component.html',
  styleUrls: ['./status-service-worker.component.css'],
})
export class StatusServiceWorkerComponent implements OnInit, OnDestroy {
  private cacheService = inject(NetworkCacheService);

  swEnabled = 'serviceWorker' in navigator;
  swStatus = signal('Проверяю...');

  cacheState = this.cacheService.cacheState;
  updateNotification = this.cacheService.updateNotification;

  private statusCheckInterval?: number;

  ngOnInit(): void {
    if (this.swEnabled) {
      this.checkSWStatus();
      // Обновляем статус каждые 10 секунд
      this.statusCheckInterval = window.setInterval(() => this.checkSWStatus(), 10000);
    }
  }

  ngOnDestroy(): void {
    if (this.statusCheckInterval) {
      clearInterval(this.statusCheckInterval);
    }
  }

  checkSWStatus(): void {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          if (registrations.length > 0) {
            const reg = registrations[0];
            this.swStatus.set(`Зарегистрирован (${reg.active ? 'активен' : 'неактивен'})`);
            if (reg.active) {
              this.swStatus.update((value) => `${value} - версия: ${reg.active?.state}`);
            }
          } else {
            this.swStatus.set('Не зарегистрирован');
          }
        })
        .catch((error) => {
          this.swStatus.set(`Ошибка: ${error.message}`);
        });
    }
  }
}
