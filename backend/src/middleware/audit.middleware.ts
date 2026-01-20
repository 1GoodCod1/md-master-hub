import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AuditService } from '../modules/audit/audit.service';

@Injectable()
export class AuditMiddleware implements NestMiddleware {
  constructor(private readonly auditService: AuditService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    
    if (this.shouldSkip(req.path)) {
      return next();
    }

    const oldWrite = res.write;
    const oldEnd = res.end;
    const chunks: Buffer[] = [];

    res.write = function(chunk: any, ...args: any[]) {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      return oldWrite.apply(res, [chunk, ...args]);
    };

    res.end = function(chunk?: any, ...args: any[]) {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      
      const responseBody = Buffer.concat(chunks).toString('utf8');
      
      process.nextTick(async () => {
        try {
          await this.auditService.log({
            userId: user?.id,
            action: `${req.method} ${req.path}`,
            entityType: 'HTTP_REQUEST',
            oldData: {
              method: req.method,
              path: req.path,
              query: req.query,
              params: req.params,
              body: this.sanitizeBody(req.body),
            },
            newData: {
              statusCode: res.statusCode,
              response: this.sanitizeResponse(responseBody),
            },
            ipAddress: req.ip,
            userAgent: req.get('user-agent'),
          });
        } catch (error) {
          // Don't crash the request
          console.error('Audit logging failed:', error);
        }
      });

      return oldEnd.apply(res, [chunk, ...args]);
    }.bind(this);

    next();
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
    if (!body) return body;
    
    const sanitized = { ...body };
    
    // Rmv sensitive data
    const sensitiveFields = ['password', 'token', 'secret', 'creditCard', 'cvv'];
    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });
    
    return sanitized;
  }

  private sanitizeResponse(response: string): any {
    try {
      const parsed = JSON.parse(response);
      return this.sanitizeBody(parsed);
    } catch {
      return response.substring(0, 100); // Truncate long res
    }
  }
}