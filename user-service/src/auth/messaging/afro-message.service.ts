import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

interface AfroMessageSendResponse {
  acknowledge: 'success' | 'error';
  response: {
    status: string;
    message_id?: string;
    message?: string;
    to?: string;
    errors?: string[];
  };
}

@Injectable()
export class AfroMessageService {
  private readonly baseUrl = 'https://api.afromessage.com/api/send';
  private readonly token: string;
  private readonly from: string;
  // private readonly sender: string;
  private readonly callback?: string;

  constructor(private readonly config: ConfigService) {
    this.token = this.config.get<string>('AFRO_MESSAGE_TOKEN', '');
    this.from = this.config.get<string>('AFRO_IDENTIFIER_ID', '');
    // this.sender = this.config.get<string>('AFRO_MESSAGE_SENDER', 'MACH-TAXI');
    if (!this.token || !this.from) {
      throw new Error(
        'Missing required AfroMessage environment variables: AFRO_MESSAGE_TOKEN or AFRO_MESSAGE_IDENTIFIER_ID',
      );
    }
  }


  async sendVerficationCode(phoneNumber: string, code: string): Promise<AfroMessageSendResponse['response']> {
    const message = `Your Mach-Taxi verification code is: ${code}`;

      const response = await axios.post<AfroMessageSendResponse>(
        this.baseUrl,
        {
          from: this.from,
          // sender: this.sender,
          to: phoneNumber,
          message,
        },
        {
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
          },
        },
      );
      
      const data = response.data;
      if (response.status === 200) {
        const data = response.data;
        if (data.acknowledge === 'success' && data.response) {
          console.log('AfroMessage sent successfully:', data.response);
          return data.response
        } else {
          console.error('AfroMessage API error:', data.response.errors);
          throw new Error(
            data.response?.errors?.join(', ') || 'AfroMessage API error'
          )
        }
      } else {
        throw new Error(
          `HTTP error ${response.status}: ${response.statusText}`,
        );
      }
      
  }
}

