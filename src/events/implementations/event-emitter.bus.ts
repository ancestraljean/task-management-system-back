import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { IEventBus } from '../interfaces/event-bus.interface';
import { IEvent, BaseEvent } from '../interfaces/event.interface';

@Injectable()
export class EventEmitterBus implements IEventBus {
  private readonly logger = new Logger(EventEmitterBus.name);

  constructor(private readonly eventEmitter: EventEmitter2) {}

  async emit<T>(event: IEvent<T>): Promise<void> {
    this.logger.debug(`Emitting event: ${event.name}`);
    this.eventEmitter.emit(event.name, event);
  }

  async emitByName<T>(eventName: string, payload: T): Promise<void> {
    const event = new BaseEvent(eventName, payload);
    await this.emit(event);
  }

  on<T>(eventName: string, handler: (event: IEvent<T>) => void): void {
    this.eventEmitter.on(eventName, handler);
  }

  off<T>(eventName: string, handler: (event: IEvent<T>) => void): void {
    this.eventEmitter.off(eventName, handler);
  }

  once<T>(eventName: string, handler: (event: IEvent<T>) => void): void {
    this.eventEmitter.once(eventName, handler);
  }
}
