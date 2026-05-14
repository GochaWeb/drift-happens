import {
  WebSocketGateway, WebSocketServer,
  OnGatewayConnection, OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { SegmentDelta } from '../evaluation/delta.service';

/**
 * EventsGateway
 *
 * Socket.IO gateway — delta event-ებს უგზავნის Angular UI-ს.
 *
 * Events:
 *   segment:delta  — { segmentId, added[], removed[], totalAfter }
 *   segment:refresh — { segmentId }  (full reload hint)
 *
 * Angular-ი subscribe-ავს segment_id-ით:
 *   socket.emit('subscribe', segmentId)
 *   → room: `segment:${segmentId}`
 */
@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/events',
})
export class EventsGateway
  implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);

    // კლიენტი სეგმენტს subscribe-ავს
    client.on('subscribe', (segmentId: string) => {
      client.join(`segment:${segmentId}`);
      this.logger.debug(`${client.id} subscribed to segment:${segmentId}`);
    });

    client.on('unsubscribe', (segmentId: string) => {
      client.leave(`segment:${segmentId}`);
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // EvaluationProcessor-ი გამოიძახებს delta-ს შემდეგ
  emitDelta(delta: SegmentDelta): void {
    // სეგმენტის room-ში
    this.server
      .to(`segment:${delta.segmentId}`)
      .emit('segment:delta', delta);

    // broadcast ყველასთვის (dashboard-ის counter-ისთვის)
    this.server.emit('segment:updated', {
      segmentId: delta.segmentId,
      totalAfter: delta.totalAfter,
      addedCount: delta.added.length,
      removedCount: delta.removed.length,
    });

    this.logger.log(
      `Emitted delta for ${delta.segmentId}: ` +
      `+${delta.added.length}/-${delta.removed.length}`,
    );
  }
}
