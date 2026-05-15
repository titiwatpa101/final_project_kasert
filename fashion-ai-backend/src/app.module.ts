import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UploadModule } from './upload/upload.module';
import { AiModule } from './ai/ai.module';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { HistoryModule } from './history/history.module';
import { FeedbackModule } from './feedback/feedback.module';

import { User } from './user/user.entity';
import { Analysis } from './history/analysis.entity';
import { Feedback } from './feedback/feedback.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'fashion_ai',
      entities: [User, Analysis, Feedback], // ✅ เพิ่ม Feedback
      synchronize: true,
      logging: false,
    }),
    UploadModule,
    AiModule,
    AuthModule,
    UserModule,
    HistoryModule,
    FeedbackModule, // ✅ เพิ่ม
  ],
})
export class AppModule {}
