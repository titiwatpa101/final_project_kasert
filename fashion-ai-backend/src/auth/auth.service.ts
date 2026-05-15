import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { MailService } from '../mail/mail.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async register(email: string, password: string, name: string) {
    const existing = await this.userService.findByEmail(email);
    if (existing) throw new ConflictException('Email นี้ถูกใช้งานแล้ว');
    const hash = await bcrypt.hash(password, 10);
    const user = await this.userService.create({ email, password: hash, name });
    return this.signToken(user);
  }

  async login(email: string, password: string) {
    const user = await this.userService.findByEmail(email);
    if (!user || !user.password) {
      throw new UnauthorizedException('Email หรือ Password ไม่ถูกต้อง');
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      throw new UnauthorizedException('Email หรือ Password ไม่ถูกต้อง');
    
    return this.signToken(user);
  }

  async googleLogin(googleUser: any) {
    let user = await this.userService.findByEmail(googleUser.email);
    if (!user) {
      user = await this.userService.create({
        email: googleUser.email,
        name: googleUser.name,
        google_id: googleUser.googleId,
        avatar: googleUser.avatar,
        password: null,
      });
    }
    return this.signToken(user);
  }

  // ✅ ขอ reset password
  async forgotPassword(email: string) {
    const user = await this.userService.findByEmail(email);

    // ไม่บอกว่า email มีหรือไม่ (security)
    if (!user)
      return {
        message: 'ถ้า email นี้มีในระบบ เราจะส่ง link ให้ทาง email ครับ',
      };

    // สร้าง token แบบ random (ไม่ใช้ JWT เพื่อให้ใช้ได้ครั้งเดียว)
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 นาที

    user.reset_token = token;
    user.reset_token_expires = expires;
    await this.userService.save(user);

    const resetLink = `${process.env.FRONTEND_URL}/auth/reset-password?token=${token}`;
    await this.mailService.sendResetPassword(user.email, resetLink, user.name);

    return { message: 'ถ้า email นี้มีในระบบ เราจะส่ง link ให้ทาง email ครับ' };
  }

  // ✅ Reset password ด้วย token
  async resetPassword(token: string, newPassword: string) {
    const user = await this.userService.findByResetToken(token);

    if (!user || !user.reset_token_expires) {
      throw new BadRequestException('Token ไม่ถูกต้องหรือหมดอายุแล้ว');
    }

    if (new Date() > user.reset_token_expires) {
      throw new BadRequestException('Token หมดอายุแล้ว กรุณาขอใหม่อีกครั้ง');
    }

    // อัปเดต password และลบ token
    user.password = await bcrypt.hash(newPassword, 10);
    user.reset_token = null;
    user.reset_token_expires = null;
    await this.userService.save(user);

    return { message: 'เปลี่ยนรหัสผ่านสำเร็จ กรุณา login ใหม่ครับ' };
  }

  private signToken(user: any) {
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
    };
  }
}
