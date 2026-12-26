import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { AnyPermissions, Permissions } from '../auth/decorators/permissions.decorator';
import { Permission, UserRole, ALL_PERMISSIONS } from '../users/enums/role.enum';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { UpdateUserDto } from '../users/dto/update-user.dto';
import { AdminAuditLog } from './admin-audit.schema';

@ApiTags('Admin Management')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR)
@ApiBearerAuth()
export class AdminManagementController {
  constructor(
    private readonly users: UsersService,
    @InjectModel(AdminAuditLog.name) private readonly auditLogs: Model<AdminAuditLog>,
  ) {}

  @Get('permissions')
  @AnyPermissions(Permission.USER_READ, Permission.USER_MANAGE, Permission.ROLE_MANAGE)
  getPermissions() {
    return {
      roles: [
        { value: UserRole.SUPER_ADMIN, label: 'سوپر ادمین' },
        { value: UserRole.ADMIN, label: 'ادمین' },
        { value: UserRole.OPERATOR, label: 'اپراتور' },
      ],
      permissions: ALL_PERMISSIONS.map((value) => ({ value, label: this.permissionLabel(value) })),
    };
  }

  private permissionLabel(value: string): string {
    const labels: Record<string, string> = {
      'dashboard:read':'مشاهده داشبورد', 'user:manage':'مدیریت کاربران', 'user:read':'مشاهده کاربران',
      'role:manage':'مدیریت نقش‌ها و دسترسی‌ها', 'audit:read':'مشاهده گزارش فعالیت ادمین‌ها',
      'content:read':'مشاهده مقالات و اخبار', 'content:manage':'ایجاد و ویرایش مقالات و اخبار',
      'faq:manage':'مدیریت پرسش و پاسخ مقالات', 'news_questions:manage':'مدیریت پرسش‌های اخبار',
      'home:manage':'مدیریت صفحه اصلی', 'home_banner:manage':'مدیریت اسلایدر بنر',
      'home_testimonial:manage':'مدیریت نظرات صفحه اصلی', 'home_media:manage':'مدیریت رسانه‌ها',
      'home_benefit:manage':'مدیریت مزایای مبین خودرو', 'branch:manage':'مدیریت شعب و اطلاعات نقشه', 'review:manage':'مدیریت نظرات درباره ما و تماس با ما',
      'media:upload':'بارگذاری تصاویر', 'brand:manage':'مدیریت برندها', 'car:manage':'مدیریت خودروها',
      'car_model:manage':'مدیریت مدل خودروها', 'product:manage':'مدیریت محصولات', 'product:edit':'ویرایش محصولات',
      'catalog:manage':'مدیریت دسته‌بندی کاتالوگ', 'installment:manage':'مدیریت طرح‌های اقساط',
      'price:update':'بروزرسانی قیمت‌ها', 'navigation:manage':'مدیریت ناوبری', 'menu:manage':'مدیریت منوها',
      'slider:manage':'مدیریت اسلایدرها', 'footer:manage':'مدیریت فوتر', 'api_key:manage':'مدیریت کلیدهای API', 'seo:manage':'مدیریت کامل SEO سایت',
    };
    return labels[value] || value;
  }

  @Get('users')
  @AnyPermissions(Permission.USER_READ, Permission.USER_MANAGE, Permission.ROLE_MANAGE)
  async listUsers(@Query('page') page = '1', @Query('limit') limit = '20', @Query('role') role?: string, @Query('search') search?: string) {
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const result: any = await this.users.findAll(safePage, safeLimit, role as UserRole, search);
    return { items: result.docs || [], page: result.page || safePage, limit: result.limit || safeLimit, total: result.totalDocs || 0, totalPages: result.totalPages || 0 };
  }

  @Post('users')
  @Permissions(Permission.USER_MANAGE)
  async createUser(@Body() dto: CreateUserDto, @Req() req: any) {
    const role = dto.role || UserRole.OPERATOR;
    if (![UserRole.ADMIN, UserRole.OPERATOR].includes(role as any)) throw new BadRequestException('در حال حاضر فقط نقش ادمین و اپراتور قابل ایجاد است');
    if (req.user.role !== UserRole.SUPER_ADMIN && role !== UserRole.OPERATOR) throw new BadRequestException('ادمین فقط می‌تواند اپراتور ایجاد کند');
    const safeDto: any = { ...dto, permissions: req.user.role === UserRole.SUPER_ADMIN ? (dto.permissions || []) : (dto.permissions || []).filter((p: string) => (req.user.permissions || []).includes(p)) };
    return this.users.create(safeDto, req.user);
  }

  @Patch('users/:id')
  @AnyPermissions(Permission.USER_MANAGE, Permission.ROLE_MANAGE)
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto, @Req() req: any) {
    if (dto.role && req.user.role !== UserRole.SUPER_ADMIN && !(req.user.permissions || []).includes(Permission.ROLE_MANAGE)) {
      throw new ForbiddenException('برای تغییر نقش کاربران، مجوز مدیریت نقش‌ها لازم است');
    }
    if (dto.role && ![UserRole.ADMIN, UserRole.OPERATOR].includes(dto.role as any)) throw new BadRequestException('نقش انتخاب‌شده مجاز نیست');
    if (req.user.role !== UserRole.SUPER_ADMIN && dto.role && dto.role !== UserRole.OPERATOR) throw new BadRequestException('ادمین فقط می‌تواند نقش اپراتور اختصاص دهد');
    const safeDto: any = { ...dto };
    if (Array.isArray(dto.permissions) && req.user.role !== UserRole.SUPER_ADMIN) safeDto.permissions = dto.permissions.filter((p: string) => (req.user.permissions || []).includes(p));
    return this.users.updateUser(id, safeDto, req.user);
  }

  @Patch('users/:id/permissions')
  @Permissions(Permission.ROLE_MANAGE)
  async updatePermissions(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const actorPermissions = req.user.role === UserRole.SUPER_ADMIN ? ALL_PERMISSIONS : (req.user.permissions || []);
    const permissions = Array.isArray(body?.permissions) ? body.permissions.filter((x: string) => ALL_PERMISSIONS.includes(x as any) && actorPermissions.includes(x)) : [];
    return this.users.setUserPermissions(id, permissions, body?.hasAdminPanelAccess !== false, req.user);
  }

  @Delete('users/:id')
  @Permissions(Permission.USER_MANAGE)
  async deleteUser(@Param('id') id: string, @Req() req: any) {
    return this.users.removeUser(id, req.user);
  }

  @Get('audit-logs')
  @Permissions(Permission.AUDIT_READ)
  async listAuditLogs(@Query('page') page = '1', @Query('limit') limit = '25', @Query('role') role?: string, @Query('search') search?: string) {
    const p = Math.max(1, Number(page) || 1), l = Math.min(100, Math.max(1, Number(limit) || 25));
    const filter: any = {};
    if (role) filter.actorRole = role;
    if (search) filter.$or = [
      { actorName: { $regex: search, $options: 'i' } },
      { actorPhone: { $regex: search, $options: 'i' } },
      { path: { $regex: search, $options: 'i' } },
      { action: { $regex: search, $options: 'i' } },
    ];
    const [items, total] = await Promise.all([
      this.auditLogs.find(filter).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
      this.auditLogs.countDocuments(filter),
    ]);
    return { items, page: p, limit: l, total, totalPages: Math.ceil(total / l) };
  }
}
