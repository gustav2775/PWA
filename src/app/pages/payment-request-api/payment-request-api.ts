import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-payment-request-api',
  imports: [],
  templateUrl: './payment-request-api.html',
  styleUrl: './payment-request-api.css',
})
export class PaymentRequestAPI {
  readonly isSupported = signal('PaymentRequest' in window);

  readonly loading = signal(false);

  readonly result = signal<unknown>(null);
  readonly paymentResult = signal<{
    methodName: string;
    status: string;
    email?: string;
    phone?: string;
    name?: string;
    address?: string;
  } | null>(null);

  async pay() {
    try {
      this.loading.set(true);

      const request = new PaymentRequest(
        [
          {
            supportedMethods: 'https://google.com/pay',
            data: {
              environment: 'TEST',
              apiVersion: 2,
              apiVersionMinor: 0,
              merchantInfo: {
                merchantName: 'Demo Store',
              },
              allowedPaymentMethods: [
                {
                  type: 'CARD',
                  parameters: {
                    allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
                    allowedCardNetworks: ['VISA', 'MASTERCARD', 'MIR'],
                  },
                  tokenizationSpecification: {
                    type: 'PAYMENT_GATEWAY',
                    parameters: {
                      gateway: 'example',
                      gatewayMerchantId: 'exampleGatewayMerchantId',
                    },
                  },
                },
              ],
            },
          },
        ],
        {
          total: {
            label: 'Total',
            amount: {
              currency: 'EUR',
              value: '10.00',
            },
          },
        },
      );

      const response = await request.show();

      this.result.set({
        methodName: response.methodName,
        details: response.details,
      });

      await response.complete('success');
    } catch (error) {
      console.error(error);
    } finally {
      this.loading.set(false);
    }
  }
}
