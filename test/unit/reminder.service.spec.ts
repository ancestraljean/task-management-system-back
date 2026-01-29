import { Test, TestingModule } from '@nestjs/testing';
import { ReminderService } from '../../src/tasks/services/reminder.service';
import { TasksService } from '../../src/tasks/services/tasks.service';
import { AppConfigService } from '../../src/config/config.service';
import { EVENT_BUS, IEventBus } from '../../src/events/interfaces/event-bus.interface';
import { EventTypes } from '../../src/common/constants/event-types.enum';
import { TaskStatus } from '../../src/common/constants/task-status.enum';
import { Task } from '../../src/tasks/entities/task.entity';

describe('ReminderService', () => {
  let service: ReminderService;
  let tasksService: jest.Mocked<TasksService>;
  let eventBus: jest.Mocked<IEventBus>;

  const mockTask: Task = {
    id: 'test-id',
    title: 'Test Task',
    description: 'Test Description',
    dueDate: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    creatorId: 'creator-1',
    assigneeId: 'assignee-1',
    status: TaskStatus.TODO,
    createdAt: '2026-01-29T10:00:00Z',
    updatedAt: '2026-01-29T10:00:00Z',
  };

  beforeEach(async () => {
    const mockTasksService = {
      findTasksDueBetween: jest.fn(),
    };

    const mockConfigService = {
      reminderHoursBefore: 24,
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
        ReminderService,
        {
          provide: TasksService,
          useValue: mockTasksService,
        },
        {
          provide: AppConfigService,
          useValue: mockConfigService,
        },
        {
          provide: EVENT_BUS,
          useValue: mockEventBus,
        },
      ],
    }).compile();

    service = module.get<ReminderService>(ReminderService);
    tasksService = module.get(TasksService);
    eventBus = module.get(EVENT_BUS);
  });

  describe('triggerReminders', () => {
    it('should emit TaskReminderEvent for tasks due soon', async () => {
      tasksService.findTasksDueBetween.mockResolvedValue([mockTask]);

      const result = await service.triggerReminders();

      expect(tasksService.findTasksDueBetween).toHaveBeenCalled();

      expect(eventBus.emit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: EventTypes.TASK_REMINDER,
          payload: expect.objectContaining({
            taskId: mockTask.id,
            title: mockTask.title,
            assigneeId: mockTask.assigneeId,
          }),
        }),
      );

      expect(result.remindersSent).toBe(1);
      expect(result.taskIds).toContain(mockTask.id);
    });

    it('should not emit events when no tasks are due soon', async () => {
      tasksService.findTasksDueBetween.mockResolvedValue([]);

      const result = await service.triggerReminders();

      expect(eventBus.emit).not.toHaveBeenCalled();
      expect(result.remindersSent).toBe(0);
      expect(result.taskIds).toEqual([]);
    });

    it('should emit events for multiple tasks', async () => {
      const tasks = [
        mockTask,
        {
          ...mockTask,
          id: 'test-id-2',
          title: 'Second Task',
        },
      ];
      tasksService.findTasksDueBetween.mockResolvedValue(tasks);

      const result = await service.triggerReminders();

      expect(eventBus.emit).toHaveBeenCalledTimes(2);
      expect(result.remindersSent).toBe(2);
      expect(result.taskIds).toHaveLength(2);
    });
  });
});
