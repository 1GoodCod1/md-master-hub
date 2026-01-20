import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../../modules/audit/audit.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const user = request.user;

    if (this.shouldSkip(request.path)) {
      return next.handle();
    }

    const startTime = Date.now();

    return next.handle().pipe(
      tap(async (data) => {
        const duration = Date.now() - startTime;

        try {
          await this.auditService.log({
            userId: user?.id,
            action: `${request.method} ${request.path}`,
            entityType: 'HTTP_REQUEST',
            oldData: {
              method: request.method,
              path: request.path,
              query: request.query,
              params: request.params,
              body: this.sanitizeBody(request.body),
            },
            newData: {
              statusCode: response.statusCode,
              response: this.sanitizeResponse(data),
              duration,
            },
            ipAddress: request.ip,
            userAgent: request.get('user-agent'),
          });
        } catch (error) {
          console.error('Audit logging failed:', error);
        }
      }),
    );
  }

  private shouldSkip(path: string): boolean {
    const skippedPaths = [
      '/health',
      '/metrics',
      '/docs',
      '/admin',
      '/favicon.ico',
    ];
    
    return skippedPaths.some(skipPath => path.startsWith(skipPath));
  }

  private sanitizeBody(body: any): any {
    if (!body || typeof body !== 'object') return body;
    
    const sanitized = { ...body };
    const sensitiveFields = ['password', 'token', 'secret'];
    
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });
    
    return sanitized;
  }

  private sanitizeResponse(response: any): any {
    if (typeof response === 'string') {
      return response.length > 100 ? response.substring(0, 100) + '...' : response;
    }
    
    if (response && typeof response === 'object') {
      return { type: 'object', keys: Object.keys(response) };
    }
    
    return response;
  }
}