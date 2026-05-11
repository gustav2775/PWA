import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, ViewChild } from '@angular/core';

declare global {
  interface Window {
    BarcodeDetector: typeof BarcodeDetector;
    FaceDetector: typeof FaceDetector;
  }
}

type BarcodeFormat =
  | 'aztec'
  | 'code_128'
  | 'code_39'
  | 'code_93'
  | 'codabar'
  | 'data_matrix'
  | 'ean_13'
  | 'ean_8'
  | 'itf'
  | 'pdf417'
  | 'qr_code'
  | 'upc_a'
  | 'upc_e';

interface DetectedBarcode {
  boundingBox: DOMRectReadOnly;
  cornerPoints: { x: number; y: number }[];
  format: BarcodeFormat;
  rawValue: string;
}

declare class BarcodeDetector {
  constructor(options?: { formats?: BarcodeFormat[] });

  detect(image: ImageBitmapSource): Promise<DetectedBarcode[]>;

  static getSupportedFormats(): Promise<BarcodeFormat[]>;
}

interface FaceDetection {
  boundingBox: DOMRectReadOnly;
}

declare class FaceDetector {
  constructor(options?: { fastMode?: boolean; maxDetectedFaces?: number });

  detect(image: ImageBitmapSource): Promise<FaceDetection[]>;
}

@Component({
  selector: 'app-barcode-and-face-detector',
  imports: [DecimalPipe],
  templateUrl: './barcode-and-face-detector.html',
  styleUrl: './barcode-and-face-detector.css',
})
export class BarcodeAndFaceDetector {
  @ViewChild('video', { static: false })
  videoRef!: ElementRef<HTMLVideoElement>;

  stream: MediaStream | null = null;

  barcodes: DetectedBarcode[] = [];
  faces: FaceDetection[] = [];

  barcodeSupported = 'BarcodeDetector' in window;

  faceSupported = 'FaceDetector' in window;

  async startCamera() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
        },
      });

      this.videoRef.nativeElement.srcObject = this.stream;
    } catch (error) {
      console.error(error);
    }
  }

  stopCamera() {
    this.stream?.getTracks().forEach((track) => track.stop());

    this.stream = null;
  }

  async detectBarcodes() {
    if (!this.barcodeSupported) {
      return;
    }

    try {
      const detector = new BarcodeDetector({
        formats: ['qr_code', 'ean_13', 'code_128'],
      });

      const results = await detector.detect(this.videoRef.nativeElement);

      this.barcodes = results;
    } catch (error) {
      console.error(error);
    }
  }

  async detectFaces() {
    if (!this.faceSupported) {
      return;
    }

    try {
      const detector = new FaceDetector({
        fastMode: true,
        maxDetectedFaces: 10,
      });

      const results = await detector.detect(this.videoRef.nativeElement);

      this.faces = results;
    } catch (error) {
      console.error(error);
    }
  }
}
