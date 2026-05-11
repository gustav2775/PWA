import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-internet-connection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-internet-connection.component.html',
  styleUrls: ['./status-internet-connection.component.css'],
})
export class StatusInternetConnectionComponent implements OnInit, OnDestroy {
  networkOnline = signal(navigator.onLine);

  private onlineListener = () => this.checkNetworkStatus();
  private offlineListener = () => this.setNetworkStatus(false);
  private statusCheckInterval?: number;

  constructor() {}

  ngOnInit(): void {
    window.addEventListener('online', this.onlineListener);
    window.addEventListener('offline', this.offlineListener);

    this.checkNetworkStatus();
    // Проверяем статус каждые 30 секунд
    this.statusCheckInterval = window.setInterval(() => this.checkNetworkStatus(), 30000);
  }

  ngOnDestroy(): void {
    window.removeEventListener('online', this.onlineListener);
    window.removeEventListener('offline', this.offlineListener);
    if (this.statusCheckInterval) {
      clearInterval(this.statusCheckInterval);
    }
  }

  setNetworkStatus(status: boolean): void {
    this.networkOnline.set(status);
  }

  private async checkNetworkStatus(): Promise<void> {
    if (!navigator.onLine) {
      this.networkOnline.set(false);
      return;
    }

    this.networkOnline.set(await this.verifyNetworkStatus());
  }

  private async verifyNetworkStatus(): Promise<boolean> {
    try {
      const response = await fetch(`https://yandex.ru/internet`, {
        cache: 'no-store',
        mode: 'no-cors',
      });
      return response.ok || response.type === 'opaque';
    } catch {
      return false;
    }
  }
}
