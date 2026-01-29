import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class AppConfigService {
  constructor(private configService: NestConfigService) {}

  get port(): number {
    return this.configService.get<number>('app.port', 3000);
  }

  get nodeEnv(): string {
    return this.configService.get<string>('app.nodeEnv', 'development');
  }

  get reminderHoursBefore(): number {
    return this.configService.get<number>('app.reminderHoursBefore', 24);
  }

  get dynamodbEndpoint(): string {
    return this.configService.get<string>(
      'database.dynamodb.endpoint',
      'http://localhost:8000',
    );
  }

  get dynamodbRegion(): string {
    return this.configService.get<string>(
      'database.dynamodb.region',
      'us-east-1',
    );
  }

  get dynamodbAccessKeyId(): string {
    return this.configService.get<string>(
      'database.dynamodb.accessKeyId',
      'local',
    );
  }

  get dynamodbSecretAccessKey(): string {
    return this.configService.get<string>(
      'database.dynamodb.secretAccessKey',
      'local',
    );
  }

  get tasksTableName(): string {
    return this.configService.get<string>('database.tables.tasks', 'tasks');
  }

  get notificationsTableName(): string {
    return this.configService.get<string>(
      'database.tables.notifications',
      'notifications',
    );
  }
}
