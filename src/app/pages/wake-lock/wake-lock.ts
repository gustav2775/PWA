import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-wake-lock',
  imports: [],
  templateUrl: './wake-lock.html',
  styleUrl: './wake-lock.css',
})
export class WakeLock {
  private readonly destroyRef = inject(DestroyRef);

  readonly isSupported = signal<boolean>('wakeLock' in navigator);
  readonly isActive = signal(false);
  readonly events = signal<string[]>([]);

  private wakeLockSentinel: WakeLockSentinel | null = null;

  constructor() {
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.destroyRef.onDestroy(() => {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);

      this.disableWakeLock();
    });
  }

  async enableWakeLock(): Promise<void> {
    if (!this.isSupported()) {
      return;
    }

    try {
      this.wakeLockSentinel = await navigator.wakeLock.request('screen');

      this.isActive.set(true);

      this.addEvent('Wake Lock включен');

      this.wakeLockSentinel.addEventListener('release', () => {
        this.isActive.set(false);
        this.addEvent('Wake Lock автоматически освобождён');
      });
    } catch (error) {
      console.error(error);

      this.addEvent(`Ошибка: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`);
    }
  }

  async disableWakeLock(): Promise<void> {
    if (!this.wakeLockSentinel) {
      return;
    }

    await this.wakeLockSentinel.release();

    this.wakeLockSentinel = null;

    this.isActive.set(false);

    this.addEvent('Wake Lock отключён');
  }

  private handleVisibilityChange = async (): Promise<void> => {
    if (document.visibilityState === 'visible' && this.isActive()) {
      this.addEvent('Страница снова активна. Повторное включение Wake Lock');

      await this.enableWakeLock();
    }
  };

  private addEvent(message: string): void {
    const time = new Date().toLocaleTimeString();

    this.events.update((events) => [`[${time}] ${message}`, ...events]);
  }
}
