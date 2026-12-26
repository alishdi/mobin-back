import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiKeyDocument, hashApiKey } from '@/catalog/schemas/api-key.schema'

@Injectable()
export class ExternalApiKeyGuard implements CanActivate {
  constructor(
    @InjectModel('ApiKey')
    private readonly apiKeyModel: Model<ApiKeyDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    const headerKey = req.headers['x-api-key'];
    const authHeader = req.headers['authorization'];

    let rawKey = '';
    if (typeof headerKey === 'string' && headerKey.trim()) {
      rawKey = headerKey.trim();
    } else if (
      typeof authHeader === 'string' &&
      authHeader.toLowerCase().startsWith('apikey ')
    ) {
      rawKey = authHeader.slice(7).trim();
    }

    if (!rawKey) {
      throw new UnauthorizedException('هدر x-api-key ارسال نشده است');
    }

    const keyHash = hashApiKey(rawKey);
    const keyDoc = await this.apiKeyModel
      .findOne({ keyHash, isActive: true })
      .lean()
      .exec();

    if (!keyDoc) {
      throw new UnauthorizedException('API Key نامعتبر یا غیرفعال است');
    }

    if (keyDoc.expiresAt && new Date(keyDoc.expiresAt) < new Date()) {
      throw new UnauthorizedException('تاریخ انقضای API Key به پایان رسیده است');
    }

    const scopes = Array.isArray(keyDoc.scopes) ? keyDoc.scopes : [];
    const path = String(req.originalUrl || req.url || '');
    const method = String(req.method || 'GET').toUpperCase();
    const has = (scope: string) => scopes.includes('*') || scopes.includes(scope);
    const isLegacyPriceWrite = /\/price(?:[/?]|$)/i.test(path) && method !== 'GET';
    const isLegacySourcePriceWrite = /\/prices\/(?:mobin|external)(?:[/?]|$)/i.test(path) && method !== 'GET';
    const isPriceRead = /\/(?:price|price-history|prices)(?:[/?]|$)/i.test(path) && method === 'GET';
    const isPriceWrite = isLegacyPriceWrite || isLegacySourcePriceWrite;
    const required: string[] = [];

    if (/\/bulk-sync(?:[/?]|$)/i.test(path)) {
      required.push('catalog:write');
      const items = Array.isArray(req.body?.items) ? req.body.items : [];
      if (items.some((item: any) => typeof item?.price === 'number') &&
          !has('pricing:write') && !has('pricing:write:external') && !has('pricing:write:mobin')) {
        throw new UnauthorizedException('این API Key مجوز تغییر قیمت خودرو را ندارد');
      }
    } else if (isPriceRead) {
      required.push('pricing:read');
    } else if (isPriceWrite) {
      if (!has('pricing:write') && !has('pricing:write:external') && !has('pricing:write:mobin')) {
        throw new UnauthorizedException('این API Key مجوز تغییر قیمت خودرو را ندارد');
      }
    } else {
      required.push(method === 'GET' ? 'catalog:read' : 'catalog:write');
    }

    const missingScopes = required.filter((scope) => !has(scope));
    if (missingScopes.length) {
      throw new UnauthorizedException(`این API Key مجوزهای لازم را ندارد: ${missingScopes.join(', ')}`);
    }

    const forwardedFor = req.headers['x-forwarded-for'];
    const ip =
      (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor) ||
      req.ip ||
      '';

    await this.apiKeyModel
      .updateOne(
        { _id: keyDoc._id },
        { $set: { lastUsedAt: new Date(), lastIp: String(ip) } },
      )
      .exec();

    req.externalClient = keyDoc;
    return true;
  }
}