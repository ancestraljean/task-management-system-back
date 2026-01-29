import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { TasksRepository } from '../../src/tasks/repositories/tasks.repository';
import { NotificationsRepository } from '../../src/notifications/repositories/notifications.repository';
import { TaskStatus } from '../../src/common/constants/task-status.enum';
import { NotificationType } from '../../src/notifications/entities/notification.entity';

describe('Event Flow Integration Tests', () => {
  let app: INestApplication;
  let tasksRepository: TasksRepository;
  let notificationsRepository: NotificationsRepository;

  const mockTasksRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findByFilters: jest.fn(),
    findTasksDueBetween: jest.fn(),
  };

  const mockNotificationsRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    findByUserId: jest.fn(),
    findUnreadByUserId: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(TasksRepository)
      .useValue(mockTasksRepository)
      .overrideProvider(NotificationsRepository)
      .useValue(mockNotificationsRepository)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    tasksRepository = moduleFixture.get<TasksRepository>(TasksRepository);
    notificationsRepository = moduleFixture.get<NotificationsRepository>(
      NotificationsRepository,
    );
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /tasks - Create Task Flow', () => {
    it('should create a task and trigger notification creation', async () => {
      const createTaskDto = {
        title: 'Integration Test Task',
        description: 'Test Description',
        dueDate: '2026-01-30T10:00:00Z',
        creatorId: 'creator-1',
        assigneeId: 'assignee-1',
      };

      const createdTask = {
        id: 'generated-id',
        ...createTaskDto,
        status: TaskStatus.TODO,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      mockTasksRepository.create.mockResolvedValue(createdTask);
      mockNotificationsRepository.create.mockResolvedValue({
        id: 'notification-id',
        userId: createTaskDto.assigneeId,
        type: NotificationType.TASK_CREATED,
        title: 'New Task Assigned',
        message: `You have been assigned a new task: "${createTaskDto.title}"`,
        metadata: {},
        read: false,
        createdAt: new Date().toISOString(),
      });

      const response = await request(app.getHttpServer())
        .post('/tasks')
        .send(createTaskDto)
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          id: createdTask.id,
          title: createTaskDto.title,
          status: TaskStatus.TODO,
        }),
      );

      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mockNotificationsRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: createTaskDto.assigneeId,
          type: NotificationType.TASK_CREATED,
        }),
      );
    });

    it('should validate required fields', async () => {
      const invalidTask = {
        title: 'Test',
      };

      await request(app.getHttpServer())
        .post('/tasks')
        .send(invalidTask)
        .expect(400);
    });
  });

  describe('GET /tasks - List Tasks', () => {
    it('should return all tasks', async () => {
      const tasks = [
        {
          id: 'task-1',
          title: 'Task 1',
          description: 'Description 1',
          dueDate: '2026-01-30T10:00:00Z',
          creatorId: 'creator-1',
          assigneeId: 'assignee-1',
          status: TaskStatus.TODO,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      mockTasksRepository.findAll.mockResolvedValue(tasks);

      const response = await request(app.getHttpServer())
        .get('/tasks')
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].id).toBe('task-1');
    });

    it('should filter tasks by status', async () => {
      const tasks = [
        {
          id: 'task-1',
          title: 'Task 1',
          description: 'Description 1',
          dueDate: '2026-01-30T10:00:00Z',
          creatorId: 'creator-1',
          assigneeId: 'assignee-1',
          status: TaskStatus.IN_PROGRESS,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      mockTasksRepository.findByFilters.mockResolvedValue(tasks);

      const response = await request(app.getHttpServer())
        .get('/tasks')
        .query({ status: TaskStatus.IN_PROGRESS })
        .expect(200);

      expect(mockTasksRepository.findByFilters).toHaveBeenCalledWith(
        expect.objectContaining({
          status: TaskStatus.IN_PROGRESS,
        }),
      );
    });
  });

  describe('POST /tasks/trigger-reminders - Reminder Flow', () => {
    it('should trigger reminders and create notifications', async () => {
      const taskDueSoon = {
        id: 'task-due-soon',
        title: 'Urgent Task',
        description: 'Due soon',
        dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
        creatorId: 'creator-1',
        assigneeId: 'assignee-1',
        status: TaskStatus.TODO,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      mockTasksRepository.findTasksDueBetween.mockResolvedValue([taskDueSoon]);
      mockNotificationsRepository.create.mockResolvedValue({
        id: 'reminder-notification-id',
        userId: taskDueSoon.assigneeId,
        type: NotificationType.TASK_REMINDER,
        title: 'Task Reminder',
        message: 'Reminder message',
        metadata: {},
        read: false,
        createdAt: new Date().toISOString(),
      });

      const response = await request(app.getHttpServer())
        .post('/tasks/trigger-reminders')
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          remindersSent: 1,
          taskIds: [taskDueSoon.id],
        }),
      );

      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(mockNotificationsRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: taskDueSoon.assigneeId,
          type: NotificationType.TASK_REMINDER,
        }),
      );
    });

    it('should return empty when no tasks are due soon', async () => {
      mockTasksRepository.findTasksDueBetween.mockResolvedValue([]);

      const response = await request(app.getHttpServer())
        .post('/tasks/trigger-reminders')
        .expect(200);

      expect(response.body).toEqual({
        remindersSent: 0,
        taskIds: [],
      });
    });
  });

  describe('PUT /tasks/:id - Update Task', () => {
    it('should update a task', async () => {
      const existingTask = {
        id: 'task-1',
        title: 'Original Title',
        description: 'Description',
        dueDate: '2026-01-30T10:00:00Z',
        creatorId: 'creator-1',
        assigneeId: 'assignee-1',
        status: TaskStatus.TODO,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedTask = {
        ...existingTask,
        title: 'Updated Title',
        status: TaskStatus.IN_PROGRESS,
      };

      mockTasksRepository.findById.mockResolvedValue(existingTask);
      mockTasksRepository.update.mockResolvedValue(updatedTask);

      const response = await request(app.getHttpServer())
        .put('/tasks/task-1')
        .send({ title: 'Updated Title', status: TaskStatus.IN_PROGRESS })
        .expect(200);

      expect(response.body.title).toBe('Updated Title');
      expect(response.body.status).toBe(TaskStatus.IN_PROGRESS);
    });

    it('should return 404 for non-existent task', async () => {
      mockTasksRepository.findById.mockResolvedValue(null);

      await request(app.getHttpServer())
        .put('/tasks/non-existent')
        .send({ title: 'Updated' })
        .expect(404);
    });
  });

  describe('DELETE /tasks/:id - Delete Task', () => {
    it('should delete a task', async () => {
      mockTasksRepository.delete.mockResolvedValue(true);

      await request(app.getHttpServer()).delete('/tasks/task-1').expect(204);

      expect(mockTasksRepository.delete).toHaveBeenCalledWith('task-1');
    });

    it('should return 404 for non-existent task', async () => {
      mockTasksRepository.delete.mockResolvedValue(false);

      await request(app.getHttpServer())
        .delete('/tasks/non-existent')
        .expect(404);
    });
  });
});
