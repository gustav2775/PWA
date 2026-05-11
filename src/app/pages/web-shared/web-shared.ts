import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-web-shared',
  imports: [FormsModule],
  templateUrl: './web-shared.html',
  styleUrl: './web-shared.css',
})
export class WebShared {
  title = 'Моё PWA';
  text = 'Смотри что я сделал!';
  url = 'https://example.com';

  status = '';
  files: File[] = [];

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files) return;

    this.files = Array.from(input.files);
  }

  async share() {
    try {
      if (!navigator.share) {
        this.status = 'Web Share API не поддерживается';
        return;
      }

      const data: ShareData = {
        title: this.title,
        text: this.text,
        url: this.url,
        files: this.files
      };

      if (navigator.canShare?.(data)) {
        await navigator.share(data);
        this.status = 'Успешно отправлено';
      } else {
        this.status = 'Данные не поддерживаются для шаринга';
      }
    } catch (err) {
      this.status = 'Шеринг отменён или ошибка';
    }
  }
}
