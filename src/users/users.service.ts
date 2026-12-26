import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { PaginateModel } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Permission, UserRole, ALL_PERMISSIONS } from './enums/role.enum';
import { buildPaginateOptions } from '../common/utils/pagination.helper';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: PaginateModel<UserDocument>,
  ) {}

  private normalizePhone(phone: string): string {
    const latin = String(phone || '')
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[\s\-()]/g, '');
    const digits = latin.replace(/[^0-9]/g, '');
    if (digits.startsWith('0098') && digits.length === 14) return `0${digits.slice(4)}`;
    if (digits.startsWith('98') && digits.length === 12) return `0${digits.slice(2)}`;
    return digits;
  }

  async findByPhone(phone: string) {
    const normalized = this.normalizePhone(phone);
    if (!normalized) return null;
    // Support legacy records saved with Persian digits or international +98 format.
    const candidates = [
      normalized,
      normalized.startsWith('0') ? `98${normalized.slice(1)}` : normalized,
      normalized.startsWith('0') ? `+98${normalized.slice(1)}` : normalized,
      normalized.startsWith('0') ? `0098${normalized.slice(1)}` : normalized,
    ];
    const direct = await this.userModel.findOne({ phone: { $in: candidates } }).exec();
    if (direct) return direct;
    // Fallback for old records that contain Persian/Arabic numerals or formatting characters.
    const allUsers = await this.userModel.find({}).exec();
    return allUsers.find((candidate) => this.normalizePhone(candidate.phone) === normalized) || null;
  }

  async findById(id: string) {
    const user = await this.userModel.findById(id).select('-password').exec();
    if (!user) throw new NotFoundException('کاربر یافت نشد');
    return user;
  }

  async findAll(page = 1, limit = 15, role?: UserRole, search?: string) {
    const query: Record<string, any> = {};
    const manageableRoles = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.OPERATOR];
    if (role && manageableRoles.includes(role)) query.role = role;
    else query.role = { $in: manageableRoles };
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    return this.userModel.paginate(query, {
      ...buildPaginateOptions(page, limit),
      select: '-password',
    });
  }

  async create(dto: CreateUserDto, actor: any) {
    const assignedRole = dto.role || UserRole.OPERATOR;
    if (assignedRole === UserRole.SUPER_ADMIN && actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('تنها سوپر ادمین می‌تواند نقش سوپر ادمین ایجاد کند');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const hasPanel =
      assignedRole !== UserRole.USER
        ? (dto.hasAdminPanelAccess ?? true)
        : (dto.hasAdminPanelAccess ?? false);

    const created = await this.userModel.create({
      ...dto,
      role: assignedRole,
      password: hashedPassword,
      hasAdminPanelAccess: hasPanel,
      permissions:
        assignedRole === UserRole.SUPER_ADMIN
          ? ALL_PERMISSIONS
          : (dto.permissions ?? []),
      isActive: dto.isActive ?? true,
    });

    const obj = created.toObject();
    delete obj.password;
    return obj;
  }

  async updateUser(id: string, dto: UpdateUserDto, actor: any) {
    const target = await this.userModel.findById(id).exec();
    if (!target) throw new NotFoundException('کاربر یافت نشد');

    if (target.role === UserRole.SUPER_ADMIN && actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('امکان ویرایش سوپر ادمین وجود ندارد');
    }
    if (target.role === UserRole.ADMIN && actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('فقط سوپر ادمین می‌تواند حساب ادمین را ویرایش کند');
    }

    if (dto.role === UserRole.SUPER_ADMIN && actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('فقط سوپر ادمین می‌تواند نقش سوپر ادمین بدهد');
    }

    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }

    const updated = await this.userModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .select('-password')
      .exec();

    return updated;
  }

  async removeUser(id: string, actor: any) {
    const target = await this.userModel.findById(id).exec();
    if (!target) throw new NotFoundException('کاربر یافت نشد');

    if (target.role === UserRole.SUPER_ADMIN || target.isProtected) {
      throw new ForbiddenException('سوپر ادمین قابل حذف نیست');
    }
    if (target.role === UserRole.ADMIN && actor.role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('فقط سوپر ادمین می‌تواند حساب ادمین را حذف کند');
    }

    if (target._id.toString() === actor.sub) {
      throw new BadRequestException('نمی‌توانید حساب کاربری خود را حذف کنید');
    }

    await this.userModel.findByIdAndDelete(id).exec();
    return { deletedId: id };
  }

  async changeOwnPassword(userId: string, newPassword: string) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new NotFoundException('کاربر یافت نشد');
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    return { changed: true };
  }

  async setUserPermissions(
    userId: string,
    permissions: Permission[],
    hasAdminPanelAccess?: boolean,
    actor?: any,
  ) {
    const target = await this.userModel.findById(userId).exec();
    if (!target) throw new NotFoundException('کاربر یافت نشد');
    if (target.role === UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('دسترسی‌های سوپر ادمین همیشه کامل است');
    }
    if (actor?.role !== UserRole.SUPER_ADMIN && target.role === UserRole.ADMIN) {
      throw new ForbiddenException('فقط سوپر ادمین می‌تواند دسترسی‌های ادمین را تغییر دهد');
    }
    target.permissions = permissions || [];
    if (typeof hasAdminPanelAccess === 'boolean') {
      target.hasAdminPanelAccess = hasAdminPanelAccess;
    }
    await target.save();
    return {
      id: target._id,
      permissions: target.permissions,
      hasAdminPanelAccess: target.hasAdminPanelAccess,
    };
  }
}
