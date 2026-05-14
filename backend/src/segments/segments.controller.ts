import { Controller, Get, Param, Post } from '@nestjs/common';
import { SegmentsService } from './segments.service';

@Controller('segments')
export class SegmentsController {
  constructor(private readonly svc: SegmentsService) {}

  @Get()
  findAll() {
    return this.svc.findAllWithCounts();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.svc.findOne(id);
  }

  @Get(':id/members')
  getMembers(@Param('id') id: string) {
    return this.svc.getMembers(id);
  }

  @Get(':id/delta')
  getDelta(@Param('id') id: string) {
    return this.svc.getDeltaLog(id);
  }

  // სტატიკური სეგმენტის ხელით განახლების trigger
  // (evaluation module-ი გადათვლის)
  @Post(':id/unfreeze-and-refresh')
  unfreezeAndRefresh(@Param('id') id: string) {
    return this.svc.unfreeze(id);
  }
}
