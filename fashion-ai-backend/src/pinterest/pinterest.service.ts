import { Injectable, Logger } from '@nestjs/common';
import { getJson } from 'serpapi';

@Injectable()
export class PinterestService {
  private readonly logger = new Logger(PinterestService.name);

  async searchFromAnalysis(analysis: any) {
    const style = analysis.targetStyle || 'fashion';
    const category = analysis.category || 'outfit';
    const color = analysis.color || '';
    const gender = analysis.gender || '';
    const skinTone = analysis.skinTone || '';

    // ✅ เน้น สี + ประเภท + สไตล์ เป็นหลัก
    const queries = [
      // Query 1: สี + ประเภท + สไตล์ — core query
      `${gender} ${color} ${category} ${style} outfit lookbook`.trim(),

      // Query 2: สไตล์ + streetstyle/editorial — รูปคนจริงๆ
      `${gender} ${style} ${color} streetstyle editorial`.trim(),

      // Query 3: สีที่เหมาะกับผิว + สไตล์
      skinTone
        ? `${gender} ${style} outfit ${color} complexion`.trim()
        : `${gender} ${style} ${category} aesthetic`.trim(),
    ].map((q) => q.replace(/\s+/g, ' '));

    this.logger.log(`Queries: ${JSON.stringify(queries)}`);

    const results = await Promise.allSettled(
      queries.map((q) => this.searchSafe(q)),
    );

    const allImages = results
      .filter((r) => r.status === 'fulfilled')
      .flatMap((r) => (r as PromiseFulfilledResult<any[]>).value);

    this.logger.log(`Total collected: ${allImages.length}`);
    if (allImages.length === 0) return [];

    // ✅ กรองแค่รูป product/thumbnail ออก ไม่บังคับ keyword มากเกิน
    const blockList = [
      'amazon',
      'ebay',
      'aliexpress',
      'shein',
      'flat lay',
      'flatlay',
      'mockup',
      'hanger',
      'white background',
      'youtube',
      'grwm',
      'how to',
      'batman',
      'joker',
      'cosplay',
    ];

    const filtered = allImages.filter((img) => {
      const text = `${img.title} ${img.link}`;
      return !blockList.some((w) => text.includes(w));
    });

    const final = filtered.length >= 4 ? filtered : allImages;

    // Dedup
    const seen = new Set<string>();
    const unique = final.filter((img) => {
      const key = img.image || img.thumbnail || '';
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    this.logger.log(`Final unique: ${unique.length}`);
    return unique.slice(0, 8);
  }

  private async searchSafe(query: string): Promise<any[]> {
    try {
      return await this.searchOne(query);
    } catch (err) {
      this.logger.error(`searchSafe caught: ${err?.message ?? err}`);
      return [];
    }
  }

  private searchOne(query: string): Promise<any[]> {
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.logger.warn(`Timeout: "${query}"`);
        resolve([]);
      }, 25000);

      const p = getJson(
        {
          engine: 'google_images',
          q: query,
          api_key: process.env.SERPAPI_KEY,
          num: 15,
          safe: 'active',
          timeout: 20000,
        },
        (json) => {
          clearTimeout(timer);
          if (json?.error) {
            this.logger.error(`SerpAPI error: ${json.error}`);
            resolve([]);
            return;
          }

          const items: any[] = json?.images_results ?? [];
          this.logger.log(`"${query}" → ${items.length} results`);

          resolve(
            items
              .map((img: any) => ({
                image: img.thumbnail || img.original || '',
                thumbnail: img.thumbnail || '',
                title: (img.title ?? '').toLowerCase(),
                link: (img.link ?? img.source ?? '').toLowerCase(),
              }))
              .filter((img) => !!img.image),
          );
        },
      );

      if (p && typeof p.catch === 'function') {
        p.catch((err: any) => {
          clearTimeout(timer);
          this.logger.warn(`SerpAPI rejected: ${err?.message ?? err}`);
          resolve([]);
        });
      }
    });
  }
}
