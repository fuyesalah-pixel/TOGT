import { BadRequestException, ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateGroupSiteDto } from './dto/update-group-site.dto';
import { CreateGroupInquiryDto } from './dto/create-group-inquiry.dto';

/**
 * The umbrella site's content lives in one SiteSetting row as JSON. Keeping it
 * in the existing key/value table means zero changes to the travel settings
 * and one atomic document per save. The public site merges this document over
 * its bundled defaults, so an older save can never blank a newly added field.
 */
const CONTENT_KEY = 'GROUP_SITE_CONTENT';
const MAX_CONTENT_BYTES = 300 * 1024;

export type GroupSiteDocument = Record<string, unknown>;

@Injectable()
export class GroupSiteService {
  private readonly logger = new Logger(GroupSiteService.name);

  constructor(private readonly prisma: PrismaService) {}

  private parse(value: string | null | undefined): GroupSiteDocument | null {
    if (!value) return null;
    try {
      const parsed = JSON.parse(value) as unknown;
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as GroupSiteDocument)
        : null;
    } catch {
      return null;
    }
  }

  /** Public read: no auth, used by togtrading.com at build/ISR time. */
  async publicContent() {
    const row = await this.prisma.siteSetting.findUnique({ where: { key: CONTENT_KEY } });
    return {
      content: this.parse(row?.value),
      updatedAt: row?.updatedAt ?? null,
    };
  }

  /** Admin read with audit metadata (ADMIN/TECH only). */
  async adminContent(actor: User) {
    if (actor.role !== Role.ADMIN && actor.role !== Role.TECH) {
      throw new ForbiddenException('Admin access required');
    }
    const row = await this.prisma.siteSetting.findUnique({ where: { key: CONTENT_KEY } });
    return {
      content: this.parse(row?.value),
      updatedAt: row?.updatedAt ?? null,
      updatedBy: row?.updatedById ?? null,
    };
  }

  async updateContent(dto: UpdateGroupSiteDto, actor: User) {
    if (actor.role !== Role.ADMIN && actor.role !== Role.TECH) {
      throw new ForbiddenException('Admin access required');
    }
    if (!dto.content || typeof dto.content !== 'object' || Array.isArray(dto.content)) {
      throw new BadRequestException('content must be a JSON object');
    }

    const serialized = JSON.stringify(dto.content);
    if (Buffer.byteLength(serialized, 'utf8') > MAX_CONTENT_BYTES) {
      throw new BadRequestException('Group site content is too large (max 300 KB)');
    }

    const row = await this.prisma.siteSetting.upsert({
      where: { key: CONTENT_KEY },
      create: { key: CONTENT_KEY, value: serialized, updatedById: actor.id },
      update: { value: serialized, updatedById: actor.id },
    });

    this.logger.log(`Group site content updated by ${actor.email} (${Buffer.byteLength(serialized, 'utf8')} bytes)`);
    return { content: this.parse(row.value), updatedAt: row.updatedAt };
  }

  async createInquiry(dto: CreateGroupInquiryDto) {
    // Honeypot filled -> accept silently, store nothing.
    if (dto.website && dto.website.trim()) {
      return { ok: true };
    }

    const inquiry = await this.prisma.groupInquiry.create({
      data: {
        name: dto.name.trim(),
        email: dto.email?.trim() || null,
        phone: dto.phone?.trim() || null,
        company: dto.company?.trim() || null,
        division: dto.division?.trim() || null,
        message: dto.message.trim(),
        source: dto.source?.trim() || 'togttrading.com',
      },
    });

    this.logger.log(`New group inquiry ${inquiry.id} from ${inquiry.name} (${inquiry.division ?? 'unrouted'})`);
    return { ok: true, id: inquiry.id };
  }

  async listInquiries(actor: User, status?: string) {
    if (actor.role !== Role.ADMIN && actor.role !== Role.TECH) {
      throw new ForbiddenException('Admin access required');
    }
    const normalized = status?.toUpperCase();
    return this.prisma.groupInquiry.findMany({
      where: normalized && ['NEW', 'IN_PROGRESS', 'CLOSED'].includes(normalized) ? { status: normalized } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
  }

  async updateInquiryStatus(id: string, status: string, actor: User) {
    if (actor.role !== Role.ADMIN && actor.role !== Role.TECH) {
      throw new ForbiddenException('Admin access required');
    }
    const normalized = status.toUpperCase();
    if (!['NEW', 'IN_PROGRESS', 'CLOSED'].includes(normalized)) {
      throw new BadRequestException('status must be NEW, IN_PROGRESS or CLOSED');
    }
    return this.prisma.groupInquiry.update({ where: { id }, data: { status: normalized } });
  }
}
