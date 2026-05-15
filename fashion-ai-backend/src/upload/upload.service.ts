import { Injectable, Logger } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';
import { GeminiVisionService } from '../ai/gemini-vision.service';
import { PinterestService } from '../pinterest/pinterest.service';
import { HistoryService } from '../history/history.service';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(
    private readonly geminiVision: GeminiVisionService,
    private readonly pinterestService: PinterestService,
    private readonly historyService: HistoryService,
  ) {}

  async handleImage(file: Express.Multer.File, body: any, userId?: number) {
    if (!file) return { success: false, message: 'กรุณาอัปโหลดรูปภาพ' };

    const uploadDir = path.join(process.cwd(), 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    const filename = `${Date.now()}-${file.originalname}`;
    const filepath = path.join(uploadDir, filename);
    await fs.writeFile(filepath, file.buffer);

    try {
      const analysis = await this.geminiVision.analyzeOutfit(
        filepath,
        body.userStyle || 'Auto',
        body.weight,
        body.height,
        body.skinTone || undefined, // ✅ ส่ง skinTone ไปด้วย
      );

      if (analysis.error) throw new Error(analysis.message);

      if (!analysis.isOutfit) {
        await fs.unlink(filepath).catch(() => {});
        return {
          success: false,
          errorType: 'INVALID_IMAGE',
          message: 'ระบบตรวจไม่พบเสื้อผ้าในรูปภาพนี้ กรุณาลองใหม่อีกครั้ง',
        };
      }

      const inspirations =
        await this.pinterestService.searchFromAnalysis(analysis);
      const imageUrl = `http://localhost:3001/uploads/${filename}`;

      if (userId) {
        await this.historyService.save(userId, {
          imagePath: filepath,
          imageUrl,
          analysis,
          inspirations,
        });
      }

      return { success: true, imageUrl, analysis, inspirations };
    } catch (error) {
      this.logger.error(`Error: ${error.message}`);
      await fs.unlink(filepath).catch(() => {});
      const isBusy =
        error.message?.includes('503') || error.message?.includes('demand');
      return {
        success: false,
        message: isBusy
          ? 'ขณะนี้มีผู้ใช้งานจำนวนมาก กรุณาลองใหม่อีกครู่'
          : 'เกิดข้อผิดพลาดในการวิเคราะห์รูปภาพ',
      };
    }
  }
}
