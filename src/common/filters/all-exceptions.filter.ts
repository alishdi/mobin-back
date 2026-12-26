import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'خطای داخلی سرور رخ داده است';
    let errorCode = 'INTERNAL_SERVER_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const r = res as any;
        message = r.message || message;
        errorCode = r.error || HttpStatus[status] || errorCode;
      }
    } else if ((exception as any)?.code === 11000) {
      status = HttpStatus.CONFLICT;
      errorCode = 'DUPLICATE_KEY';
      const field =
        Object.keys((exception as any)?.keyPattern || {})[0] || 'فیلد';
      message = `مقدار وارد شده برای ${field} تکراری است`;
    } else if ((exception as any)?.name === 'ValidationError') {
      status = HttpStatus.BAD_REQUEST;
      errorCode = 'MONGO_VALIDATION_ERROR';
      message = 'اطلاعات ارسال شده در دیتابیس معتبر نیست';
      const validationErrors = Object.entries((exception as any)?.errors || {})
        .map(([path, value]: [string, any]) => `${path}: ${value?.message || 'validation failed'}`)
        .join('; ');
      this.logger.warn(
        `Mongoose validation failed [${request.method} ${request.originalUrl}]: ${validationErrors || (exception as any)?.message || 'unknown validation error'}`,
      );
    } else if (exception instanceof Error) {
      this.logger.error(
        `Unhandled Error [${request.method} ${request.originalUrl}]: ${exception.message}`,
        exception.stack,
      );
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      errorCode,
      message: Array.isArray(message) ? message.join(' | ') : message,
      data: null,
      timestamp: new Date().toISOString(),
      path: request.originalUrl || request.url,
    });
  }
}
