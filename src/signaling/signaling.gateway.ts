import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { UseGuards } from "@nestjs/common";
import { ApiKeyGuard } from "../auth/auth.guard";

@WebSocketGateway({
  cors: { origin: "*" },
})
@UseGuards(ApiKeyGuard)
export class SignalingGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedUsersCount = 0;
  private roomCapacities = new Map<string, number>();
  private roomAdmins = new Map<string, string>(); // roomId -> socketId (Admin)
  private cleanupTimers = new Map<string, NodeJS.Timeout>(); // roomId -> Timer

  handleConnection(client: Socket) {
    this.connectedUsersCount++;
    console.log(`✅ User connected: ${client.id}`);
    console.log(`📊 Total Users Online: ${this.connectedUsersCount}`);
  }

  handleDisconnect(client: Socket) {
    this.connectedUsersCount--;
    const adapter = this.server.sockets.adapter;
    const rooms = adapter.rooms;

    this.roomCapacities.forEach((_, roomId) => {
      // If the room is empty (no longer in adapter), start the cleanup timer
      if (!rooms.has(roomId)) {
        this.startCleanupTimer(roomId);
      }
    });

    console.log(`❌ User disconnected: ${client.id}`);
    console.log(`📊 Total Users Online: ${this.connectedUsersCount}`);
  }

  @SubscribeMessage("join-room")
  handleJoinRoom(
    @MessageBody() data: { roomId: string; capacity?: number },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, capacity } = data;
    const room = this.server.sockets.adapter.rooms.get(roomId);
    const numClients = room ? room.size : 0;

    // 1. Assign Admin if the room is new
    if (numClients === 0) {
      this.roomCapacities.set(roomId, capacity);
      this.roomAdmins.set(roomId, client.id);
      
      // Cancel any pending cleanup if someone joins before the timer ends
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
    
    // Tell the client if they are the admin
    client.emit("joined", { 
      roomId, 
      isAdmin: this.roomAdmins.get(roomId) === client.id 
    });

    client.to(roomId).emit("user-joined", { userId: client.id });
  }

  @SubscribeMessage("kick-user")
  handleKick(
    @MessageBody() data: { roomId: string; targetId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const adminId = this.roomAdmins.get(data.roomId);

    // 1. Check if the requester is the admin
    if (client.id !== adminId) {
      client.emit("error", { message: "Unauthorized: Only admins can kick." });
      return;
    }

    // 2. Find and remove the target user
    const targetSocket = this.server.sockets.sockets.get(data.targetId);
    if (targetSocket) {
      targetSocket.leave(data.roomId);
      targetSocket.emit("kicked", { roomId: data.roomId });
      this.server.to(data.roomId).emit("user-left", { userId: data.targetId });
      console.log(`🚫 Admin ${client.id} kicked ${data.targetId} from ${data.roomId}`);
    }
  }

  @SubscribeMessage("signal")
  handleSignal(
    @MessageBody() data: { roomId: string; signal: any },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.roomId).emit("signal", {
      senderId: client.id,
      signal: data.signal,
    });
  }

  private startCleanupTimer(roomId: string) {
    if (this.cleanupTimers.has(roomId)) return;

    console.log(`🕒 Room ${roomId} empty. Closing in 60 seconds...`);
    
    const timer = setTimeout(() => {
      this.roomCapacities.delete(roomId);
      this.roomAdmins.delete(roomId);
      this.cleanupTimers.delete(roomId);
      console.log(`🗑️ Room ${roomId} metadata permanently cleared.`);
    }, 60000); // 1 minute delay

    this.cleanupTimers.set(roomId, timer);
  }
}