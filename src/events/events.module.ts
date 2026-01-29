import { Module, Global } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { EventEmitterBus } from './implementations/event-emitter.bus';
import { EVENT_BUS } from './interfaces/event-bus.interface';

@Global()
@Module({
  imports: [
    EventEmitterModule.forRoot({
      wildcard: true,
      delimiter: '.',
      maxListeners: 10,
      verboseMemoryLeak: true,
    }),
  ],
  providers: [
    {
      provide: EVENT_BUS,
      useClass: EventEmitterBus,
    },
  ],
  exports: [EVENT_BUS],
})
export class EventsModule {}
