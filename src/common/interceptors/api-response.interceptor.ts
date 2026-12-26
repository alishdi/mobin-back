import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';
import { ApiResponse } from '../interfaces/api-response.interface';

@Injectable()
export class ApiResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    const response = ctx.getResponse();

    const customMessage = this.reflector.get<string>(
      RESPONSE_MESSAGE_KEY,
      context.getHandler(),
    );

    return next.handle().pipe(
      map((payload) => {
        const hasPagination =
          payload &&
          typeof payload === 'object' &&
          'docs' in payload &&
          'totalDocs' in payload;

        const isWrapped =
          payload &&
          typeof payload === 'object' &&
          'data' in payload &&
          'message' in payload;

        return {
          success: true,
          statusCode: response.statusCode || 200,
          message:
            (isWrapped ? payload.message : payload?.message) ||
            customMessage ||
            'عملیات با موفقیت انجام شد',
          data: hasPagination
            ? payload.docs
            : isWrapped
              ? payload.data
              : payload ?? null,
          meta: hasPagination
            ? {
                totalDocs: payload.totalDocs,
                limit: payload.limit,
                totalPages: payload.totalPages,
                page: payload.page,
                pagingCounter: payload.pagingCounter,
                hasPrevPage: payload.hasPrevPage,
                hasNextPage: payload.hasNextPage,
                prevPage: payload.prevPage,
                nextPage: payload.nextPage,
              }
            : payload?.meta,
          timestamp: new Date().toISOString(),
          path: request.originalUrl || request.url,
        };
      }),
    );
  }
}
