import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Analysis } from './analysis.entity';
import { promises as fs } from 'fs';

const MAX_HISTORY = 5;

@Injectable()
export class HistoryService {
  private readonly logger = new Logger(HistoryService.name);

  constructor(
    @InjectRepository(Analysis)
    private readonly analysisRepo: Repository<Analysis>,
  ) {}

  async save(userId: number, data: {
    imagePath: string;
    imageUrl: string;
    analysis: any;
    inspirations: any[];
  }) {
    // ดึงประวัติทั้งหมดเรียงจากเก่าสุด
    const existing = await this.analysisRepo.find({
      where: { user_id: userId },
      order: { created_at: 'ASC' },
    });

    // ถ้าเกิน 5 — ลบรูปเก่าสุดออก
    if (existing.length >= MAX_HISTORY) {
      const oldest = existing[0];
      await fs.unlink(oldest.image_path).catch(() => {});
      await this.analysisRepo.remove(oldest);
      this.logger.log(`Removed oldest analysis id=${oldest.id} for user=${userId}`);
    }

    // บันทึกอันใหม่
    const record = this.analysisRepo.create({
      user_id: userId,
      image_path: data.imagePath,
      image_url: data.imageUrl,
      analysis_json: JSON.stringify(data.analysis),
      inspirations_json: JSON.stringify(data.inspirations),
    });

    const saved = await this.analysisRepo.save(record);
    this.logger.log(`Saved analysis id=${saved.id} for user=${userId}`);
    return saved.id;
  }

  async getHistory(userId: number) {
    const rows = await this.analysisRepo.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
    });

    return rows.map((row) => ({
      id: row.id,
      imageUrl: row.image_url,
      analysis: JSON.parse(row.analysis_json),
      inspirations: JSON.parse(row.inspirations_json),
      createdAt: row.created_at,
    }));
  }

  async deleteOne(id: number, userId: number) {
    const record = await this.analysisRepo.findOne({
      where: { id, user_id: userId },
    });
    if (!record) return false;
    await fs.unlink(record.image_path).catch(() => {});
    await this.analysisRepo.remove(record);
    return true;
  }
}
