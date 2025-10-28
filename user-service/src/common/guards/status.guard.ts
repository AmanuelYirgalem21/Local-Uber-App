import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class StatusGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const requiredStatuses = this.reflector.get<string[]>('statuses', ctx.getHandler());
    if (!requiredStatuses) return true;

    const { user } = ctx.switchToHttp().getRequest();

    if (!requiredStatuses.includes(user.status)) {
      throw new ForbiddenException('Your current status cannot access this resource');
    }

    return true;
  }
}
