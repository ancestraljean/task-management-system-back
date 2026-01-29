import { Injectable, Inject } from '@nestjs/common';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { BaseDynamoDBRepository } from '../../database/dynamodb/base-dynamodb.repository';
import { Notification } from '../entities/notification.entity';
import { AppConfigService } from '../../config/config.service';
import { DYNAMODB_CLIENT } from '../../database/dynamodb/dynamodb.provider';

@Injectable()
export class NotificationsRepository extends BaseDynamoDBRepository<Notification> {
  constructor(
    @Inject(DYNAMODB_CLIENT) client: DynamoDBDocumentClient,
    configService: AppConfigService,
  ) {
    super(client, configService.notificationsTableName);
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    return this.query({
      IndexName: 'userId-createdAt-index',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false,
    });
  }

  async findUnreadByUserId(userId: string): Promise<Notification[]> {
    const notifications = await this.findByUserId(userId);
    return notifications.filter((n) => !n.read);
  }
}
