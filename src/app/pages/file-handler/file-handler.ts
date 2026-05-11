import { Component } from '@angular/core';
import { LaunchParams } from '../../types/launch-queue';

@Component({
  selector: 'app-file-handler',
  imports: [],
  templateUrl: './file-handler.html',
  styleUrl: './file-handler.css',
})
export class FileHandler {
  files: {
    name: string;
    type: string;
    size: number;
    text?: string;
  }[] = [];

  async ngOnInit() {
    await this.readLaunchFiles();
  }

  private async readLaunchFiles() {
    if (!('launchQueue' in window)) {
      console.warn('File Handling API не поддерживается');
      return;
    }

    window.launchQueue.setConsumer(async (launchParams: LaunchParams) => {
      if (!launchParams.files?.length) {
        return;
      }

      for (const handle of launchParams.files) {
        const file = await handle.getFile();

        const item = {
          name: file.name,
          type: file.type,
          size: file.size,
          text: '',
        };

        // Читаем текстовые файлы
        if (file.type.startsWith('text/')) {
          item.text = await file.text();
        }

        this.files.push(item);
      }
    });
  }
}
