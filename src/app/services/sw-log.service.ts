import { Injectable, signal } from '@angular/core';

export interface SwLogEntry {
  timestamp: string;
  message: string;
  level: 'log' | 'info' | 'warn' | 'error';
}

@Injectable({ providedIn: 'root' })
export class SwLogService {
  private readonly maxLogs = 100;
  readonly logs = signal<SwLogEntry[]>([]);

  constructor() {
    this.startListening();
  }

  private startListening(): void {
    if (!('serviceWorker' in navigator)) {
       const entry: SwLogEntry = {
          timestamp: new Date().toISOString(),
          message: 'Service Worker not supported',
          level: 'error',
        };

        this.appendLog(entry);
      return;
    }

    navigator.serviceWorker.addEventListener('message', (event) => {
      const data = event.data;

      if (!data || data.type !== 'SW_LOG') {
        const entry: SwLogEntry = {
          timestamp: data.timestamp ?? new Date().toISOString(),
          message: data.message ?? 'Empty service worker log message',
          level: data.level ?? 'warn',
        };

        this.appendLog(entry);
        return;
      }

      const entry: SwLogEntry = {
        timestamp: data.timestamp ?? new Date().toISOString(),
        message: data.message ?? 'Empty service worker log message',
        level: data.level ?? 'log',
      };

      this.appendLog(entry);
    });
  }

  clearLogs(): void {
    this.logs.set([]);
  }

  private appendLog(entry: SwLogEntry): void {
    const current = this.logs();
    const next = [entry, ...current].slice(0, this.maxLogs);
    this.logs.set(next);
  }
}
