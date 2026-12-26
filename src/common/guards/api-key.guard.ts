import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class ExternalApiKeyGuard implements CanActivate {
  constructor(
    @InjectModel('ApiKey') private readonly apiKeyModel: Model<any>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const rawKey =
      (req.headers['x-api-key'] as string) ||
      (req.headers['authorization']?.startsWith('ApiKey ')
        ? req.headers['authorization'].slice(7)
        : '');

    if (!rawKey || typeof rawKey !== 'string') {
      throw new UnauthorizedException('API Key ارسال نشده است');
    }

    const keyHash = crypto
      .createHash('sha256')
      .update(rawKey.trim())
      .digest('hex');

    const keyDoc: any = await this.apiKeyModel
      .findOne({ keyHash, isActive: true })
      .lean()
      .exec();

    if (!keyDoc) {
      throw new UnauthorizedException('API Key نامعتبر یا غیرفعال است');
    }

    if (keyDoc.expiresAt && new Date(keyDoc.expiresAt) < new Date()) {
      throw new UnauthorizedException('تاریخ انقضای API Key به پایان رسیده است');
    }

    if (
      Array.isArray(keyDoc.scopes) &&
      keyDoc.scopes.length > 0 &&
      !keyDoc.scopes.includes('catalog:write') &&
      !keyDoc.scopes.includes('*')
    ) {
      throw new UnauthorizedException('این کلید مجوز ویرایش کاتالوگ را ندارد');
    }

    await this.apiKeyModel
      .updateOne(
        { _id: keyDoc._id },
        { $set: { lastUsedAt: new Date(), lastIp: req.ip || '' } },
      )
      .exec();

    req.externalClient = keyDoc;
    return true;
  }
}