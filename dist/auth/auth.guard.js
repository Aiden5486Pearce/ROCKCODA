"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiKeyGuard = void 0;
const common_1 = require("@nestjs/common");
let ApiKeyGuard = class ApiKeyGuard {
    canActivate(context) {
        const client = context.switchToWs().getClient();
        const rawToken = client.handshake.auth?.token ||
            client.handshake.query?.token;
        const receivedToken = String(rawToken || '').trim();
        const expectedToken = String(process.env.API_KEY || '').trim();
        const isValid = receivedToken === expectedToken;
        if (!isValid) {
            console.log(`❌ Auth Failed. Received: [${receivedToken}], Expected: [${expectedToken}]`);
        }
        return isValid;
    }
};
exports.ApiKeyGuard = ApiKeyGuard;
exports.ApiKeyGuard = ApiKeyGuard = __decorate([
    (0, common_1.Injectable)()
], ApiKeyGuard);
//# sourceMappingURL=auth.guard.js.map