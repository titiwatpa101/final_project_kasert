import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class ImageFilterService {
  private readonly logger = new Logger(ImageFilterService.name);

  filterAndRank(
    images: any[],
    color: string,
    targetStyle: string = '',
    gender: string = '',
  ): any[] {
    this.logger.log(`Filtering ${images.length} images...`);

    const valid = images.filter((img) => this.isValidFashionImage(img));
    this.logger.log(`Valid after filter: ${valid.length}`);

    const scored = valid
      .map((img) => ({
        ...img,
        _score: this.scoreImage(img, color, targetStyle, gender),
      }))
      .sort((a, b) => b._score - a._score);

    // ✅ Deduplicate ด้วย image URL (ไม่ใช่ thumbnail ซึ่งอาจซ้ำ)
    const seen = new Set<string>();
    const unique = scored.filter((item) => {
      const key = item.image || item.thumbnail || '';
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    this.logger.log(`Unique after dedup: ${unique.length}`);

    // Clean internal field
    return unique.slice(0, 8).map(({ _score, ...rest }) => rest);
  }

  private isValidFashionImage(img: any): boolean {
    // ✅ ต้องมี image URL จริงๆ
    if (!img.image && !img.thumbnail) return false;

    const title = (img.title ?? '').toLowerCase();
    const link = (img.link ?? '').toLowerCase();

    // ✅ ลด forbidden list — ห้ามแค่ที่ชัดเจนจริงๆ ไม่กรองเกิน
    const forbiddenKeywords = [
      'amazon',
      'ebay',
      'aliexpress',
      'shein',
      'wholesale',
    ];
    return !forbiddenKeywords.some(
      (kw) => title.includes(kw) || link.includes(kw),
    );
  }

  private scoreImage(
    img: any,
    color: string,
    targetStyle: string,
    gender: string,
  ): number {
    const title = (img.title ?? '').toLowerCase();
    let score = 0;

    // 1. Style match
    if (targetStyle) {
      const styleWords = targetStyle.toLowerCase().split(/\s+/);
      styleWords.forEach((word) => {
        if (word.length > 2 && title.includes(word)) score += 8;
      });
    }

    // 2. Gender match
    if (gender && gender !== 'unisex' && title.includes(gender.toLowerCase())) {
      score += 5;
    }

    // 3. Color match
    if (color && title.includes(color.toLowerCase())) score += 4;

    // 4. Quality signals
    const qualitySignals: Record<string, number> = {
      lookbook: 5,
      editorial: 4,
      outfit: 3,
      style: 3,
      aesthetic: 2,
      inspo: 2,
      fashion: 2,
      ootd: 2,
    };
    Object.entries(qualitySignals).forEach(([word, pts]) => {
      if (title.includes(word)) score += pts;
    });

    // 5. Penalty
    const penaltySignals = ['product', 'sale', 'new arrival'];
    penaltySignals.forEach((word) => {
      if (title.includes(word)) score -= 3;
    });

    return score;
  }
}
