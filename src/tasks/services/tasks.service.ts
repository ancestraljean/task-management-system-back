import { Injectable, Inject, NotFoundException, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { TasksRepository } from '../repositories/tasks.repository';
import { CreateTaskDto } from '../dto/create-task.dto';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { ListTasksQueryDto } from '../dto/list-tasks-query.dto';
import { Task } from '../entities/task.entity';
import { TaskStatus } from '../../common/constants/task-status.enum';
import { IEventBus, EVENT_BUS } from '../../events/interfaces/event-bus.interface';
import { TaskCreatedEvent } from '../../events/events/task-created.event';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    private readonly tasksRepository: TasksRepository,
    @Inject(EVENT_BUS)
    private readonly eventBus: IEventBus,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const now = new Date().toISOString();
    const task: Task = {
      id: uuidv4(),
      title: createTaskDto.title,
      description: createTaskDto.description,
      dueDate: createTaskDto.dueDate,
      creatorId: createTaskDto.creatorId,
      assigneeId: createTaskDto.assigneeId,
      status: createTaskDto.status || TaskStatus.TODO,
      createdAt: now,
      updatedAt: now,
    };

    const createdTask = await this.tasksRepository.create(task);

    this.logger.log(`Task created: ${createdTask.id}`);

    const event = new TaskCreatedEvent({
      taskId: createdTask.id,
      title: createdTask.title,
      description: createdTask.description,
      dueDate: createdTask.dueDate,
      creatorId: createdTask.creatorId,
      assigneeId: createdTask.assigneeId,
      createdAt: createdTask.createdAt,
    });

    await this.eventBus.emit(event);

    return createdTask;
  }

  async findAll(query: ListTasksQueryDto): Promise<Task[]> {
    if (query.assigneeId || query.status || query.creatorId) {
      return this.tasksRepository.findByFilters({
        assigneeId: query.assigneeId,
        status: query.status,
        creatorId: query.creatorId,
      });
    }
    return this.tasksRepository.findAll();
  }

  async findById(id: string): Promise<Task> {
    const task = await this.tasksRepository.findById(id);
    if (!task) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    return task;
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const existingTask = await this.findById(id);

    const updatedTask = await this.tasksRepository.update(id, {
      ...updateTaskDto,
      updatedAt: new Date().toISOString(),
    });

    if (!updatedTask) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }

    this.logger.log(`Task updated: ${id}`);

    return updatedTask;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.tasksRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Task with ID ${id} not found`);
    }
    this.logger.log(`Task deleted: ${id}`);
  }

  async findTasksDueBetween(startDate: string, endDate: string): Promise<Task[]> {
    return this.tasksRepository.findTasksDueBetween(startDate, endDate);
  }
}
