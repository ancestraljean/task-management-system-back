import { IsOptional, IsString, IsEnum } from 'class-validator';
import { TaskStatus } from '../../common/constants/task-status.enum';

export class ListTasksQueryDto {
  @IsOptional()
  @IsString()
  assigneeId?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsString()
  creatorId?: string;
}
