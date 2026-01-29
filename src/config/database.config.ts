import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  dynamodb: {
    endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
    region: process.env.DYNAMODB_REGION || 'us-east-1',
    accessKeyId: process.env.DYNAMODB_ACCESS_KEY_ID || 'local',
    secretAccessKey: process.env.DYNAMODB_SECRET_ACCESS_KEY || 'local',
  },
  tables: {
    tasks: process.env.TASKS_TABLE_NAME || 'tasks',
    notifications: process.env.NOTIFICATIONS_TABLE_NAME || 'notifications',
  },
}));
