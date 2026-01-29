# Task Management System

An event-driven Task Management System backend built with NestJS and DynamoDB.

## Architecture

```

┌─────────────────────────────────────────────────────────────────────────────┐
│                           TASK MANAGEMENT SYSTEM                            │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────────────────┐  │
│  │   HTTP      │    │  TaskModule │    │       EventModule               │  │
│  │  Request    │───▶│ Controller  │───▶│  ┌───────────────────────────┐  │  │
│  └─────────────┘    │  Service    │    │  │     IEventBus Interface   │  │  │
│                     │  Repository │    │  │  ┌─────────────────────┐  │  │  │
│                     └─────────────┘    │  │  │ EventEmitter2Impl   │  │  │  │
│                            │          │  │  │ (Swappable)         │  │  │  │
│                            │          │  │  └─────────────────────┘  │  │  │
│                            ▼          │  └───────────────────────────┘  │  │
│                     ┌─────────────┐   │              │                  │  │
│                     │  DynamoDB   │   │              ▼                  │  │
│                     │  Local      │   │  ┌───────────────────────────┐  │  │
│                     │ ┌─────────┐ │   │  │   NotificationModule      │  │  │
│                     │ │ tasks   │ │   │  │  - Console Logger         │  │  │
│                     │ │ notif.  │ │   │  │  - DB Persistence         │  │  │
│                     │ └─────────┘ │   │  └───────────────────────────┘  │  │
│                     └─────────────┘   └─────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Features

- **Event-Driven Architecture**: Decoupled components communicating via events
- **Swappable Event Bus**: Interface-based design allowing easy replacement of EventEmitter2 with RabbitMQ, AWS EventBridge, etc.
- **Repository Pattern**: Clean separation between business logic and data access
- **DynamoDB Integration**: Scalable NoSQL database with local development support
- **Task Reminders**: Automated reminder system for upcoming tasks
- **Notification System**: Persistent notifications with console logging

## Prerequisites

- Node.js >= 18.x
- Docker (for DynamoDB Local)
- npm or yarn

## Quick Start

```bash
# 1. Install dependencies
cd task-management-system
npm install

# 2. Start DynamoDB Local (Docker required)
docker run -d --name dynamodb-local -p 8000:8000 amazon/dynamodb-local

# 3. Create database tables
npm run dynamodb:create-tables

# 4. Start the server
npm run start:dev

# Server running at http://localhost:3000
```

## Step-by-Step Setup

### 1. Install Dependencies

```bash
cd task-management-system
npm install
```

### 2. Configure Environment

Copy the example environment file (optional, defaults work for local development):

```bash
cp .env.example .env
```

Environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Application port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `DYNAMODB_ENDPOINT` | DynamoDB endpoint | `http://localhost:8000` |
| `DYNAMODB_REGION` | AWS region | `us-east-1` |
| `TASKS_TABLE_NAME` | Tasks table name | `tasks` |
| `NOTIFICATIONS_TABLE_NAME` | Notifications table | `notifications` |
| `REMINDER_HOURS_BEFORE` | Hours before due date for reminders | `24` |

### 3. Start DynamoDB Local

Using npm script:

```bash
npm run dynamodb:start
```

Or using Docker directly:

```bash
docker run -d --name dynamodb-local -p 8000:8000 amazon/dynamodb-local
```

To restart an existing container:

```bash
docker start dynamodb-local
```

### 4. Create Database Tables

Using the included script (recommended):

```bash
npm run dynamodb:create-tables
```

Or manually with ts-node:

```bash
npx ts-node scripts/create-tables.ts
```

Expected output:

```
✓ Table "tasks" created
✓ Table "notifications" created

DynamoDB tables ready!
```

**Alternative: Using AWS CLI** (if installed):

```bash
aws dynamodb create-table \
  --table-name tasks \
  --attribute-definitions \
    AttributeName=id,AttributeType=S \
    AttributeName=assigneeId,AttributeType=S \
    AttributeName=dueDate,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --global-secondary-indexes \
    'IndexName=assigneeId-dueDate-index,KeySchema=[{AttributeName=assigneeId,KeyType=HASH},{AttributeName=dueDate,KeyType=RANGE}],Projection={ProjectionType=ALL}' \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8000

aws dynamodb create-table \
  --table-name notifications \
  --attribute-definitions \
    AttributeName=id,AttributeType=S \
    AttributeName=userId,AttributeType=S \
    AttributeName=createdAt,AttributeType=S \
  --key-schema AttributeName=id,KeyType=HASH \
  --global-secondary-indexes \
    'IndexName=userId-createdAt-index,KeySchema=[{AttributeName=userId,KeyType=HASH},{AttributeName=createdAt,KeyType=RANGE}],Projection={ProjectionType=ALL}' \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8000
```

### 5. Start the Server

Development mode (with hot reload):

```bash
npm run start:dev
```

Production mode:

```bash
npm run build
npm run start:prod
```

Expected output:

```
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [RoutesResolver] TasksController {/tasks}:
[Nest] LOG [RouterExplorer] Mapped {/tasks, POST} route
[Nest] LOG [RouterExplorer] Mapped {/tasks, GET} route
[Nest] LOG [RouterExplorer] Mapped {/tasks/:id, GET} route
[Nest] LOG [RouterExplorer] Mapped {/tasks/:id, PUT} route
[Nest] LOG [RouterExplorer] Mapped {/tasks/:id, DELETE} route
[Nest] LOG [RouterExplorer] Mapped {/tasks/trigger-reminders, POST} route
[Nest] LOG [NestApplication] Nest application successfully started
[Nest] LOG [Bootstrap] Application is running on: http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/tasks` | Create a new task |
| `GET` | `/tasks` | List all tasks (with optional filters) |
| `GET` | `/tasks/:id` | Get task by ID |
| `PUT` | `/tasks/:id` | Update a task |
| `DELETE` | `/tasks/:id` | Delete a task |
| `POST` | `/tasks/trigger-reminders` | Manually trigger reminders |

### Query Parameters for GET /tasks

- `assigneeId` - Filter by assignee
- `status` - Filter by status (TODO, IN_PROGRESS, REVIEW, COMPLETED, CANCELLED)
- `creatorId` - Filter by creator

## Usage Examples

### Create a Task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete documentation",
    "description": "Write API documentation",
    "dueDate": "2026-01-30T10:00:00Z",
    "creatorId": "user1",
    "assigneeId": "user2"
  }'
```

Response:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Complete documentation",
  "description": "Write API documentation",
  "dueDate": "2026-01-30T10:00:00Z",
  "creatorId": "user1",
  "assigneeId": "user2",
  "status": "TODO",
  "createdAt": "2026-01-29T10:00:00.000Z",
  "updatedAt": "2026-01-29T10:00:00.000Z"
}
```

Console output (notification event):

```
======================================
NOTIFICATION: New Task Created
  Task ID: 550e8400-e29b-41d4-a716-446655440000
  Title: Complete documentation
  Assignee: user2
  Due Date: 2026-01-30T10:00:00Z
======================================
```

### List All Tasks

```bash
curl http://localhost:3000/tasks
```

Response:

```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Complete documentation",
    "description": "Write API documentation",
    "dueDate": "2026-01-30T10:00:00Z",
    "creatorId": "user1",
    "assigneeId": "user2",
    "status": "TODO",
    "createdAt": "2026-01-29T10:00:00.000Z",
    "updatedAt": "2026-01-29T10:00:00.000Z"
  }
]
```

### Filter Tasks

```bash
# Filter by status
curl "http://localhost:3000/tasks?status=TODO"

# Filter by assignee
curl "http://localhost:3000/tasks?assigneeId=user2"

# Multiple filters
curl "http://localhost:3000/tasks?status=TODO&assigneeId=user2"
```

### Get Task by ID

```bash
curl http://localhost:3000/tasks/550e8400-e29b-41d4-a716-446655440000
```

### Update a Task

```bash
curl -X PUT http://localhost:3000/tasks/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS",
    "title": "Updated title"
  }'
```

### Delete a Task

```bash
curl -X DELETE http://localhost:3000/tasks/550e8400-e29b-41d4-a716-446655440000
```

### Trigger Reminders

This endpoint finds all tasks due within the next 24 hours (configurable via `REMINDER_HOURS_BEFORE`) and emits reminder events.

```bash
curl -X POST http://localhost:3000/tasks/trigger-reminders
```

Response:

```json
{
  "remindersSent": 1,
  "taskIds": ["550e8400-e29b-41d4-a716-446655440000"]
}
```

Console output (reminder event):

```
======================================
NOTIFICATION: Task Reminder
  Task ID: 550e8400-e29b-41d4-a716-446655440000
  Title: Complete documentation
  Assignee: user2
  Due Date: 2026-01-30T10:00:00Z
  Hours Until Due: 22
======================================
```

## Event Flow

1. **Task Created** → `TaskService.create()` → `IEventBus.emit('task.created')` → `NotificationHandler` → Console.log + DB save
2. **Reminder Triggered** → `POST /tasks/trigger-reminders` → `ReminderService` → `IEventBus.emit('task.reminder')` → Console.log + DB save

## Testing

```bash
# Run all tests
npm run test

# Run unit tests only
npm run test -- test/unit

# Run integration tests
npm run test:e2e

# Run tests with coverage
npm run test:cov

# Run tests in watch mode
npm run test:watch
```

Expected test output:

```
PASS test/unit/reminder.service.spec.ts
PASS test/unit/tasks.service.spec.ts
PASS test/integration/event-flow.integration.spec.ts

Test Suites: 3 passed, 3 total
Tests:       23 passed, 23 total
```

## Extending the Event Bus

The current implementation uses `EventEmitter2`. To scale to production, create a new class implementing `IEventBus`:

```typescript
// Example: RabbitMQ implementation
@Injectable()
export class RabbitMQEventBus implements IEventBus {
  async emit<T>(event: IEvent<T>): Promise<void> {
    // Publish to RabbitMQ
  }
  // ... implement other methods
}

// Update events.module.ts
@Module({
  providers: [
    {
      provide: EVENT_BUS,
      useClass: RabbitMQEventBus, // Swap implementation
    },
  ],
})
```

## Project Structure

```
task-management-system/
├── .env.example              # Environment template
├── .env                      # Local environment config
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript config
├── nest-cli.json             # NestJS CLI config
├── jest.config.js            # Jest test config
├── serverless.yml            # AWS deployment config
├── scripts/
│   └── create-tables.ts      # DynamoDB table creation script
├── src/
│   ├── main.ts               # Application entry point
│   ├── app.module.ts         # Root module
│   ├── config/               # Configuration module
│   │   ├── config.module.ts
│   │   ├── config.service.ts
│   │   ├── app.config.ts
│   │   └── database.config.ts
│   ├── common/               # Shared constants and filters
│   │   ├── constants/
│   │   │   ├── task-status.enum.ts
│   │   │   └── event-types.enum.ts
│   │   └── filters/
│   │       └── http-exception.filter.ts
│   ├── database/             # Database layer
│   │   ├── database.module.ts
│   │   ├── interfaces/
│   │   │   └── repository.interface.ts
│   │   └── dynamodb/
│   │       ├── dynamodb.module.ts
│   │       ├── dynamodb.provider.ts
│   │       └── base-dynamodb.repository.ts
│   ├── events/               # Event bus system
│   │   ├── events.module.ts
│   │   ├── interfaces/
│   │   │   ├── event-bus.interface.ts
│   │   │   └── event.interface.ts
│   │   ├── implementations/
│   │   │   └── event-emitter.bus.ts
│   │   └── events/
│   │       ├── task-created.event.ts
│   │       └── task-reminder.event.ts
│   ├── tasks/                # Tasks module
│   │   ├── tasks.module.ts
│   │   ├── controllers/
│   │   │   └── tasks.controller.ts
│   │   ├── services/
│   │   │   ├── tasks.service.ts
│   │   │   └── reminder.service.ts
│   │   ├── repositories/
│   │   │   └── tasks.repository.ts
│   │   ├── dto/
│   │   │   ├── create-task.dto.ts
│   │   │   ├── update-task.dto.ts
│   │   │   ├── task-response.dto.ts
│   │   │   └── list-tasks-query.dto.ts
│   │   └── entities/
│   │       └── task.entity.ts
│   └── notifications/        # Notifications module
│       ├── notifications.module.ts
│       ├── handlers/
│       │   └── notification.handler.ts
│       ├── services/
│       │   └── notifications.service.ts
│       ├── repositories/
│       │   └── notifications.repository.ts
│       └── entities/
│           └── notification.entity.ts
└── test/
    ├── jest-e2e.config.js
    ├── unit/
    │   ├── tasks.service.spec.ts
    │   └── reminder.service.spec.ts
    └── integration/
        └── event-flow.integration.spec.ts
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run start` | Start production server |
| `npm run start:dev` | Start development server with hot reload |
| `npm run start:debug` | Start with debugger attached |
| `npm run build` | Build the application |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run integration tests |
| `npm run test:cov` | Run tests with coverage report |
| `npm run dynamodb:start` | Start DynamoDB Local container |
| `npm run dynamodb:create-tables` | Create DynamoDB tables |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |

## Troubleshooting

### DynamoDB Connection Error

If you see `ECONNREFUSED 127.0.0.1:8000`:

```bash
# Check if DynamoDB is running
docker ps | grep dynamodb

# Start it if not running
docker start dynamodb-local

# Or create new container
docker run -d --name dynamodb-local -p 8000:8000 amazon/dynamodb-local
```

### Tables Already Exist

The `create-tables.ts` script handles this gracefully and will show:

```
✓ Table "tasks" already exists
✓ Table "notifications" already exists
```

### Port Already in Use

Change the port in `.env`:

```
PORT=3001
```

## License

MIT
