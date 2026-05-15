import { Controller, Get, Delete, Param, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { HistoryService } from './history.service';

@Controller('history')
@UseGuards(JwtAuthGuard)   // ทุก endpoint ต้อง login ก่อน
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Get()
  getHistory(@Req() req) {
    return this.historyService.getHistory(req.user.id);
  }

  @Delete(':id')
  deleteOne(@Param('id') id: string, @Req() req) {
    return this.historyService.deleteOne(+id, req.user.id);
  }
}
