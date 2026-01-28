import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SignalingGateway } from './signaling/signaling.gateway';

@Module({
  imports: [
    // This line alone handles the .env file loading!
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env', 
    }),
  ],
  providers: [SignalingGateway],
})
export class AppModule {}