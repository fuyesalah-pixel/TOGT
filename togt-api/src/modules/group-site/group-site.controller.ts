import { Body, Controller, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { GroupSiteService } from './group-site.service';
import { UpdateGroupSiteDto } from './dto/update-group-site.dto';
import { CreateGroupInquiryDto } from './dto/create-group-inquiry.dto';

@Controller('group-site')
export class GroupSiteController {
  constructor(private readonly groupSite: GroupSiteService) {}

  @Public()
  @Get('public')
  publicContent() {
    return this.groupSite.publicContent();
  }

  @Get()
  @Roles(Role.ADMIN, Role.TECH)
  adminContent(@CurrentUser() user: User) {
    return this.groupSite.adminContent(user);
  }

  @Put()
  @Roles(Role.ADMIN, Role.TECH)
  updateContent(@Body() dto: UpdateGroupSiteDto, @CurrentUser() user: User) {
    return this.groupSite.updateContent(dto, user);
  }

  @Public()
  @Post('inquiries')
  createInquiry(@Body() dto: CreateGroupInquiryDto) {
    return this.groupSite.createInquiry(dto);
  }

  @Get('inquiries')
  @Roles(Role.ADMIN, Role.TECH)
  listInquiries(@CurrentUser() user: User, @Query('status') status?: string) {
    return this.groupSite.listInquiries(user, status);
  }

  @Patch('inquiries/:id')
  @Roles(Role.ADMIN, Role.TECH)
  updateInquiry(
    @Param('id') id: string,
    @Body('status') status: string,
    @CurrentUser() user: User,
  ) {
    return this.groupSite.updateInquiryStatus(id, status, user);
  }
}
