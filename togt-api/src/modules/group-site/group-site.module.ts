import { Module } from '@nestjs/common';
import { GroupSiteController } from './group-site.controller';
import { GroupSiteService } from './group-site.service';

@Module({
  controllers: [GroupSiteController],
  providers: [GroupSiteService],
})
export class GroupSiteModule {}
