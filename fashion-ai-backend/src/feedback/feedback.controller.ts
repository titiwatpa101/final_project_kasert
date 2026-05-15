import { Controller, Post, Get, Body, Req, UseGuards } from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  // ✅ ส่ง feedback (ต้อง login)
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req, @Body() body: {
    rating: number;
    emoji?: string;
    comment?: string;
    trigger?: string;
  }) {
    return this.feedbackService.create(req.user.id, body);
  }

  // ✅ Dashboard — public ดูได้
  @Get()
  getAll() {
    return this.feedbackService.getAll();
  }

  @Get('stats')
  getStats() {
    return this.feedbackService.getStats();
  }
}
