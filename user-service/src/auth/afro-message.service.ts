import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

interface AfroMessageResponse {
  acknowledge: 'success' | 'error';
  response?: any;
}

@Injectable()
export class AfroMessageService {
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly identifierId: string;
  private readonly senderName: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = 'https://api.afromessage.com/api/send';
    this.token = this.config.get<string>('AFRO_MESSAGE_TOKEN', '');
    this.identifierId = this.config.get<string>('AFRO_IDENTIFIER_ID', '');
    this.senderName = this.config.get<string>('AFRO_SENDER_NAME', '');

    if (!this.token || !this.identifierId || !this.senderName) {
      throw new Error('Missing required AfroMessage environment variables.');
    }
  }

  async sendSms(
    phoneNumber: string,
    message: string,
    callbackUrl = '',
  ): Promise<any> {
    // Build URL with query parameters (like Python string formatting)
    // const url = `${this.baseUrl}?from=${encodeURIComponent(this.identifierId)}&sender=${encodeURIComponent(this.senderName)}&to=${encodeURIComponent(phoneNumber)}&message=${encodeURIComponent(message)}&callback=${encodeURIComponent(callbackUrl)}`;

    const url = 'https://api.afromessage.com/api/send?from=&sender=&to=%2B2514426078&message=1234&callback=&template=0'

    try {
      // Make GET request
      const response = await axios.get<AfroMessageResponse>(url, {
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
      });

      // Check HTTP response and API acknowledge
      if (response.status === 200) {
        if (response.data.acknowledge === 'success') {
          return response.data.response; // contains message_id, status, etc.
        } else {
          throw new Error(
            `AfroMessage API error: ${JSON.stringify(response.data)}`,
          );
        }
      } else {
        throw new Error(
          `HTTP error ${response.status}: ${response.statusText}`,
        );
      }
    } catch (err) {
      console.error('AfroMessage request failed:', err.message);
      throw err;
    }
  }
}
