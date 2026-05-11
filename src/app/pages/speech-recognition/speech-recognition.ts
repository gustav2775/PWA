import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-speech-recognition',
  imports: [],
  templateUrl: './speech-recognition.html',
  styleUrl: './speech-recognition.css',
})
export class SpeechRecord {
  private speechRecord: SpeechRecognition | null = null;

  readonly isListening = signal(false);
  readonly finalText = signal('');
  readonly interimText = signal('');
  readonly errorMessage = signal('');

  readonly isSupported = computed(() => {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  });

  constructor() {
    this.initspeechRecord();
  }

  private initspeechRecord(): void {
    const SpeechspeechRecordApi = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechspeechRecordApi) {
      return;
    }

    this.speechRecord = new SpeechspeechRecordApi();

    this.speechRecord.lang = 'ru-RU';
    this.speechRecord.continuous = true;
    this.speechRecord.interimResults = true;
    this.speechRecord.maxAlternatives = 1;

    this.speechRecord.onstart = () => {
      this.isListening.set(true);
      this.errorMessage.set('');
    };

    this.speechRecord.onend = () => {
      this.isListening.set(false);
    };

    this.speechRecord.onerror = (event: SpeechRecognitionErrorEvent) => {
      this.errorMessage.set(`Ошибка: ${event.error}`);
    };

    this.speechRecord.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        this.finalText.update((value) => value + finalTranscript);
      }

      this.interimText.set(interimTranscript);
    };
  }

  startRecognition(): void {
    if (!this.speechRecord) {
      return;
    }

    this.finalText.set('');
    this.interimText.set('');
    this.errorMessage.set('');

    this.speechRecord.start();
  }

  stopRecognition(): void {
    this.speechRecord?.stop();
  }
}
