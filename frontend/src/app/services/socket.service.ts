import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';

export interface SegmentDeltaEvent {
  segmentId: string;
  added: string[];
  removed: string[];
  totalAfter: number;
}

export interface SegmentUpdatedEvent {
  segmentId: string;
  totalAfter: number;
  addedCount: number;
  removedCount: number;
}

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private socket: Socket;
  private deltaSubject = new Subject<SegmentDeltaEvent>();
  private updatedSubject = new Subject<SegmentUpdatedEvent>();

  delta$ = this.deltaSubject.asObservable();
  updated$ = this.updatedSubject.asObservable();

  constructor() {
    const url = (window as any).__env?.apiUrl ?? 'http://localhost:3000';
    this.socket = io(`${url}/events`);

    this.socket.on('segment:delta', (data: SegmentDeltaEvent) => {
      this.deltaSubject.next(data);
    });

    this.socket.on('segment:updated', (data: SegmentUpdatedEvent) => {
      this.updatedSubject.next(data);
    });
  }

  subscribeToSegment(segmentId: string): void {
    this.socket.emit('subscribe', segmentId);
  }

  unsubscribeFromSegment(segmentId: string): void {
    this.socket.emit('unsubscribe', segmentId);
  }

  ngOnDestroy(): void {
    this.socket.disconnect();
  }
}
