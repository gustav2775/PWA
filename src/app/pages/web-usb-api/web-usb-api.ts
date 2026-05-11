import { Component } from '@angular/core';

@Component({
  selector: 'app-web-usb-api',
  imports: [],
  templateUrl: './web-usb-api.html',
  styleUrl: './web-usb-api.css',
})
export class WebUsbApi {
  private device: USBDevice | null = null;

  ngOnInit() {
    navigator.usb.addEventListener('connect', (event) => {
      console.log('Устройство подключено: ', event.device.productName);
    });

    navigator.usb.addEventListener('disconnect', (event) => {
      console.log('Устройство отключено: ', event.device.productName);
    });
  }

  async connect() {
    try {
      this.device = await navigator.usb.requestDevice({ filters: [] });

      console.log('Connecting to USB Device...', this.device);

      await this.device.open();

      if (this.device.configuration === null) {
        await this.device.selectConfiguration(1); // Выбор первой конфигурации
      }

      await this.device.claimInterface(0); // Запрос интерфейса для связи

      console.log('All ready!');
    } catch (error) {
      console.error('Error!', error);
      await this.device?.close();
    }
  }

  async disconnect() {
    try {
      if (this.device?.opened) {
        await this.device.close();
      }

      console.log('USB устройство отключено');
    } catch (error) {
      console.error(error);
    }
  }
}
