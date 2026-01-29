import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from '../../src/tasks/services/tasks.service';
import { TasksRepository } from '../../src/tasks/repositories/tasks.repository';
import { EVENT_BUS, IEventBus } from '../../src/events/interfaces/event-bus.interface';
import { TaskStatus } from '../../src/common/constants/task-status.enum';
import { EventTypes } from '../../src/common/constants/event-types.enum';
import { CreateTaskDto } from '../../src/tasks/dto/create-task.dto';
import { Task } from '../../src/tasks/entities/task.entity';

describe('TasksService', () => {
  let service: TasksService;
  let repository: jest.Mocked<TasksRepository>;
  let eventBus: jest.Mocked<IEventBus>;

  const mockTask: Task = {
    id: 'test-id',
    title: 'Test Task',
    description: 'Test Description',
    dueDate: '2026-01-30T10:00:00Z',
    creatorId: 'creator-1',
    assigneeId: 'assignee-1',
    status: TaskStatus.TODO,
    createdAt: '2026-01-29T10:00:00Z',
    updatedAt: '2026-01-29T10:00:00Z',
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      findByFilters: jest.fn(),
      findTasksDueBetween: jest.fn(),
    };

    const mockEventBus = {
      emit: jest.fn(),
      emitByName: jest.fn(),
      on: jest.fn(),
      off: jest.fn(),
      once: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: TasksRepository,
          useValue: mockRepository,
        },
        {
          provide: EVENT_BUS,
          useValue: mockEventBus,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    repository = module.get(TasksRepository);
    eventBus = module.get(EVENT_BUS);
  });

  describe('create', () => {
    it('should create a task and emit TaskCreatedEvent', async () => {
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        dueDate: '2026-01-30T10:00:00Z',
        creatorId: 'creator-1',
        assigneeId: 'assignee-1',
      };

      repository.create.mockResolvedValue(mockTask);

      const result = await service.create(createTaskDto);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: createTaskDto.title,
          description: createTaskDto.description,
          dueDate: createTaskDto.dueDate,
          creatorId: createTaskDto.creatorId,
          assigneeId: createTaskDto.assigneeId,
          status: TaskStatus.TODO,
        }),
      );

      expect(eventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: EventTypes.TASK_CREATED,
          payload: expect.objectContaining({
            taskId: mockTask.id,
            title: mockTask.title,
            assigneeId: mockTask.assigneeId,
          }),
        }),
      );

      expect(result).toEqual(mockTask);
    });

    it('should create a task with custom status', async () => {
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
        dueDate: '2026-01-30T10:00:00Z',
        creatorId: 'creator-1',
        assigneeId: 'assignee-1',
        status: TaskStatus.IN_PROGRESS,
      };

      const taskWithStatus = { ...mockTask, status: TaskStatus.IN_PROGRESS };
      repository.create.mockResolvedValue(taskWithStatus);

      await service.create(createTaskDto);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          status: TaskStatus.IN_PROGRESS,
        }),
      );
    });
  });

  describe('findAll', () => {
    it('should return all tasks when no filters provided', async () => {
      const tasks = [mockTask];
      repository.findAll.mockResolvedValue(tasks);

      const result = await service.findAll({});

      expect(repository.findAll).toHaveBeenCalled();
      expect(result).toEqual(tasks);
    });

    it('should filter tasks by assigneeId', async () => {
      const tasks = [mockTask];
      repository.findByFilters.mockResolvedValue(tasks);

      const result = await service.findAll({ assigneeId: 'assignee-1' });

      expect(repository.findByFilters).toHaveBeenCalledWith({
        assigneeId: 'assignee-1',
        status: undefined,
        creatorId: undefined,
      });
      expect(result).toEqual(tasks);
    });
  });

  describe('findById', () => {
    it('should return a task by id', async () => {
      repository.findById.mockResolvedValue(mockTask);

      const result = await service.findById('test-id');

      expect(repository.findById).toHaveBeenCalledWith('test-id');
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findById('non-existent')).rejects.toThrow(
        'Task with ID non-existent not found',
      );
    });
  });

  describe('update', () => {
    it('should update a task', async () => {
      repository.findById.mockResolvedValue(mockTask);
      const updatedTask = { ...mockTask, title: 'Updated Title' };
      repository.update.mockResolvedValue(updatedTask);

      const result = await service.update('test-id', { title: 'Updated Title' });

      expect(repository.update).toHaveBeenCalledWith(
        'test-id',
        expect.objectContaining({
          title: 'Updated Title',
        }),
      );
      expect(result).toEqual(updatedTask);
    });

    it('should throw NotFoundException when task not found for update', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(
        service.update('non-existent', { title: 'Updated' }),
      ).rejects.toThrow('Task with ID non-existent not found');
    });
  });

  describe('delete', () => {
    it('should delete a task', async () => {
      repository.delete.mockResolvedValue(true);

      await service.delete('test-id');

      expect(repository.delete).toHaveBeenCalledWith('test-id');
    });

    it('should throw NotFoundException when task not found for deletion', async () => {
      repository.delete.mockResolvedValue(false);

      await expect(service.delete('non-existent')).rejects.toThrow(
        'Task with ID non-existent not found',
      );
    });
  });
});
