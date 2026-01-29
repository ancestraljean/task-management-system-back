import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TasksService } from '../services/tasks.service';
import { ReminderService } from '../services/reminder.service';
import { CreateTaskDto } from '../dto/create-task.dto';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { ListTasksQueryDto } from '../dto/list-tasks-query.dto';
import { TaskResponseDto } from '../dto/task-response.dto';

@Controller('tasks')
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly reminderService: ReminderService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createTaskDto: CreateTaskDto): Promise<TaskResponseDto> {
    const task = await this.tasksService.create(createTaskDto);
    return TaskResponseDto.fromEntity(task);
  }

  @Get()
  async findAll(@Query() query: ListTasksQueryDto): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksService.findAll(query);
    return tasks.map((task) => TaskResponseDto.fromEntity(task));
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<TaskResponseDto> {
    const task = await this.tasksService.findById(id);
    return TaskResponseDto.fromEntity(task);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const task = await this.tasksService.update(id, updateTaskDto);
    return TaskResponseDto.fromEntity(task);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string): Promise<void> {
    await this.tasksService.delete(id);
  }

  @Post('trigger-reminders')
  @HttpCode(HttpStatus.OK)
  async triggerReminders(): Promise<{ remindersSent: number; taskIds: string[] }> {
    return this.reminderService.triggerReminders();
  }
}
