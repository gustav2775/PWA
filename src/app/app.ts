import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NetworkCacheService } from './services/network-cache.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
  providers: [NetworkCacheService],
})
export class App {
  protected readonly menuItems = [
    { label: 'Home', link: '/' },
    { label: 'Cache Management', link: '/ws-cache' },
    { label: 'WebAuthentication', link: '/web-authentication-api' },
    { label: 'Web Bluetooth', link: '/web-blutooth-api' },
    { label: 'Contact Picker', link: '/contact-picker-api' },
    { label: 'Web Shared', link: '/web-shared-api' },
    { label: 'File System', link: '/file-system-api' },
    { label: 'WebUSB', link: '/web-usb-api' },
    { label: 'Geolocation', link: '/geolocation-api' },
    { label: 'Barcode and Face Detector', link: '/barcode-and-face-detector' },
    { label: 'Idle Detection', link: '/idle-detection' },
    { label: 'Wake Lock', link: '/wake-lock' },
    { label: 'Custom Permissions', link: '/custom-permissions' },
    { label: 'Network Information', link: '/network-info' },
    { label: 'File Handler', link: '/file-handler' },
    { label: 'Payment Request', link: '/payment' },
    { label: 'Speech Recognition', link: '/speech-recognition' },
    { label: 'Declarative web push', link: '/declarative-web-push' },
    { label: 'Badging api', link: '/badging-api' },
  ];

  constructor() {
    if ('windowControlsOverlay' in navigator) {
      console.log('supported');
    }
  }
}
