import { Component, computed, signal } from '@angular/core';

type PermissionItem = {
  name: string;
  title: string;
  state: 'granted' | 'denied' | 'prompt' | 'unknown' | 'default';
};

@Component({
  selector: 'app-custom-permissions',
  imports: [],
  templateUrl: './custom-permitions.html',
  styleUrl: './custom-permitions.css',
})
export class CustomPermissions {
  permissions = signal<PermissionItem[]>([
    {
      name: 'notifications',
      title: 'Уведомления',
      state: 'unknown',
    },
    {
      name: 'geolocation',
      title: 'Геолокация',
      state: 'unknown',
    },
    {
      name: 'camera',
      title: 'Камера',
      state: 'unknown',
    },
  ]);

  grantedCount = computed(() => this.permissions().filter((x) => x.state === 'granted').length);

  async ngOnInit() {
    await this.loadPermissions();
  }

  async loadPermissions() {
    const updated: PermissionItem[] = await Promise.all(
      this.permissions().map(async (item) => {
        try {
          const result = await navigator.permissions.query({
            name: item.name as PermissionName,
          });

          result.onchange = () => {
            this.updatePermission(item.name, result.state);
          };

          return {
            ...item,
            state: result.state,
          };
        } catch {
          return {
            ...item,
            state: 'unknown',
          };
        }
      }),
    );

    this.permissions.set(updated);
  }

  async requestPermission(name: string) {
    switch (name) {
      case 'notifications':
        const result = await Notification.requestPermission();

        this.updatePermission(name, result);
        break;

      case 'geolocation':
        navigator.geolocation.getCurrentPosition(
          () => this.updatePermission(name, 'granted'),
          () => this.updatePermission(name, 'denied'),
          
        );
        break;

      case 'camera':
        try {
          await navigator.mediaDevices.getUserMedia({
            video: true,
          });

          this.updatePermission(name, 'granted');
        } catch {
          this.updatePermission(name, 'denied');
        }

        break;
    }
  }

  updatePermission(name: string, state: PermissionItem['state']) {
    this.permissions.update((items) =>
      items.map((item) => (item.name === name ? { ...item, state } : item)),
    );
  }

  trackByName(index: number, item: PermissionItem) {
    return item.name;
  }
}
