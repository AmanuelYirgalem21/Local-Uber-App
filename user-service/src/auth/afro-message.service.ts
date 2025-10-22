import { Injectable } from '@nestjs/common';
import axios from 'axios';

interface AfroMessageResponse {
  acknowledge: 'success' | 'error';
  response?: any;
}

@Injectable()
export class AfroMessageService {
  private readonly baseUrl = 'https://api.afromessage.com/api/send';
  private readonly token = process.env.AFRO_MESSAGE_TOKEN; // YOUR_TOKEN
  private readonly identifierId = process.env.AFRO_IDENTIFIER_ID; // YOUR_IDENTIFIER_ID
  private readonly senderName = process.env.AFRO_SENDER_NAME; // YOUR_SENDER_NAME

  constructor() {}

  async sendSms(
    phoneNumber: string,
    message: string,
    callbackUrl = '',
  ): Promise<any> {
    // Build URL with query parameters (like Python string formatting)
    const url = `${this.baseUrl}?from=${encodeURIComponent(this.identifierId)}&sender=${encodeURIComponent(this.senderName)}&to=${encodeURIComponent(phoneNumber)}&message=${encodeURIComponent(message)}&callback=${encodeURIComponent(callbackUrl)}`;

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
