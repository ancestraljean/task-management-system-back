import { DynamoDBClient, CreateTableCommand } from '@aws-sdk/client-dynamodb';

const client = new DynamoDBClient({
  endpoint: 'http://localhost:8000',
  region: 'us-east-1',
  credentials: {
    accessKeyId: 'local',
    secretAccessKey: 'local',
  },
});

async function createTables() {
  try {
    // Create tasks table
    await client.send(
      new CreateTableCommand({
        TableName: 'tasks',
        AttributeDefinitions: [
          { AttributeName: 'id', AttributeType: 'S' },
          { AttributeName: 'assigneeId', AttributeType: 'S' },
          { AttributeName: 'dueDate', AttributeType: 'S' },
        ],
        KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
        GlobalSecondaryIndexes: [
          {
            IndexName: 'assigneeId-dueDate-index',
            KeySchema: [
              { AttributeName: 'assigneeId', KeyType: 'HASH' },
              { AttributeName: 'dueDate', KeyType: 'RANGE' },
            ],
            Projection: { ProjectionType: 'ALL' },
          },
        ],
        BillingMode: 'PAY_PER_REQUEST',
      }),
    );
    console.log('✓ Table "tasks" created');
  } catch (error: any) {
    if (error.name === 'ResourceInUseException') {
      console.log('✓ Table "tasks" already exists');
    } else {
      throw error;
    }
  }

  try {
    // Create notifications table
    await client.send(
      new CreateTableCommand({
        TableName: 'notifications',
        AttributeDefinitions: [
          { AttributeName: 'id', AttributeType: 'S' },
          { AttributeName: 'userId', AttributeType: 'S' },
          { AttributeName: 'createdAt', AttributeType: 'S' },
        ],
        KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
        GlobalSecondaryIndexes: [
          {
            IndexName: 'userId-createdAt-index',
            KeySchema: [
              { AttributeName: 'userId', KeyType: 'HASH' },
              { AttributeName: 'createdAt', KeyType: 'RANGE' },
            ],
            Projection: { ProjectionType: 'ALL' },
          },
        ],
        BillingMode: 'PAY_PER_REQUEST',
      }),
    );
    console.log('✓ Table "notifications" created');
  } catch (error: any) {
    if (error.name === 'ResourceInUseException') {
      console.log('✓ Table "notifications" already exists');
    } else {
      throw error;
    }
  }

  console.log('\nDynamoDB tables ready!');
}

createTables().catch(console.error);
