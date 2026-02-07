import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { VERIFIED_KEY } from '../decorators/verified.decorator';

interface RequestWithUser extends Request {
  user?: { role: string; isVerified: boolean };
}

@Injectable()
export class VerifiedGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<boolean>(VERIFIED_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);

    if (required === false || required === undefined) return true;

    const req = ctx.switchToHttp().getRequest<RequestWithUser>();
    const user = req.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (user.role === 'ADMIN') return true;

    if (!user.isVerified) {
      throw new ForbiddenException('Account verification required');
    }

    return true;
  }
}
