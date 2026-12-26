import {
  Controller,
  Post,
  Patch,
  Get,
  Body,
  Res,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiCookieAuth, ApiConsumes } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly cookieName: string;

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {
    this.cookieName = this.configService.get<string>('COOKIE_NAME') || 'mk_access_token';
  }

  @Post('login')
  @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
  @ApiOperation({ summary: 'ورود کاربر/ادمین با JWT (اعتبار ۱ روزه) و کوکی' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto.phone, dto.password);
    res.cookie(this.cookieName, result.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });
    return result;
  }

  @Post('logout')
  @ApiOperation({ summary: 'خروج و پاک کردن کوکی احراز هویت' })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(this.cookieName);
    return { loggedOut: true };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'اطلاعات کاربر جاری (نمایش رمز سوپرادمین از env برای سوپرادمین)' })
  me(@Req() req: any) {
    return this.authService.getProfile(req.user);
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
  @ApiBearerAuth()
  @ApiCookieAuth()
  @ApiOperation({ summary: 'تغییر رمز عبور توسط کاربر دارای دسترسی پنل' })
  changePassword(@Req() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.sub, dto.newPassword);
  }
}
