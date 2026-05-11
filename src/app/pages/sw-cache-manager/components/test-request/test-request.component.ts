import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NetworkCacheService } from '../../../../services/network-cache.service';

@Component({
  selector: 'app-test-request',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './test-request.component.html',
  styleUrls: ['./test-request.component.css'],
})
export class TestRequestComponent {
  private cacheService = inject(NetworkCacheService);

  swEnabled = 'serviceWorker' in navigator;
  testResponse: string | null = null;
  testEndpoint = '/api/test';

  makeTestRequest(): void {
    this.testResponse = 'Отправляю запрос...';

    this.cacheService
      .testApiRequest(this.testEndpoint)
      .then((response) => {
        const status = `Status: ${response.status} ${response.statusText}`;
        const headers = `Content-Type: ${response.headers.get('content-type')}`;
        this.testResponse = `${status}\n${headers}\n\nОтвет будет закэширован согласно стратегиям Service Worker.`;
      })
      .catch((error) => {
        this.testResponse = `Ошибка: ${error.message}`;
      });
  }
}
