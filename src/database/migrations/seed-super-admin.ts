import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { AppModule } from '../../app.module';
import { User } from '../../users/schemas/user.schema';
import { UserRole, ALL_PERMISSIONS } from '../../users/enums/role.enum';

function normalizePhone(value: string): string {
  const latin = String(value || '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\s\-()]/g, '');
  const digits = latin.replace(/[^0-9]/g, '');
  if (digits.startsWith('0098') && digits.length === 14) return `0${digits.slice(4)}`;
  if (digits.startsWith('98') && digits.length === 12) return `0${digits.slice(2)}`;
  return digits;
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    const config = app.get(ConfigService);
    const userModel = app.get(getModelToken(User.name));

    const configuredPhone = config.get<string>('SUPER_ADMIN_PHONE') || '';
    const rawPassword = config.get<string>('SUPER_ADMIN_PASSWORD') || '';
    const fullName = config.get<string>('SUPER_ADMIN_NAME') || 'سوپر ادمین';
    const phone = normalizePhone(configuredPhone);

    if (!/^09\d{9}$/.test(phone)) {
      throw new Error('SUPER_ADMIN_PHONE باید شماره موبایل معتبر ایران باشد.');
    }
    if (rawPassword.length < 6) {
      throw new Error('SUPER_ADMIN_PASSWORD باید حداقل ۶ کاراکتر باشد.');
    }

    // Hash the configured password on every seed run so an existing account
    // is brought back in sync with .env instead of keeping an obsolete hash.
    const hashedPassword = await bcrypt.hash(rawPassword, 12);
    const candidates = [
      phone,
      `98${phone.slice(1)}`,
      `+98${phone.slice(1)}`,
      `0098${phone.slice(1)}`,
      configuredPhone,
    ];

    const existing = await userModel.findOne({ phone: { $in: candidates } }).exec();
    if (!existing) {
      await userModel.create({
        fullName,
        phone,
        password: hashedPassword,
        role: UserRole.SUPER_ADMIN,
        permissions: ALL_PERMISSIONS,
        hasAdminPanelAccess: true,
        isActive: true,
        isProtected: true,
      });
      console.log(`Super Admin created: ${phone}`);
    } else {
      existing.fullName = fullName;
      existing.phone = phone;
      existing.password = hashedPassword;
      existing.role = UserRole.SUPER_ADMIN;
      existing.permissions = ALL_PERMISSIONS;
      existing.hasAdminPanelAccess = true;
      existing.isActive = true;
      existing.isProtected = true;
      await existing.save();
      console.log(`Super Admin credentials synchronized from .env: ${phone}`);
    }
  } finally {
    await app.close();
  }
}

bootstrap().catch((error) => {
  console.error('Super admin seed failed:', error);
  process.exitCode = 1;
});
