import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { QueryServiceRequestsDto } from './dto/query-service-requests.dto';
import { safeUserSelect } from '../users/users.service';
import { UploadsService } from '../uploads/uploads.service';
import { ChatGateway } from '../chat/chat.gateway';
import { destinationCountry, originCountry } from '../../common/country';

@Injectable()
export class ServiceRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly uploads: UploadsService,
    private readonly gateway: ChatGateway,
  ) {}

  async findAll(query: QueryServiceRequestsDto, actor: User) {
    const { status, serviceType, search, page = 1, limit = 20 } = query;

    const where: Prisma.ServiceRequestWhereInput = {};
    // Customers only ever see their own requests
    if (actor.role === Role.CUSTOMER) where.userId = actor.id;
    if (status) where.status = status;
    if (serviceType) where.serviceType = serviceType;
    if (search) {
      where.user = {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.serviceRequest.findMany({
        where,
        include: {
          user: { select: safeUserSelect },
          assignedTo: { select: safeUserSelect },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.serviceRequest.count({ where }),
    ]);

    // Admin dashboard shows a live summary for the active filter.
    const summary = actor.role === Role.ADMIN ? await this.buildSummary(where) : undefined;

    return { data, total, page, limit, ...(summary ? { summary } : {}) };
  }

  /**
   * Aggregates for the admin Progress tab: unique customers, number of
   * requests and the amount collected/owed per currency for the exact filter
   * (status + search) that is currently applied.
   */
  private async buildSummary(where: Prisma.ServiceRequestWhereInput) {
    const rows = await this.prisma.serviceRequest.findMany({
      where,
      select: { userId: true, amount: true, currency: true },
    });

    const customerIds = new Set<string>();
    const totals = new Map<string, { total: number; requests: number }>();

    for (const row of rows) {
      customerIds.add(row.userId);
      const currency = row.currency || 'ETB';
      const entry = totals.get(currency) ?? { total: 0, requests: 0 };
      entry.total += row.amount ?? 0;
      entry.requests += 1;
      totals.set(currency, entry);
    }

    const byCurrency = Array.from(totals.entries())
      .map(([currency, value]) => ({ currency, ...value }))
      .sort((a, b) => b.total - a.total);

    return {
      customers: customerIds.size,
      requests: rows.length,
      currency: 'ETB',
      totalAmount: byCurrency.find((row) => row.currency === 'ETB')?.total ?? 0,
      byCurrency,
    };
  }

  /** Admin-only hard delete. Progress history and linked reviews are detached
   *  first so the foreign keys never block the removal. */
  async remove(id: string, actor: User) {
    if (actor.role !== Role.ADMIN) throw new ForbiddenException('Only administrators can delete progress records');

    const request = await this.prisma.serviceRequest.findUnique({
      where: { id },
      select: { id: true, serviceType: true },
    });
    if (!request) throw new NotFoundException('Service request not found');

    await this.prisma.$transaction([
      this.prisma.review.updateMany({
        where: { serviceRequestId: id },
        data: { serviceRequestId: null },
      }),
      this.prisma.progressHistory.deleteMany({ where: { serviceRequestId: id } }),
      this.prisma.serviceRequest.delete({ where: { id } }),
    ]);

    // Keep other staff dashboards in sync without a refresh.
    this.gateway.emitToRole('WORKER', 'requestDeleted', { id });
    this.gateway.emitToRole('ADMIN', 'requestDeleted', { id });

    return { success: true, id };
  }

  async create(dto: CreateServiceRequestDto, user: User) {
    if (user.role !== Role.CUSTOMER) throw new ForbiddenException('Staff accounts cannot submit public booking forms');
    const rawForm = dto.formData as Record<string, unknown>;
    const formData = { ...rawForm, originCountry: originCountry(user), destinationCountry: destinationCountry(rawForm, dto.serviceType) };
    const submittedAmount = typeof rawForm.amount === 'number' ? rawForm.amount : typeof rawForm.price === 'number' ? rawForm.price : undefined;
    const request = await this.prisma.serviceRequest.create({
      data: {
        userId: user.id,
        serviceType: dto.serviceType,
         formData: formData as Prisma.InputJsonValue,
         packageId: dto.packageId,
         amount: submittedAmount,
        progressHistory: {
          create: {
            statusFrom: 'CREATED',
            statusTo: 'PENDING',
            changedById: user.id,
            notes: 'Request created by customer',
          },
        },
      },
    });

    if (dto.packageId) {
      const attachedPackage = await this.prisma.package.findUnique({ where: { id: dto.packageId }, select: { groupId: true } });
      if (attachedPackage?.groupId) {
        const existingMember = await this.prisma.groupMember.findFirst({ where: { groupId: attachedPackage.groupId, userId: user.id } });
        if (!existingMember) {
          await this.prisma.groupMember.create({ data: { groupId: attachedPackage.groupId, userId: user.id, role: 'MEMBER' } });
          this.gateway.emitToRole('GUIDE', 'memberAdded', { groupId: attachedPackage.groupId, userId: user.id });
          this.gateway.emitToRole('WORKER', 'memberAdded', { groupId: attachedPackage.groupId, userId: user.id });
          this.gateway.emitToRole('ADMIN', 'memberAdded', { groupId: attachedPackage.groupId, userId: user.id });
          const guides = await this.prisma.groupMember.findMany({ where: { groupId: attachedPackage.groupId, role: 'GUIDE' }, select: { userId: true } });
          for (const guide of guides) {
            await this.notifications.notifyUser(guide.userId, { type: 'SYSTEM', title: 'New group member', message: `${user.fullName} was added to your group through a package booking.`, channel: 'IN_APP' });
          }
        }
      }
    }

    await this.notifications.notifyUser(user.id, {
      title: 'Request received',
      message: `Your ${dto.serviceType} request has been received and is pending review.`,
      type: 'SYSTEM',
    });
    this.gateway.emitToRole('WORKER', 'newServiceRequest', request);
    this.gateway.emitToRole('WORKER', 'requestCreated', request);
    this.gateway.emitToRole('ADMIN', 'requestReceived', request);

    return request;
  }

  async updateStatus(id: string, dto: UpdateStatusDto, actor: User) {
    const existing = await this.prisma.serviceRequest.findUnique({
      where: { id },
      include: { user: { select: safeUserSelect } },
    });
    if (!existing) throw new NotFoundException('Service request not found');

    const assignToMe = dto.assignToMe || !existing.assignedToId;

    const [updated] = await this.prisma.$transaction([
      this.prisma.serviceRequest.update({
        where: { id },
        data: {
          status: dto.status,
          ...(assignToMe && { assignedToId: actor.id }),
          completedAt: dto.status === 'COMPLETED' ? new Date() : null,
        },
      }),
      this.prisma.progressHistory.create({
        data: {
          serviceRequestId: id,
          statusFrom: existing.status,
          statusTo: dto.status,
          changedById: actor.id,
          notes: dto.notes,
        },
      }),
    ]);

    // Notify the request owner (in-app + best-effort email/SMS)
    await this.notifications.notifyUser(existing.userId, {
      title: 'Request status updated',
      message: `Your ${existing.serviceType} request is now ${dto.status.replace('_', ' ')}.${dto.notes ? ` Note: ${dto.notes}` : ''}`,
      type: 'STATUS_UPDATE',
    });
    this.gateway.emitToRole('WORKER', 'requestStatusUpdated', { request: updated, changedBy: actor.fullName, notes: dto.notes });
    this.gateway.emitToRole('ADMIN', 'requestStatusUpdated', { request: updated, changedBy: actor.fullName, notes: dto.notes });
    this.gateway.emitToUser(existing.userId, 'requestStatusUpdated', { request: updated, changedBy: actor.fullName, notes: dto.notes });
    if (existing.user?.email) {
      await this.notifications.sendEmail(
        existing.user.email,
        `TOGT request update: ${dto.status.replace('_', ' ')}`,
        `<p>Hello ${existing.user.fullName},</p><p>Your ${existing.serviceType} request status changed from <b>${existing.status}</b> to <b>${dto.status}</b>.</p>${dto.notes ? `<p>Note: ${dto.notes}</p>` : ''}<p>— TOGT Tour & Travel</p>`,
      );
    }
    if (existing.user?.phone) {
      await this.notifications.sendSms(
        existing.user.phone,
        `TOGT: your ${existing.serviceType} request is now ${dto.status.replace('_', ' ')}.`,
      );
    }

    return updated;
  }

  async findOne(id: string, actor: User) {
    const request = await this.prisma.serviceRequest.findUnique({
      where: { id },
      include: { user: { select: safeUserSelect }, assignedTo: { select: safeUserSelect } },
    });
    if (!request) throw new NotFoundException('Service request not found');
    if (actor.role === Role.CUSTOMER && request.userId !== actor.id) throw new ForbiddenException('Not allowed');
    return request;
  }

  /**
   * Set the payable amount. Staff-only by design: the customer must never
   * price their own request — they wait for the team, then pay. When the
   * amount is first set the customer is notified so they know they can pay.
   */
  async setAmount(id: string, amount: number, actor: User) {
    if (!Number.isFinite(amount) || amount <= 0) throw new ForbiddenException('Amount must be greater than zero');
    if (actor.role !== Role.WORKER && actor.role !== Role.ADMIN) throw new ForbiddenException('Only our team can set the payment amount');
    const request = await this.prisma.serviceRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Service request not found');
    if (request.paymentStatus !== 'UNPAID') throw new ForbiddenException('Only unpaid requests can be updated');
    if (request.packageId) {
      const pkg = await this.prisma.package.findUnique({ where: { id: request.packageId }, select: { price: true } });
      if (pkg?.price != null && Math.abs(pkg.price - amount) > 0.01) throw new ForbiddenException('This package has a fixed price');
    }
    const isFirstQuote = request.amount == null;
    const updated = await this.prisma.serviceRequest.update({ where: { id }, data: { amount } });
    if (isFirstQuote) {
      await this.notifications.notifyUser(request.userId, {
        title: 'Payment amount set',
        message: `The cost of your ${request.serviceType.replace('_', ' ').toLowerCase()} request has been set to ${amount.toString()} ${request.currency}. Open the request to pay.`,
        type: 'STATUS_UPDATE',
      });
      this.gateway.emitToUser(request.userId, 'requestStatusUpdated', { request: updated, changedBy: actor.fullName, notes: `Payment amount set: ${amount} ${request.currency}` });
    }
    return updated;
  }

  async getHistory(id: string, actor: User) {
    const request = await this.prisma.serviceRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Service request not found');
    const privileged = actor.role !== Role.CUSTOMER;
    if (!privileged && request.userId !== actor.id) throw new ForbiddenException('Not allowed');

    return this.prisma.progressHistory.findMany({
      where: { serviceRequestId: id },
      include: { changedBy: { select: safeUserSelect } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async addDocument(id: string, file: Express.Multer.File, actor: User) {
    if (!(new Set<Role>([Role.CUSTOMER, Role.WORKER, Role.ADMIN])).has(actor.role)) throw new ForbiddenException('Not allowed');
    const request = await this.prisma.serviceRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Service request not found');
    if (actor.role === Role.CUSTOMER && request.userId !== actor.id) {
      throw new ForbiddenException('Not allowed');
    }
    const url = `r2-private://${await this.uploads.uploadPrivate(file, 'service-requests')}`;
    const current = request.formData && typeof request.formData === 'object' && !Array.isArray(request.formData)
      ? request.formData as Record<string, unknown>
      : {};
    const documents = Array.isArray(current.documents) ? current.documents : [];
    return this.prisma.serviceRequest.update({
      where: { id },
      data: { formData: { ...current, documents: [...documents, url] } as Prisma.InputJsonValue },
    });
  }

  /** Exchange an r2-private:// storage key for a short-lived signed URL.
   *  Ownership is enforced by key prefix: documents live under
   *  `service-requests/<requestId>-…`, so customers can only sign their own. */
  async getSignedDocumentUrl(key: string, actor: User) {
    if (!key || !key.startsWith('r2-private://')) throw new NotFoundException('Document not found');
    const storageKey = key.slice('r2-private://'.length);
    if (actor.role === Role.CUSTOMER && !storageKey.startsWith('service-requests/')) {
      throw new ForbiddenException('Not allowed');
    }
    return { url: await this.uploads.signedUrl(storageKey) };
  }

  async getDocumentUrl(id: string, index: number, actor: User) {
    if (!Number.isInteger(index) || index < 0) throw new NotFoundException('Document not found');
    const request = await this.prisma.serviceRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Service request not found');
    if (actor.role === Role.CUSTOMER && request.userId !== actor.id) throw new ForbiddenException('Not allowed');
    const formData = request.formData && typeof request.formData === 'object' && !Array.isArray(request.formData) ? request.formData as Record<string, unknown> : {};
    const documents = Array.isArray(formData.documents) ? formData.documents : [];
    const document = documents[index];
    if (typeof document !== 'string') throw new NotFoundException('Document not found');
    if (!document.startsWith('r2-private://')) return { url: document };
    return { url: await this.uploads.signedUrl(document.slice('r2-private://'.length)) };
  }
}
