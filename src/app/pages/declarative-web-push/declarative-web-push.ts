import { JsonPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { SwPush } from '@angular/service-worker';

@Component({
  selector: 'app-declarative-web-push',
  imports: [JsonPipe],
  templateUrl: './declarative-web-push.html',
  styleUrl: './declarative-web-push.css',
})
export class DeclarativeWebPush {
  private readonly swPush = inject(SwPush);

  readonly logs = signal<string[]>([]);
  readonly subscription = signal<PushSubscription | null>(null);

  /**
   * Генерируется на сервере
   */
  private readonly vapidKey = '';

  async requestPermission() {
    const permission = await Notification.requestPermission();

    this.addLog(`Разрешение: ${permission}`);
  }

  async subscribe() {
    try {
      if (!this.swPush.isEnabled) {
        this.addLog('Service Worker отключен');
        return;
      }

      const subscription = await this.swPush.requestSubscription({
        serverPublicKey: this.vapidKey,
      });

      this.subscription.set(subscription);

      this.addLog('Push subscription создан');

      /**
       * Отправляем subscription на backend
       */
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscription),
      });

      this.addLog('Subscription отправлен на сервер');
    } catch (error) {
      console.error(error);
      this.addLog(`Ошибка: ${error}`);
    }
  }

  private addLog(message: string) {
    this.logs.update((logs) => [`${new Date().toLocaleTimeString()} — ${message}`, ...logs]);
  }
}
