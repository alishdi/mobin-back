import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { PERMISSIONS_KEY, ANY_PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { UserRole, Permission } from '../../users/enums/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);
    const anyPermissions = this.reflector.getAllAndOverride<Permission[]>(ANY_PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('دسترسی غیرمجاز');
    }

    if (user.role === UserRole.SUPER_ADMIN) {
      return true;
    }

    if (user.role !== UserRole.SUPER_ADMIN && !user.hasAdminPanelAccess) {
      throw new ForbiddenException('دسترسی پنل مدیریت برای این حساب فعال نیست');
    }

    if (requiredRoles && requiredRoles.length > 0) {
      if (!requiredRoles.includes(user.role)) {
        throw new ForbiddenException('نقش کاربری شما اجازه ورود به این بخش را ندارد');
      }
    }

    const userPerms: string[] = user.permissions || [];
    if (requiredPermissions && requiredPermissions.length > 0 && !requiredPermissions.every((p) => userPerms.includes(p))) {
      throw new ForbiddenException('مجوز دسترسی لازم به شما داده نشده است');
    }
    if (anyPermissions && anyPermissions.length > 0 && !anyPermissions.some((p) => userPerms.includes(p))) {
      throw new ForbiddenException('هیچ‌یک از مجوزهای لازم برای این عملیات به شما داده نشده است');
    }

    return true;
  }
}
