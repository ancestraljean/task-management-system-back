import { BaseEvent } from '../interfaces/event.interface';
import { EventTypes } from '../../common/constants/event-types.enum';

export interface TaskReminderPayload {
  taskId: string;
  title: string;
  dueDate: string;
  assigneeId: string;
  hoursUntilDue: number;
}

export class TaskReminderEvent extends BaseEvent<TaskReminderPayload> {
  constructor(payload: TaskReminderPayload) {
    super(EventTypes.TASK_REMINDER, payload);
  }
}
