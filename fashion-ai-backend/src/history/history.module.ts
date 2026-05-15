import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { HistoryService } from './history.service';
import { HistoryController } from './history.controller';
import { Analysis } from './analysis.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Analysis]),
    PassportModule,
    // ✅ import AuthModule แทน JwtModule ตรงๆ เพราะ AuthModule export JwtModule แล้ว
    AuthModule,
  ],
  controllers: [HistoryController],
  providers: [HistoryService],
  exports: [HistoryService],
})
export class HistoryModule {}
