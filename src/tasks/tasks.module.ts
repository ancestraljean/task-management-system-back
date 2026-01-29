import { Module } from '@nestjs/common';
import { TasksController } from './controllers/tasks.controller';
import { TasksService } from './services/tasks.service';
import { ReminderService } from './services/reminder.service';
import { TasksRepository } from './repositories/tasks.repository';

@Module({
  controllers: [TasksController],
  providers: [TasksService, ReminderService, TasksRepository],
  exports: [TasksService],
})
export class TasksModule {}
