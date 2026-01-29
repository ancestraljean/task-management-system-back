import { Module, Global } from '@nestjs/common';
import { dynamoDBProvider } from './dynamodb.provider';

@Global()
@Module({
  providers: [dynamoDBProvider],
  exports: [dynamoDBProvider],
})
export class DynamoDBModule {}
