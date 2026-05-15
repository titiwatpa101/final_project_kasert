import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  Body,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import { JwtService } from '@nestjs/jwt';

@Controller('upload')
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly jwtService: JwtService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      userStyle: string;
      weight?: string;
      height?: string;
      skinTone?: string; // ✅ รับ skinTone จาก frontend
    },
    @Req() req: any,
  ) {
    let userId: number | undefined = undefined;
    try {
      const authHeader = req.headers['authorization'] ?? '';
      const token = authHeader.replace('Bearer ', '').trim();
      if (token) {
        const payload = this.jwtService.verify(token);
        userId = payload.sub ?? undefined;
      }
    } catch {
      userId = undefined;
    }

    return this.uploadService.handleImage(file, body, userId);
  }
}
