"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const signaling_gateway_1 = require("./signaling.gateway");
describe('SignalingGateway', () => {
    let gateway;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [signaling_gateway_1.SignalingGateway],
        }).compile();
        gateway = module.get(signaling_gateway_1.SignalingGateway);
    });
    it('should be defined', () => {
        expect(gateway).toBeDefined();
    });
});
//# sourceMappingURL=signaling.gateway.spec.js.map