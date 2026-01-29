import { BaseEvent } from '../interfaces/event.interface';
import { EventTypes } from '../../common/constants/event-types.enum';

export interface TaskCreatedPayload {
  taskId: string;
  title: string;
  description: string;
  dueDate: string;
  creatorId: string;
  assigneeId: string;
  createdAt: string;
}

export class TaskCreatedEvent extends BaseEvent<TaskCreatedPayload> {
  constructor(payload: TaskCreatedPayload) {
    super(EventTypes.TASK_CREATED, payload);
  }
}
