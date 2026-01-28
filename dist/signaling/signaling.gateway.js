"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SignalingGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/auth.guard");
let SignalingGateway = class SignalingGateway {
    constructor() {
        this.connectedUsersCount = 0;
        this.roomCapacities = new Map();
        this.roomAdmins = new Map();
        this.cleanupTimers = new Map();
    }
    handleConnection(client) {
        this.connectedUsersCount++;
        console.log(`✅ User connected: ${client.id}`);
        console.log(`📊 Total Users Online: ${this.connectedUsersCount}`);
    }
    handleDisconnect(client) {
        this.connectedUsersCount--;
        const adapter = this.server.sockets.adapter;
        const rooms = adapter.rooms;
        this.roomCapacities.forEach((_, roomId) => {
            if (!rooms.has(roomId)) {
                this.startCleanupTimer(roomId);
            }
        });
        console.log(`❌ User disconnected: ${client.id}`);
        console.log(`📊 Total Users Online: ${this.connectedUsersCount}`);
    }
    handleJoinRoom(data, client) {
        const { roomId, capacity } = data;
        const room = this.server.sockets.adapter.rooms.get(roomId);
        const numClients = room ? room.size : 0;
        if (numClients === 0) {
            this.roomCapacities.set(roomId, capacity);
            this.roomAdmins.set(roomId, client.id);
            if (this.cleanupTimers.has(roomId)) {
                clearTimeout(this.cleanupTimers.get(roomId));
                this.cleanupTimers.delete(roomId);
                console.log(`♻️ Cleanup cancelled: Room ${roomId} reactivated.`);
            }
            console.log(`👑 User ${client.id} created room ${roomId} as Admin.`);
        }
        const allowedCapacity = this.roomCapacities.get(roomId) || 3;
        if (numClients >= allowedCapacity) {
            client.emit("error", {
                message: `Room ${roomId} is full. Max: ${allowedCapacity}`,
                code: "ROOM_FULL",
            });
            return;
        }
        client.join(roomId);
        console.log(`🏠 Room ${roomId}: ${numClients + 1}/${allowedCapacity}`);
        client.emit("joined", {
            roomId,
            isAdmin: this.roomAdmins.get(roomId) === client.id
        });
        client.to(roomId).emit("user-joined", { userId: client.id });
    }
    handleKick(data, client) {
        const adminId = this.roomAdmins.get(data.roomId);
        if (client.id !== adminId) {
            client.emit("error", { message: "Unauthorized: Only admins can kick." });
            return;
        }
        const targetSocket = this.server.sockets.sockets.get(data.targetId);
        if (targetSocket) {
            targetSocket.leave(data.roomId);
            targetSocket.emit("kicked", { roomId: data.roomId });
            this.server.to(data.roomId).emit("user-left", { userId: data.targetId });
            console.log(`🚫 Admin ${client.id} kicked ${data.targetId} from ${data.roomId}`);
        }
    }
    handleSignal(data, client) {
        client.to(data.roomId).emit("signal", {
            senderId: client.id,
            signal: data.signal,
        });
    }
    startCleanupTimer(roomId) {
        if (this.cleanupTimers.has(roomId))
            return;
        console.log(`🕒 Room ${roomId} empty. Closing in 60 seconds...`);
        const timer = setTimeout(() => {
            this.roomCapacities.delete(roomId);
            this.roomAdmins.delete(roomId);
            this.cleanupTimers.delete(roomId);
            console.log(`🗑️ Room ${roomId} metadata permanently cleared.`);
        }, 60000);
        this.cleanupTimers.set(roomId, timer);
    }
};
exports.SignalingGateway = SignalingGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], SignalingGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)("join-room"),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SignalingGateway.prototype, "handleJoinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)("kick-user"),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SignalingGateway.prototype, "handleKick", null);
__decorate([
    (0, websockets_1.SubscribeMessage)("signal"),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], SignalingGateway.prototype, "handleSignal", null);
exports.SignalingGateway = SignalingGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: { origin: "*" },
    }),
    (0, common_1.UseGuards)(auth_guard_1.ApiKeyGuard)
], SignalingGateway);
//# sourceMappingURL=signaling.gateway.js.map