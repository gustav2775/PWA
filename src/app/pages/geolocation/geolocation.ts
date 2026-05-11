import { ChangeDetectorRef, Component, inject, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-geolocation',
  imports: [],
  templateUrl: './geolocation.html',
  styleUrl: './geolocation.css',
})
export class Geolocation implements OnDestroy {
  private cdr = inject(ChangeDetectorRef);
  latitude: number | null = null;
  longitude: number | null = null;
  accuracy: number | null = null;
  error: string | null = null;

  private watchId: number | null = null;

  getCurrentLocation(): void {
    if (!navigator.geolocation) {
      this.error = 'Geolocation не поддерживается';
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.setPosition(position);
        this.cdr.markForCheck();
      },
      (err) => {
        this.error = err.message;
        this.cdr.markForCheck();
      }
    );
  }

  startTracking(): void {
    if (!navigator.geolocation) return;

    this.watchId = navigator.geolocation.watchPosition(
      (position) => this.setPosition(position),
      (err) => (this.error = err.message),
      {
        enableHighAccuracy: true,
      },
    );
  }

  stopTracking(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  private setPosition(position: GeolocationPosition): void {
    this.latitude = position.coords.latitude;
    this.longitude = position.coords.longitude;
    this.accuracy = position.coords.accuracy;
    this.error = null;
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.stopTracking();
  }
}
