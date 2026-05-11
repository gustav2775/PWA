import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';

@Component({
  selector: 'app-web-authentication',
  imports: [DatePipe],
  templateUrl: './web-authentication.html',
  styleUrl: './web-authentication.css',
})
export class WebAuthentication {
  private cdr = inject(ChangeDetectorRef);

  credentialId: string | null = null;
  isAuthenticated = false;
  lastLoginTime: Date | null = null;

  async register() {
    try {
      const publicKey: PublicKeyCredentialCreationOptions = {
        rp: { name: 'My PWA App' },
        user: {
          id: this.randomBuffer(16),
          name: 'testuser@localhost',
          displayName: 'Test User',
        },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
        attestation: 'none',
        challenge: this.randomBuffer(32),
      };

      const credential = (await navigator.credentials.create({ publicKey })) as PublicKeyCredential;
      this.credentialId = this.toBase64(credential.rawId);

      this.cdr.markForCheck();
    } catch (err) {
      console.error('Registration error', err);
    }
  }

  async login() {
    try {
      const publicKey: PublicKeyCredentialRequestOptions = {
        challenge: this.randomBuffer(32),
        allowCredentials: this.credentialId
          ? [
              {
                id: this.base64ToArrayBuffer(this.credentialId),
                type: 'public-key',
                transports: ['internal'], // важно для Touch ID / Face ID
              },
            ]
          : [],
        userVerification: 'required',
        timeout: 60000,
      };

      await navigator.credentials.get({ publicKey });

      this.isAuthenticated = true;
      this.lastLoginTime = new Date();

      this.cdr.markForCheck();
    } catch (err) {
      this.isAuthenticated = false;
      console.error('Login error', err);
    }
  }

  logout() {
    this.isAuthenticated = false;
    this.lastLoginTime = null;
  }

  private randomBuffer(len: number): ArrayBuffer {
    return crypto.getRandomValues(new Uint8Array(len)).buffer;
  }

  private toBase64(buffer: ArrayBuffer): string {
    return btoa(String.fromCharCode(...new Uint8Array(buffer)));
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer;
  }
}
