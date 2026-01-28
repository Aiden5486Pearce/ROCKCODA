import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const client = context.switchToWs().getClient();
    
    // 1. Extract token from all possible locations
    const rawToken = 
      client.handshake.auth?.token || 
      client.handshake.query?.token;

    // 2. Ensure both sides are treated as strings and trimmed
    const receivedToken = String(rawToken || '').trim();
    const expectedToken = String(process.env.API_KEY || '').trim();

    const isValid = receivedToken === expectedToken;

    if (!isValid) {
      // This will help you see if there are hidden characters
      console.log(`❌ Auth Failed. Received: [${receivedToken}], Expected: [${expectedToken}]`);
    }

    return isValid;
  }
}