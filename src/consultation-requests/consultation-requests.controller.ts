import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { isValidObjectId, Model } from 'mongoose';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Permission, UserRole } from '../users/enums/role.enum';
import {
  ConsultationRequest,
  ConsultationRequestDocument,
  ConsultationRequestStatus,
} from './schemas/consultation-request.schema';
import {
  CreateConsultationRequestDto,
  ListConsultationRequestsDto,
  UpdateConsultationFollowUpDto,
} from './dto/consultation-request.dto';

const ADMIN_ROLES = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

@ApiTags('Consultation Requests')
@Controller()
export class ConsultationRequestsController {
  constructor(
    @InjectModel(ConsultationRequest.name)
    private readonly requests: Model<ConsultationRequestDocument>,
  ) {}

  @Post('consultation-requests')
  @ApiOperation({ summary: 'ثبت درخواست مشاوره خرید خودرو از سایت' })
  @ApiBody({ type: CreateConsultationRequestDto })
  async createPublicRequest(@Body() dto: CreateConsultationRequestDto) {
    const item = await this.requests.create({
      fullName: dto.fullName,
      requestedCar: dto.requestedCar,
      phone: dto.phone,
      status: ConsultationRequestStatus.NEW,
      source: 'website',
      followUpHistory: [],
    });
    return {
      success: true,
      message: 'درخواست شما با موفقیت ثبت شد. کارشناسان مبین خودرو با شما تماس خواهند گرفت.',
      data: {
        id: item._id,
        status: item.status,
        createdAt: item.createdAt,
      },
    };
  }

  @Get('admin/consultation-requests')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Permissions(Permission.CONSULTATION_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'لیست درخواست‌های مشاوره با فیلتر و صفحه‌بندی' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: ConsultationRequestStatus })
  @ApiQuery({ name: 'search', required: false, description: 'جست‌وجو در نام، خودرو و شماره تماس' })
  async listAdminRequests(@Query() query: ListConsultationRequestsDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const filter: Record<string, any> = {};

    if (query.status) filter.status = query.status;
    if (query.requestedCar) filter.requestedCar = new RegExp(escapeRegex(query.requestedCar), 'i');
    if (query.phone) filter.phone = new RegExp(escapeRegex(query.phone), 'i');

    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [
        { fullName: rx },
        { requestedCar: rx },
        { phone: rx },
      ];
    }

    if (query.from || query.to) {
      filter.createdAt = {};
      if (query.from) filter.createdAt.$gte = new Date(query.from);
      if (query.to) filter.createdAt.$lte = new Date(query.to);
      if (query.from && query.to && new Date(query.from) > new Date(query.to)) {
        throw new BadRequestException('تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد');
      }
    }

    const [items, total] = await Promise.all([
      this.requests.find(filter)
        .select('-followUpHistory')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean()
        .exec(),
      this.requests.countDocuments(filter).exec(),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
      filters: {
        status: query.status || null,
        search: query.search || null,
        requestedCar: query.requestedCar || null,
        phone: query.phone || null,
        from: query.from || null,
        to: query.to || null,
      },
      statusCounts: await this.requests.aggregate([
        { $match: Object.fromEntries(Object.entries(filter).filter(([key]) => key !== 'status')) },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]).exec(),
    };
  }

  @Get('admin/consultation-requests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Permissions(Permission.CONSULTATION_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'جزئیات درخواست و تاریخچه کامل پیگیری' })
  @ApiParam({ name: 'id', description: 'شناسه MongoDB درخواست' })
  async getAdminRequest(@Param('id') id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('شناسه درخواست معتبر نیست');
    const item = await this.requests.findById(id).lean().exec();
    if (!item) throw new NotFoundException('درخواست مشاوره پیدا نشد');
    return item;
  }

  @Patch('admin/consultation-requests/:id/follow-up')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Permissions(Permission.CONSULTATION_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'ثبت نتیجه تماس و به‌روزرسانی وضعیت پیگیری درخواست' })
  @ApiParam({ name: 'id', description: 'شناسه MongoDB درخواست' })
  @ApiBody({ type: UpdateConsultationFollowUpDto })
  async updateFollowUp(
    @Param('id') id: string,
    @Body() dto: UpdateConsultationFollowUpDto,
    @Req() req: any,
  ) {
    if (!isValidObjectId(id)) throw new BadRequestException('شناسه درخواست معتبر نیست');
    const user = req.user || {};
    const actorId = user._id || user.id || null;
    const actorName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()
      || user.fullName || user.email || String(actorId || 'admin');

    const update: Record<string, any> = {
      status: dto.status,
      lastFollowUpAt: new Date(),
      lastFollowUpBy: actorId && isValidObjectId(String(actorId)) ? actorId : null,
    };
    if (dto.note !== undefined) update.adminNote = dto.note;
    if (actorId && isValidObjectId(String(actorId))) update.assignedTo = actorId;

    const updated = await this.requests.findByIdAndUpdate(
      id,
      {
        $set: update,
        $push: {
          followUpHistory: {
            status: dto.status,
            note: dto.note || '',
            performedBy: actorId && isValidObjectId(String(actorId)) ? actorId : null,
            performedByName: actorName,
            createdAt: new Date(),
          },
        },
      },
      { new: true, runValidators: true, context: 'query' },
    ).lean().exec();

    if (!updated) throw new NotFoundException('درخواست مشاوره پیدا نشد');
    return { success: true, message: 'وضعیت پیگیری با موفقیت ثبت شد', data: updated };
  }
}
