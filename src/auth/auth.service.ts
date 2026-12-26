import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/enums/role.enum';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(phone: string, password: string) {
    const user = await this.usersService.findByPhone(phone);
    if (!user) {
      throw new UnauthorizedException('شماره موبایل یا رمز عبور اشتباه است');
    }

    if (!user.isActive) {
      throw new ForbiddenException('حساب کاربری شما غیرفعال شده است');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('شماره موبایل یا رمز عبور اشتباه است');
    }

    const payload = {
      sub: user._id.toString(),
      phone: user.phone,
      role: user.role,
    };

    const token = await this.jwtService.signAsync(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '1d',
    });

    const responseUser: Record<string, any> = {
      id: user._id,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      permissions: user.permissions,
      hasAdminPanelAccess: user.hasAdminPanelAccess,
      isActive: user.isActive,
    };

    return {
      accessToken: token,
      expiresIn: '1d',
      user: responseUser,
    };
  }

  async changePassword(userId: string, newPassword: string) {
    return this.usersService.changeOwnPassword(userId, newPassword);
  }

  async getProfile(user: any) {
    const result: Record<string, any> = { ...user };
    return result;
  }
}
