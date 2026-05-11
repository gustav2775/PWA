import { Component } from '@angular/core';

@Component({
  selector: 'app-contact-picker-api',
  imports: [],
  templateUrl: './contact-picker-api.html',
  styleUrl: './contact-picker-api.css',
})
export class ContactPickerApi {
  isSupported =
    typeof navigator !== 'undefined' &&
    'contacts' in navigator &&
    'select' in (navigator as any).contacts;

  contacts: any[] = [];

  async pickContacts() {
    if (!this.isSupported) return;

    try {
      const props = ['name', 'tel', 'email'];

      const selected = await (navigator as any).contacts.select(props, {
        multiple: true,
      });

      this.contacts = selected;
    } catch (err) {
      console.error('Ошибка выбора контактов:', err);
    }
  }
}
