import { TaskStatus } from '../../common/constants/task-status.enum';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  creatorId: string;
  assigneeId: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}
