import { Component, signal } from '@angular/core';

type NetworkStatus = {
  online: boolean;
  type: string;
  effectiveType: string;
  downlink: number;
  rtt: number;
  saveData: boolean;
};

interface NetworkInformation extends EventTarget {
  readonly downlink: number;
  readonly effectiveType: 'slow-2g' | '2g' | '3g' | '4g';
  readonly rtt: number;
  readonly saveData: boolean;
  readonly type?: string;

  addEventListener(type: 'change', listener: EventListenerOrEventListenerObject): void;

  removeEventListener(type: 'change', listener: EventListenerOrEventListenerObject): void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformation;
  mozConnection?: NetworkInformation;
  webkitConnection?: NetworkInformation;
}

@Component({
  selector: 'app-network-information',
  imports: [],
  templateUrl: './network-information.html',
  styleUrl: './network-information.css',
})
export class NetworkInformationComponent {
  protected readonly supported = signal(false);

  protected readonly network = signal<NetworkStatus>({
    online: navigator.onLine,
    type: 'unknown',
    effectiveType: 'unknown',
    downlink: 0,
    rtt: 0,
    saveData: false,
  });

  private connection?: NetworkInformation;

  protected readonly items = () => [
    {
      label: 'Connection type',
      value: this.network().type,
    },
    {
      label: 'Effective type',
      value: this.network().effectiveType,
    },
    {
      label: 'Downlink',
      value: `${this.network().downlink} Mbps`,
    },
    {
      label: 'RTT',
      value: `${this.network().rtt} ms`,
    },
    {
      label: 'Save-Data',
      value: this.network().saveData ? 'Enabled' : 'Disabled',
    },
  ];

  private readonly updateNetwork = () => {
    const nav = navigator as NavigatorWithConnection;

    const connection = nav.connection || nav.mozConnection || nav.webkitConnection;

    this.network.set({
      online: navigator.onLine,
      type: connection?.type ?? 'unknown',
      effectiveType: connection?.effectiveType ?? 'unknown',
      downlink: connection?.downlink ?? 0,
      rtt: connection?.rtt ?? 0,
      saveData: connection?.saveData ?? false,
    });
  };

  ngOnInit(): void {
    const nav = navigator as NavigatorWithConnection;

    this.connection = nav.connection || nav.mozConnection || nav.webkitConnection;

    this.supported.set(!!this.connection);

    this.updateNetwork();

    window.addEventListener('online', this.updateNetwork);
    window.addEventListener('offline', this.updateNetwork);

    this.connection?.addEventListener('change', this.updateNetwork);
  }

  ngOnDestroy(): void {
    window.removeEventListener('online', this.updateNetwork);

    window.removeEventListener('offline', this.updateNetwork);

    this.connection?.removeEventListener('change', this.updateNetwork);
  }
}
