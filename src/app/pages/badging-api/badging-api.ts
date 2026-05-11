import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-badging-api',
  imports: [],
  templateUrl: './badging-api.html',
  styleUrl: './badging-api.css',
})
export class BadgingAPI {
  readonly isSupported = signal('setAppBadge' in navigator);

  async setBadgeCount(count: number): Promise<void> {
    try {
      await navigator.setAppBadge(count);
    } catch (error) {
      console.error(error);
    }
  }

  async clearBadge(): Promise<void> {
    try {
      await navigator.clearAppBadge();

    } catch (error) {
      console.error(error);
    }
  }
}
