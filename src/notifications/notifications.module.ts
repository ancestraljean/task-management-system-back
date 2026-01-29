import { Module } from '@nestjs/common';
import { NotificationHandler } from './handlers/notification.handler';
import { NotificationsService } from './services/notifications.service';
import { NotificationsRepository } from './repositories/notifications.repository';

@Module({
  providers: [NotificationHandler, NotificationsService, NotificationsRepository],
  exports: [NotificationsService],
})
export class NotificationsModule {}
