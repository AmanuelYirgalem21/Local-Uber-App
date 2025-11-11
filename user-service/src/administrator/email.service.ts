import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface SendEmailOptions {
  email: string;
  subject: string;
  message?: string;
  html?: string;
}

@Injectable()
export class EmailService {
  private transporter;

  constructor(private config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.config.get<string>('GMAIL_USER'),
        pass: this.config.get<string>('GMAIL_PASS'),
      },
    });
  }

  async sendEmail(options: SendEmailOptions) {
    const mailOptions = {
      from: `Your App <${this.config.get<string>('GMAIL_USER')}>`,
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html,
    };

    await this.transporter.sendMail(mailOptions);
  }
}
