import { IEvent } from './event.interface';

export interface IEventBus {
  emit<T>(event: IEvent<T>): Promise<void>;
  emitByName<T>(eventName: string, payload: T): Promise<void>;
  on<T>(eventName: string, handler: (event: IEvent<T>) => void): void;
  off<T>(eventName: string, handler: (event: IEvent<T>) => void): void;
  once<T>(eventName: string, handler: (event: IEvent<T>) => void): void;
}

export const EVENT_BUS = 'EVENT_BUS';
