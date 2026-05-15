import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { UploadCleanerService } from './upload-cleaner.service';
import { AiModule } from 'src/ai/ai.module';
import { PinterestModule } from 'src/pinterest/pinterest.module';
import { HistoryModule } from 'src/history/history.module';

@Module({
  imports: [
    AiModule,
    PinterestModule,
    HistoryModule,
    ConfigModule,
    // ✅ registerAsync — รอให้ env โหลดก่อนเหมือน auth.module.ts
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET') || 'your-secret-key',
      }),
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService, UploadCleanerService],
})
export class UploadModule {}
