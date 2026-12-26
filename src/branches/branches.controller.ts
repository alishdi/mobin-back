import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { isValidObjectId, Model } from 'mongoose';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { Permission, UserRole } from '../users/enums/role.enum';
import { Branch, BranchDocument } from './schemas/branch.schema';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';

const ADMIN_ROLES = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR];

@ApiTags('Branches')
@Controller()
export class BranchesController {
  constructor(@InjectModel(Branch.name) private readonly branches: Model<BranchDocument>) {}

  @Get('branches')
  @ApiOperation({ summary: 'دریافت شعب فعال مبین خودرو برای نمایش در سایت' })
  @ApiQuery({ name: 'city', required: false, description: 'فیلتر براساس شهر' })
  @ApiQuery({ name: 'province', required: false, description: 'فیلتر براساس استان' })
  async publicBranches(@Query('city') city?: string, @Query('province') province?: string) {
    const filter: Record<string, any> = { isActive: true };
    if (city?.trim()) filter.city = city.trim();
    if (province?.trim()) filter.province = province.trim();
    return this.branches.find(filter).sort({ order: 1, name: 1 }).lean().exec();
  }

  @Get('branches/:slug')
  @ApiOperation({ summary: 'دریافت اطلاعات یک شعبه فعال براساس شناسه' })
  @ApiParam({ name: 'slug', example: 'qeytariyeh' })
  async publicBranch(@Param('slug') slug: string) {
    const branch = await this.branches.findOne({ slug, isActive: true }).lean().exec();
    if (!branch) throw new NotFoundException('شعبه موردنظر پیدا نشد');
    return branch;
  }

  @Get('admin/branches')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Permissions(Permission.BRANCH_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'دریافت تمام شعب شامل شعب غیرفعال (ادمین)' })
  async adminBranches() {
    return this.branches.find().sort({ order: 1, createdAt: 1 }).lean().exec();
  }

  @Post('admin/branches')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Permissions(Permission.BRANCH_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'ایجاد شعبه جدید' })
  @ApiBody({ type: CreateBranchDto })
  async createBranch(@Body() dto: CreateBranchDto) {
    const hasLatitude = dto.latitude !== undefined && dto.latitude !== null;
    const hasLongitude = dto.longitude !== undefined && dto.longitude !== null;
    if (hasLatitude !== hasLongitude) throw new BadRequestException('برای ثبت موقعیت جغرافیایی، طول و عرض جغرافیایی باید با هم ارسال شوند');
    try {
      return await this.branches.create({
        ...dto,
        slug: dto.slug.trim(),
        name: dto.name.trim(),
        city: dto.city?.trim() || 'تهران',
        province: dto.province?.trim() || '',
        address: dto.address.trim(),
        phone: dto.phone.trim(),
        secondaryPhone: dto.secondaryPhone?.trim() || '',
        mapUrl: dto.mapUrl?.trim() || '',
        workingHours: dto.workingHours?.trim() || '',
        description: dto.description?.trim() || '',
        order: dto.order ?? 0,
        isActive: dto.isActive ?? true,
      });
    } catch (error: any) {
      if (error?.code === 11000) throw new ConflictException('این شناسه شعبه قبلاً ثبت شده است');
      throw error;
    }
  }

  @Patch('admin/branches/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Permissions(Permission.BRANCH_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'ویرایش اطلاعات شعبه' })
  @ApiParam({ name: 'id', description: 'شناسه MongoDB شعبه' })
  @ApiBody({ type: UpdateBranchDto })
  async updateBranch(@Param('id') id: string, @Body() dto: UpdateBranchDto) {
    if (!isValidObjectId(id)) throw new BadRequestException('شناسه شعبه معتبر نیست');
    const current = await this.branches.findById(id).select('latitude longitude').lean().exec();
    if (!current) throw new NotFoundException('شعبه موردنظر پیدا نشد');
    const latitude = dto.latitude !== undefined ? dto.latitude : current.latitude;
    const longitude = dto.longitude !== undefined ? dto.longitude : current.longitude;
    if ((latitude !== undefined && latitude !== null) !== (longitude !== undefined && longitude !== null)) {
      throw new BadRequestException('برای ثبت موقعیت جغرافیایی، طول و عرض جغرافیایی باید با هم ارسال شوند');
    }
    const update: Record<string, any> = { ...dto };
    for (const key of Object.keys(update)) {
      if (typeof update[key] === 'string') update[key] = update[key].trim();
    }
    try {
      const branch = await this.branches.findByIdAndUpdate(
        id,
        { $set: update },
        { new: true, runValidators: true, context: 'query' },
      ).lean().exec();
      if (!branch) throw new NotFoundException('شعبه موردنظر پیدا نشد');
      return branch;
    } catch (error: any) {
      if (error?.code === 11000) throw new ConflictException('این شناسه شعبه قبلاً برای شعبه دیگری ثبت شده است');
      throw error;
    }
  }

  @Delete('admin/branches/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...ADMIN_ROLES)
  @Permissions(Permission.BRANCH_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'حذف شعبه' })
  @ApiParam({ name: 'id', description: 'شناسه MongoDB شعبه' })
  async deleteBranch(@Param('id') id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('شناسه شعبه معتبر نیست');
    const deleted = await this.branches.findByIdAndDelete(id).lean().exec();
    if (!deleted) throw new NotFoundException('شعبه موردنظر پیدا نشد');
    return { deleted: true, id };
  }
}
