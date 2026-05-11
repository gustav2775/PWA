import { FileHandler } from './pages/file-handler/file-handler';
import { Routes } from '@angular/router';
import { CacheManagementComponent } from './pages/sw-cache-manager/cache-management.component';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'ws-cache',
    component: CacheManagementComponent,
  },
  {
    path: 'file-system-api',
    loadComponent: () =>
      import('./pages/file-system-api/file-system-api').then((m) => m.FileSystemApi),
  },
  {
    path: 'web-usb-api',
    loadComponent: () => import('./pages/web-usb-api/web-usb-api').then((m) => m.WebUsbApi),
  },
  {
    path: 'web-blutooth-api',
    loadComponent: () =>
      import('./pages/web-bluetooth-api/web-bluetooth-api').then((m) => m.WebBluetoothApi),
  },
  {
    path: 'contact-picker-api',
    loadComponent: () =>
      import('./pages/contact-picker-api/contact-picker-api').then((m) => m.ContactPickerApi),
  },
  {
    path: 'web-authentication-api',
    loadComponent: () =>
      import('./pages/web-authentication/web-authentication').then((m) => m.WebAuthentication),
  },
  {
    path: 'web-shared-api',
    loadComponent: () => import('./pages/web-shared/web-shared').then((m) => m.WebShared),
  },
  {
    path: 'geolocation-api',
    loadComponent: () => import('./pages/geolocation/geolocation').then((m) => m.Geolocation),
  },
  {
    path: 'barcode-and-face-detector',
    loadComponent: () =>
      import('./pages/barcode-and-face-detector/barcode-and-face-detector').then(
        (m) => m.BarcodeAndFaceDetector,
      ),
  },
  {
    path: 'idle-detection',
    loadComponent: () =>
      import('./pages/idle-detection/idle-detection').then((m) => m.IdleDetection),
  },
  {
    path: 'wake-lock',
    loadComponent: () => import('./pages/wake-lock/wake-lock').then((m) => m.WakeLock),
  },
  {
    path: 'custom-permissions',
    loadComponent: () =>
      import('./pages/custom-permissions/custom-permitions').then((m) => m.CustomPermissions),
  },
  {
    path: 'network-info',
    loadComponent: () =>
      import('./pages/network-information/network-information').then(
        (m) => m.NetworkInformationComponent,
      ),
  },
  {
    path: 'file-handler',
    loadComponent: () => import('./pages/file-handler/file-handler').then((m) => m.FileHandler),
  },
  {
    path: 'payment',
    loadComponent: () =>
      import('./pages/payment-request-api/payment-request-api').then((m) => m.PaymentRequestAPI),
  },
  {
    path: 'speech-recognition',
    loadComponent: () =>
      import('./pages/speech-recognition/speech-recognition').then((m) => m.SpeechRecord),
  },
  {
    path: 'declarative-web-push',
    loadComponent: () =>
      import('./pages/declarative-web-push/declarative-web-push').then((m) => m.DeclarativeWebPush),
  },
  {
    path: 'badging-api',
    loadComponent: () => import('./pages/badging-api/badging-api').then((m) => m.BadgingAPI),
  },
];
