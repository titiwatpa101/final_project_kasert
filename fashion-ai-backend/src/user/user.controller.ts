import {
  Controller,
  Patch,
  Post,
  Body,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UserService } from './user.service';
import { promises as fs } from 'fs';
import * as path from 'path';

@Controller('user')
@UseGuards(JwtAuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ✅ ดูข้อมูล profile ตัวเอง
  @Patch('profile')
  async updateProfile(@Req() req, @Body() body: { name?: string }) {
    const user = await this.userService.findById(req.user.id);
    if (!user) return { success: false };

    if (body.name?.trim()) {
      user.name = body.name.trim();
    }

    await this.userService.save(user);
    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
    };
  }

  // ✅ อัปโหลดรูป avatar
  @Post('avatar')
  @UseInterceptors(FileInterceptor('avatar'))
  async uploadAvatar(@Req() req, @UploadedFile() file: Express.Multer.File) {
    if (!file) return { success: false, message: 'No file uploaded' };

    const user = await this.userService.findById(req.user.id);
    if (!user) return { success: false };

    // สร้าง folder avatars
    const avatarDir = path.join(process.cwd(), 'uploads', 'avatars');
    await fs.mkdir(avatarDir, { recursive: true });

    // ลบรูปเก่าถ้ามี (เฉพาะที่ upload เอง ไม่ใช่ Google)
    if (user.avatar?.includes('/uploads/avatars/')) {
      const oldPath = path.join(
        process.cwd(),
        user.avatar.replace('http://localhost:3001', ''),
      );
      await fs.unlink(oldPath).catch(() => {});
    }

    // บันทึกรูปใหม่
    const ext = file.originalname.split('.').pop() ?? 'jpg';
    const filename = `${req.user.id}-${Date.now()}.${ext}`;
    const filepath = path.join(avatarDir, filename);
    await fs.writeFile(filepath, file.buffer);

    const avatarUrl = `http://localhost:3001/uploads/avatars/${filename}`;
    user.avatar = avatarUrl;
    await this.userService.save(user);

    return { success: true, avatar: avatarUrl };
  }
}
