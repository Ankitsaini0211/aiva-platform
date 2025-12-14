import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();

        // Simple check - in real implementation, validate JWT token here
        // For now, we'll just check if authorization header exists
        const authHeader = request.headers.authorization;

        if (!authHeader) {
            return false;
        }

        // Extract user info from JWT (simplified - normally you'd verify the token)
        // This is a placeholder - proper JWT validation should be added
        request.user = {
            userId: request.headers['x-user-id'] || 'test-user-id',
        };

        return true;
    }
}
