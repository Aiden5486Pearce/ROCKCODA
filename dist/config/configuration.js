"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    port: parseInt(process.env.PORT || '4001', 10),
    apiKey: process.env.API_KEY || '',
});
//# sourceMappingURL=configuration.js.map