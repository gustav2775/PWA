import { Component } from '@angular/core';

@Component({
  selector: 'app-web-bluetooth-api',
  imports: [],
  templateUrl: './web-bluetooth-api.html',
  styleUrl: './web-bluetooth-api.css',
})
export class WebBluetoothApi {
  private ledCharacteristic: BluetoothRemoteGATTCharacteristic | null = null;
  private device: BluetoothDevice | null = null;
  poweredOn = false;

  ngOnInit() {
    navigator.bluetooth.addEventListener('availabilitychanged', (event) => {
      console.log('Bluetooth availability changed: ', event);
    });
  }

  async connect(): Promise<void> {
    try {
      console.log('Requesting Bluetooth Device...');

      this.device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [0xffe0, 0xffe5, 0xfff0, 0x1800, 0x1801, 0x180a],
      });

      console.log('> Found', this.device.name);

      if (!this.device.gatt) {
        throw new Error('GATT not supported');
      }

      console.log('Connecting to GATT Server...');

      const server = await this.device.gatt.connect();

      console.log('Getting all services...');

      const services = await server.getPrimaryServices();

      for (const service of services) {
        console.log('SERVICE:', service.uuid);

        const characteristics = await service.getCharacteristics();
        console.log('CHARACTERISTICS:', characteristics);


        for (const characteristic of characteristics) {
          console.log('CHARACTERISTIC:', characteristic.uuid, characteristic.properties);

          this.ledCharacteristic = characteristic;
          if (
            (characteristic.properties.write || characteristic.properties.writeWithoutResponse)
          ) {
            console.log('Writable characteristic found:', characteristic.uuid);
          }
        }
      }
      this.poweredOn = true;

      this.device.addEventListener('gattserverdisconnected', () => {
        console.log('Device disconnected');
      });
    } catch (error) {
      console.error('Error: !', error);
    }
  }

  powerOn() {
    let data = new Uint8Array([0xcc, 0x23, 0x33]);
    return this.ledCharacteristic
      ?.writeValue(data)
      .then(() => {
        this.poweredOn = true;
      })
      .catch((err: any) => console.log('Error when powering on! ', err));
  }

  powerOff() {
    let data = new Uint8Array([0xcc, 0x24, 0x33]);

    return this.ledCharacteristic
      ?.writeValue(data)
      .then(() => {
        this.poweredOn = false;
      })
      .catch((err: any) => console.log('Error when switching off! ', err));
  }

  disconnect() {
    if (this.device?.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.ledCharacteristic = null;
    this.poweredOn = false;
  }
}
