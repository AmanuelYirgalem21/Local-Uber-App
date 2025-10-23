import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

interface TelegramVerificationResponse {
  ok: boolean;
  result?: {
    request_id: string;
    phone_number: string;
    delivery_status?: {
      status: 'sent' | 'delivered' | 'read' | 'expired' | 'revoked';
      updated_at: number;
    };
    verification_status?: {
      status: 'code_valid' | 'code_invalid' | 'code_max_attempts_exceeded' | 'expired';
      updated_at: number;
      code_entered?: string;
    };
    request_cost?: number;
    remaining_balance?: number;
    payload?: string;
  };
  error?: string;
}

@Injectable()
export class TelegramGatewayService {
  private readonly baseUrl = 'https://gatewayapi.telegram.org/sendVerificationMessage';
  private readonly token: string;

  constructor(private readonly config: ConfigService) {
    this.token = this.config.get<string>('TELEGRAM_TOKEN', '');
    if (!this.token) {
      throw new Error('Missing Telegram Gateway API token in environment variables.');
    }
  }

  async sendVerificationCode(
    phoneNumber: string,
    codeLength: number = 4,
    ttl: number = 60,
  ): Promise<TelegramVerificationResponse['result']> {

      const response = await axios.post<TelegramVerificationResponse>(
        this.baseUrl,
        {
          phone_number: phoneNumber,
          code_length: codeLength,
          ttl,
        },
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
        },
      );


    if (response.status === 200) {
      if (response.data.ok && response.data.result) {
        throw new Error(response.data.error || 'Telegram Gateway API error');

        console.log(response.data);
        return response.data.result;
      } else {
        throw new Error(response.data.error || 'Telegram Gateway API error');
      }
    } else {
      throw new Error(`HTTP error ${response.status}: ${response.statusText}`);
    }

  }
}
