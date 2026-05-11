import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

type FileEntry = {
  name: string;
  handle: FileSystemFileHandle;
};

@Component({
  selector: 'app-file-system-api',
  imports: [FormsModule],
  templateUrl: './file-system-api.html',
  styleUrl: './file-system-api.css',
})
export class FileSystemApi {
  private cdr = inject(ChangeDetectorRef);

  dirHandle!: any | null;

  files: FileEntry[] = [];

  currentFileHandle!: FileSystemFileHandle | null;
  currentFileName = '';
  content = '';

  async openFolder() {
    this.dirHandle = await (window as any).showDirectoryPicker();
    this.files = [];
    const entries = this.dirHandle?.entries();

    for await (const [name, handel] of entries ?? []) {
      console.log(name);

      if (handel.kind === 'file') {
        this.files.push({
          name: handel.name,
          handle: handel as FileSystemFileHandle,
        });
      }
    }
    this.cdr.markForCheck();
  }

  async openFile(file: FileEntry) {
    this.currentFileHandle = file.handle;
    this.currentFileName = file.name;

    const fileData = await file.handle.getFile();
    this.content = await fileData.text();
  }

  async saveFile() {
    if (!this.currentFileHandle) return;

    const writable = await this.currentFileHandle.createWritable();
    await writable.write(this.content);
    await writable.close();
  }

  // 4. CREATE NEW FILE IN FOLDER
  async createFile() {
    if (!this.dirHandle) return;

    const name = prompt('File name');
    if (!name) return;

    const fileHandle = await this.dirHandle.getFileHandle(name, {
      create: true,
    });

    const writable = await fileHandle.createWritable();
    await writable.write('');
    await writable.close();

    this.files.push({
      name,
      handle: fileHandle,
    });
  }
}
