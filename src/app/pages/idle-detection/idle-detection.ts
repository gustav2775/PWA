import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
type UserState = 'active' | 'idle';

type ScreenState = 'locked' | 'unlocked';

interface IdleLog {
  time: string;
  userState: UserState;
  screenState: ScreenState;
}

declare global {
  interface Window {
    IdleDetector: typeof IdleDetector;
  }

  interface IdleDetector extends EventTarget {
    readonly userState: UserState;
    readonly screenState: ScreenState;

    start(options?: { threshold: number; signal?: AbortSignal }): Promise<void>;
  }

  interface IdleDetectorConstructor {
    new (): IdleDetector;

    requestPermission(): Promise<'granted' | 'denied'>;
  }

  const IdleDetector: IdleDetectorConstructor;
}

@Component({
  selector: 'app-idle-detection',
  imports: [],
  templateUrl: './idle-detection.html',
  styleUrl: './idle-detection.css',
})
export class IdleDetection implements OnInit, OnDestroy {
  private cdr = inject(ChangeDetectorRef);
  isSupported = 'IdleDetector' in window;

  detector: IdleDetector | null = null;

  isStarted = false;

  userState: UserState = 'active';

  screenState: ScreenState = 'locked';

  logs: IdleLog[] = [];

  ngOnInit(): void {
    console.log('Idle Detection component initialized');
  }

  async startDetection(): Promise<void> {
    if (!this.isSupported) {
      alert('Idle Detection API не поддерживается');
      return;
    }

    try {
      const permission = await IdleDetector.requestPermission();

      if (permission !== 'granted') {
        alert('Доступ не предоставлен');
        return;
      }

      this.detector = new IdleDetector();

      await this.detector.start({
        threshold: 60_000,
      });

      this.isStarted = true;

      this.userState = this.detector.userState;
      this.screenState = this.detector.screenState;

      this.addLog();

      this.detector.addEventListener('change', () => {
        if (!this.detector) {
          return;
        }

        this.userState = this.detector.userState;
        this.screenState = this.detector.screenState;

        this.cdr.markForCheck();
        this.addLog();
      });
      this.cdr.markForCheck();
    } catch (error) {
      console.error(error);
    }
  }

  stopDetection(): void {
    this.detector = null;
    this.isStarted = false;
  }

  addLog(): void {
    this.logs.unshift({
      time: new Date().toLocaleTimeString(),
      userState: this.userState,
      screenState: this.screenState,
    });
  }

  ngOnDestroy(): void {
    this.stopDetection();
  }
}
