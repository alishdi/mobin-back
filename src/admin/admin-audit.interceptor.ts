import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Observable, tap } from 'rxjs';
import { AdminAuditLog } from './admin-audit.schema';

@Injectable()
export class AdminAuditInterceptor implements NestInterceptor {
  constructor(@InjectModel(AdminAuditLog.name) private readonly logs: Model<AdminAuditLog>) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();
    const method = String(req.method || '').toUpperCase();
    const path = String(req.originalUrl || req.url || '');
    const actor = req.user || {};
    const isAdminActor = ['super_admin', 'admin', 'operator'].includes(String(actor.role || ''));
    const isAdminMutation = isAdminActor && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !path.includes('/auth/');
    if (!isAdminMutation) return next.handle();
    const keys = req.body && typeof req.body === 'object' ? Object.keys(req.body).filter((key) => !['password', 'token', 'accessToken'].includes(key)) : [];
    const action = `${method} ${path.split('?')[0]}`;
    const record = {
      actorId: String(actor.sub || ''), actorName: String(actor.fullName || ''),
      actorPhone: String(actor.phone || ''), actorRole: String(actor.role || ''),
      method, path: path.split('?')[0], action, entity: keys.join(', ') || Object.values(req.params || {}).join(', '),
      success: true, ip: String(req.ip || req.socket?.remoteAddress || ''),
      userAgent: String(req.headers?.['user-agent'] || ''),
    };
    return next.handle().pipe(tap({
      next: () => { void this.logs.create({ ...record, success: Number(res.statusCode || 200) < 400 }).catch(() => undefined); },
      error: () => { void this.logs.create({ ...record, success: false }).catch(() => undefined); },
    }));
  }
}
