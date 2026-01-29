import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { NotificationsRepository } from '../repositories/notifications.repository';
import { Notification, NotificationType } from '../entities/notification.entity';

export interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly notificationsRepository: NotificationsRepository,
  ) {}

  async create(params: CreateNotificationParams): Promise<Notification> {
    const notification: Notification = {
      id: uuidv4(),
      userId: params.userId,
      type: params.type,
      title: params.title,
      message: params.message,
      metadata: params.metadata || {},
      read: false,
      createdAt: new Date().toISOString(),
    };

    const created = await this.notificationsRepository.create(notification);
    this.logger.log(`Notification created: ${created.id} for user ${created.userId}`);
    return created;
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    return this.notificationsRepository.findByUserId(userId);
  }

  async findUnreadByUserId(userId: string): Promise<Notification[]> {
    return this.notificationsRepository.findUnreadByUserId(userId);
  }

  async markAsRead(id: string): Promise<Notification | null> {
    return this.notificationsRepository.update(id, { read: true });
  }
}
