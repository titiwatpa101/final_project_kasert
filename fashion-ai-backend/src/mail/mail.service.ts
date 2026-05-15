import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT),
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  async sendResetPassword(toEmail: string, resetLink: string, name: string) {
    try {
      await this.transporter.sendMail({
        from: '"AI Fashion" <no-reply@aifashion.com>',
        to: toEmail,
        subject: 'Reset Password — AI Fashion',
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#050506;color:#fff;padding:40px;border-radius:24px;">
            <h1 style="font-size:28px;font-weight:900;text-transform:uppercase;font-style:italic;margin:0 0 8px;">AI Fashion</h1>
            <p style="color:#6366f1;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;margin:0 0 32px;">Fashion Intelligence</p>
            <p style="color:#a3a3a3;margin:0 0 8px;">สวัสดีครับคุณ <strong style="color:#fff;">${name}</strong></p>
            <p style="color:#a3a3a3;margin:0 0 32px;">กดปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่ได้เลยครับ</p>
            <a href="${resetLink}"
               style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:16px 32px;border-radius:16px;font-weight:900;font-size:13px;text-transform:uppercase;letter-spacing:0.1em;">
              Reset Password
            </a>
            <p style="color:#525252;font-size:12px;margin:32px 0 0;">
              Link หมดอายุใน <strong style="color:#a3a3a3;">15 นาที</strong><br/>
              ถ้าไม่ได้ขอ reset ไม่ต้องทำอะไรครับ
            </p>
          </div>
        `,
      });
      this.logger.log(`Reset email sent to ${toEmail}`);
    } catch (err) {
      this.logger.error(`Failed to send email: ${err.message}`);
      throw new Error('ส่ง email ไม่สำเร็จ กรุณาลองใหม่');
    }
  }
}
