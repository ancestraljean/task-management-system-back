export interface IEvent<T = unknown> {
  readonly name: string;
  readonly payload: T;
  readonly timestamp: Date;
  readonly metadata?: Record<string, unknown>;
}

export class BaseEvent<T> implements IEvent<T> {
  readonly timestamp: Date;

  constructor(
    readonly name: string,
    readonly payload: T,
    readonly metadata?: Record<string, unknown>,
  ) {
    this.timestamp = new Date();
  }
}
