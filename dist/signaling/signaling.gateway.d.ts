import { OnGatewayConnection, OnGatewayDisconnect } from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
export declare class SignalingGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private connectedUsersCount;
    private roomCapacities;
    private roomAdmins;
    private cleanupTimers;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinRoom(data: {
        roomId: string;
        capacity?: number;
    }, client: Socket): void;
    handleKick(data: {
        roomId: string;
        targetId: string;
    }, client: Socket): void;
    handleSignal(data: {
        roomId: string;
        signal: any;
    }, client: Socket): void;
    private startCleanupTimer;
}
