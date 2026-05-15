import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Feedback } from './feedback.entity';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectRepository(Feedback)
    private readonly feedbackRepo: Repository<Feedback>,
  ) {}

  async create(userId: number, data: {
    rating: number;
    emoji?: string;
    comment?: string;
    trigger?: string;
  }) {
    const fb = this.feedbackRepo.create({
      user_id: userId,
      rating: data.rating,
      emoji: data.emoji ?? null,
      comment: data.comment ?? null,
      trigger: data.trigger ?? 'post_analysis',
    });
    return this.feedbackRepo.save(fb);
  }

  // ดึง feedback ทั้งหมดพร้อมชื่อ user สำหรับ Dashboard
  async getAll() {
    const rows = await this.feedbackRepo
      .createQueryBuilder('fb')
      .leftJoin('fb.user', 'u')
      .select([
        'fb.id', 'fb.rating', 'fb.emoji',
        'fb.comment', 'fb.trigger', 'fb.created_at',
        'u.name',
      ])
      .orderBy('fb.created_at', 'DESC')
      .getMany();

    return rows.map((fb) => ({
      id: fb.id,
      rating: fb.rating,
      emoji: fb.emoji,
      comment: fb.comment,
      trigger: fb.trigger,
      createdAt: fb.created_at,
      userName: (fb.user as any)?.name ?? 'Anonymous',
    }));
  }

  // Stats สำหรับ Dashboard header
  async getStats() {
    const all = await this.feedbackRepo.find();
    const total = all.length;
    const avg = total > 0
      ? Math.round((all.reduce((s, f) => s + f.rating, 0) / total) * 10) / 10
      : 0;

    const dist = [1, 2, 3, 4, 5].map((r) => ({
      rating: r,
      count: all.filter((f) => f.rating === r).length,
    }));

    const emojiCount: Record<string, number> = {};
    all.forEach((f) => {
      if (f.emoji) emojiCount[f.emoji] = (emojiCount[f.emoji] ?? 0) + 1;
    });

    return { total, avg, dist, emojiCount };
  }
}
