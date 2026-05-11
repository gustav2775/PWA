import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NetworkCacheService } from '../../services/network-cache.service';
import { StatusInternetConnectionComponent } from './components/status-internet-connection/status-internet-connection.component';
import { StatusServiceWorkerComponent } from './components/status-service-worker/status-service-worker.component';
import { CacheResourceListComponent } from './components/cache-resource-list/cache-resource-list.component';
import { TestRequestComponent } from './components/test-request/test-request.component';
import { SwLogComponent } from './components/sw-log/sw-log.component';

@Component({
  selector: 'app-cache-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    StatusInternetConnectionComponent,
    StatusServiceWorkerComponent,
    CacheResourceListComponent,
    TestRequestComponent,
    SwLogComponent
  ],
  templateUrl: './cache-management.component.html',
  styleUrls: ['./cache-management.component.css'],
})
export class CacheManagementComponent implements OnInit {
  private cacheService = inject(NetworkCacheService);

  swEnabled = 'serviceWorker' in navigator;

  readonly updateNotification = this.cacheService.updateNotification;

  isClearing = false;
  testResponse: string | null = null;
  testEndpoint = '/api/test';

  ngOnInit(): void {
    if (this.swEnabled) {
      this.refreshCacheInfo();

      // Периодически обновляем информацию о кэше
      setInterval(() => this.refreshCacheInfo(), 30000); // 5 минут
    }
  }

  refreshCacheInfo(): void {
    this.cacheService.getCacheInfo();
  }

  clearAllCaches(): void {
    this.isClearing = true;
    this.cacheService
      .clearCache()
      .then(() => {
        this.isClearing = false;
        this.refreshCacheInfo();
      })
      .catch((error) => {
        this.isClearing = false;
        alert(`Ошибка: ${error.message}`);
      });
  }
}
