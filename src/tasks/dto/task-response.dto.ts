import { TaskStatus } from '../../common/constants/task-status.enum';
import { Task } from '../entities/task.entity';

export class TaskResponseDto {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  creatorId: string;
  assigneeId: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;

  static fromEntity(task: Task): TaskResponseDto {
    const dto = new TaskResponseDto();
    dto.id = task.id;
    dto.title = task.title;
    dto.description = task.description;
    dto.dueDate = task.dueDate;
    dto.creatorId = task.creatorId;
    dto.assigneeId = task.assigneeId;
    dto.status = task.status;
    dto.createdAt = task.createdAt;
    dto.updatedAt = task.updatedAt;
    return dto;
  }
}
