import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

interface AfroMessageResponse {
  acknowledge: string;
  response: {
    status: string;
    message_id: string;
    message: string;
    to: string;
    code: string;
    verificationId: string;
    errors?: string[];

  };
}

@Injectable()
export class AfroMessageService {
  private readonly baseUrl = 'https://api.afromessage.com/api/challenge';
  private readonly token : string;
  // private readonly sender = process.env.AFRO_MESSAGE_SENDER || 'MACH-TAXI';
  private readonly from : string;
  
  constructor(private readonly config: ConfigService) {
    this.token = this.config.get<string>('AFRO_MESSAGE_TOKEN') || '';
    this.from = this.config.get<string>('AFRO_IDENTIFIER_ID') || '';

    if (!this.token || !this.from) {
      throw new Error('Missing required AfroMessage environment variables.');
    }
  }
  
  async sendVerficationCode(
    to: string,
    prefix: string = 'Your Mach-Taxi Meter verification code is:',
    postfix: string = '',
    ttl: number = 60,
    length: number = 4,
    type: number = 0,
  ) {
      const params = new URLSearchParams({
        from: this.from,
        // sender: this.sender,
        to,
        pr: prefix,
        ps: postfix,
        sb: '1',
        sa: '1',
        ttl: ttl.toString(),
        len: length.toString(),
        t: type.toString(),
      });

      const url = `${this.baseUrl}?${params.toString()}`;

      const headers = {
        Authorization: `Bearer ${this.token}`,
      };

      const result = await axios.get<AfroMessageResponse>(url, { headers });

      if (result.status === 200) {
        const data = result.data;

        if (data.acknowledge === 'success' && data.response) {
          return data.response
        
        } else {
          console.error('AfroMessage API error:', data.response.errors);
          throw new Error(
            data.response?.errors?.join(', ') || 'AfroMessage API error'
          )
        }
      } else {
        throw new Error(
          `HTTP error ${result.status}: ${result.statusText}`,
        );

      }
      
  }
}





















































































































































// import { Injectable } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import axios from 'axios';

// interface AfroMessageResponse {
//   acknowledge: 'success' | 'error';
//   response: {
//     status?: string;
//     message_id?: string;
//     message?: string;
//     to?: string;
//     errors?: string[];
//   };
// }

// @Injectable()
// export class AfroMessageService {
//   private readonly baseUrl: string;
//   private readonly token: string;
//   private readonly identifierId: string;
//   private readonly senderName: string;

//   constructor(private readonly config: ConfigService) {
//     this.baseUrl = 'https://api.afromessage.com/api/send';
//     this.token = this.config.get<string>('AFRO_MESSAGE_TOKEN', '');
//     this.identifierId = this.config.get<string>('AFRO_IDENTIFIER_ID', '');
//     // this.senderName = this.config.get<string>('AFRO_SENDER_NAME', '');

//     if (!this.token || !this.identifierId) {
//       throw new Error('Missing required AfroMessage environment variables.');
//     }
//   }


//   async sendSms( phoneNumber: string, message: string, callbackUrl = '', ): Promise<AfroMessageResponse['response']> 
//   {
//   console.log('AfroMessage debug:');
//   console.log('  Identifier ID:', this.identifierId);
//   console.log('  Sender Name:', this.senderName);
//   console.log('  Phone Number:', phoneNumber);
//   console.log('  Message:', message);
//   const url = `${this.baseUrl}?from=${encodeURIComponent(this.identifierId)}&sender=&to=${encodeURIComponent(
//     phoneNumber,
//   )}&message=${encodeURIComponent(message)}&callback=${encodeURIComponent(callbackUrl)}`;


//     // try {
//       const result = await axios.get<AfroMessageResponse>(url, {
//         headers: {
//           Authorization: `Bearer ${this.token}`,
//           'Content-Type': 'application/json',
//         },
//       });

//       if (result.status === 200) {
//         const data = result.data;

//         if (data.acknowledge === 'success') {
//           console.log('AfroMessage API success:', data.response);
//           return data.response;
//         } else {
//           console.error('AfroMessage API error:', data.response.errors);
//           throw new Error(
//             `AfroMessage API error: ${data.response.errors?.join(', ')}`,
//           );
//         }
//       } else {
//         throw new Error(
//           `HTTP error ${result.status}: ${result.statusText}`,
//         );
//       }
//     // } catch (err: any) {
//     //   console.error('AfroMessage request failed:', err.message);
//     //   throw err;
//     // }
//   }
// }
