import { Provider } from '@nestjs/common';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { AppConfigService } from '../../config/config.service';

export const DYNAMODB_CLIENT = 'DYNAMODB_CLIENT';

export const dynamoDBProvider: Provider = {
  provide: DYNAMODB_CLIENT,
  useFactory: (configService: AppConfigService): DynamoDBDocumentClient => {
    const client = new DynamoDBClient({
      endpoint: configService.dynamodbEndpoint,
      region: configService.dynamodbRegion,
      credentials: {
        accessKeyId: configService.dynamodbAccessKeyId,
        secretAccessKey: configService.dynamodbSecretAccessKey,
      },
    });

    return DynamoDBDocumentClient.from(client, {
      marshallOptions: {
        removeUndefinedValues: true,
      },
    });
  },
  inject: [AppConfigService],
};
