import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationsService } from '../services/notifications.service';
import { NotificationType } from '../entities/notification.entity';
import { EventTypes } from '../../common/constants/event-types.enum';
import { IEvent } from '../../events/interfaces/event.interface';
import { TaskCreatedPayload } from '../../events/events/task-created.event';
import { TaskReminderPayload } from '../../events/events/task-reminder.event';

@Injectable()
export class NotificationHandler {
  private readonly logger = new Logger(NotificationHandler.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @OnEvent(EventTypes.TASK_CREATED)
  async handleTaskCreated(event: IEvent<TaskCreatedPayload>): Promise<void> {
    const { payload } = event;

    this.logger.log(
      `NOTIFICATION: New Task Created - "${payload.title}" assigned to ${payload.assigneeId}`,
    );

    console.log('======================================');
    console.log('NOTIFICATION: New Task Created');
    console.log(`  Task ID: ${payload.taskId}`);
    console.log(`  Title: ${payload.title}`);
    console.log(`  Assignee: ${payload.assigneeId}`);
    console.log(`  Due Date: ${payload.dueDate}`);
    console.log('======================================');

    await this.notificationsService.create({
      userId: payload.assigneeId,
      type: NotificationType.TASK_CREATED,
      title: 'New Task Assigned',
      message: `You have been assigned a new task: "${payload.title}"`,
      metadata: {
        taskId: payload.taskId,
        title: payload.title,
        dueDate: payload.dueDate,
        creatorId: payload.creatorId,
      },
    });
  }

  @OnEvent(EventTypes.TASK_REMINDER)
  async handleTaskReminder(event: IEvent<TaskReminderPayload>): Promise<void> {
    const { payload } = event;

    this.logger.log(
      `NOTIFICATION: Task Reminder - "${payload.title}" due in ${payload.hoursUntilDue} hours`,
    );

    console.log('======================================');
    console.log('NOTIFICATION: Task Reminder');
    console.log(`  Task ID: ${payload.taskId}`);
    console.log(`  Title: ${payload.title}`);
    console.log(`  Assignee: ${payload.assigneeId}`);
    console.log(`  Due Date: ${payload.dueDate}`);
    console.log(`  Hours Until Due: ${payload.hoursUntilDue}`);
    console.log('======================================');

    await this.notificationsService.create({
      userId: payload.assigneeId,
      type: NotificationType.TASK_REMINDER,
      title: 'Task Reminder',
      message: `Reminder: Task "${payload.title}" is due in ${payload.hoursUntilDue} hours`,
      metadata: {
        taskId: payload.taskId,
        title: payload.title,
        dueDate: payload.dueDate,
        hoursUntilDue: payload.hoursUntilDue,
      },
    });
  }
}
