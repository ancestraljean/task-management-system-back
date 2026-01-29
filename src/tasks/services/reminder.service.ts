import { Injectable, Inject, Logger } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { AppConfigService } from '../../config/config.service';
import { IEventBus, EVENT_BUS } from '../../events/interfaces/event-bus.interface';
import { TaskReminderEvent } from '../../events/events/task-reminder.event';

@Injectable()
export class ReminderService {
  private readonly logger = new Logger(ReminderService.name);

  constructor(
    private readonly tasksService: TasksService,
    private readonly configService: AppConfigService,
    @Inject(EVENT_BUS)
    private readonly eventBus: IEventBus,
  ) {}

  async triggerReminders(): Promise<{ remindersSent: number; taskIds: string[] }> {
    const now = new Date();
    const hoursAhead = this.configService.reminderHoursBefore;
    const futureDate = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);

    const startDate = now.toISOString();
    const endDate = futureDate.toISOString();

    this.logger.log(
      `Checking for tasks due between ${startDate} and ${endDate}`,
    );

    const tasksDueSoon = await this.tasksService.findTasksDueBetween(
      startDate,
      endDate,
    );

    const taskIds: string[] = [];

    for (const task of tasksDueSoon) {
      const dueDate = new Date(task.dueDate);
      const hoursUntilDue = Math.round(
        (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60),
      );

      const event = new TaskReminderEvent({
        taskId: task.id,
        title: task.title,
        dueDate: task.dueDate,
        assigneeId: task.assigneeId,
        hoursUntilDue,
      });

      await this.eventBus.emit(event);
      taskIds.push(task.id);

      this.logger.log(
        `Reminder sent for task ${task.id} (due in ${hoursUntilDue} hours)`,
      );
    }

    return {
      remindersSent: taskIds.length,
      taskIds,
    };
  }
}
