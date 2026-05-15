import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class UploadCleanerService {
  private readonly logger = new Logger(UploadCleanerService.name);
  private readonly uploadDir = path.join(process.cwd(), 'uploads');

  // ทุก -- นาที
  @Cron('* * * */10 *')
  handleCleanup() {
    this.logger.log('🧹 Start cleaning uploads folder');

    if (!fs.existsSync(this.uploadDir)) {
      this.logger.warn('uploads folder not found');
      return;
    }

    const files = fs.readdirSync(this.uploadDir);

    if (files.length === 0) {
      this.logger.log('No files to clean');
      return;
    }

    for (const file of files) {
      const filePath = path.join(this.uploadDir, file);

      try {
        fs.unlinkSync(filePath);
        this.logger.log(`🗑 Deleted: ${file}`);
      } catch (err) {
        this.logger.error(`Failed to delete ${file}`, err);
      }
    }

    this.logger.log(`✅ Cleanup finished (${files.length} files removed)`);
  }
}
