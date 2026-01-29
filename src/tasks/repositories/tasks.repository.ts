import { Injectable, Inject } from '@nestjs/common';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { BaseDynamoDBRepository } from '../../database/dynamodb/base-dynamodb.repository';
import { Task } from '../entities/task.entity';
import { AppConfigService } from '../../config/config.service';
import { DYNAMODB_CLIENT } from '../../database/dynamodb/dynamodb.provider';
import { TaskStatus } from '../../common/constants/task-status.enum';

@Injectable()
export class TasksRepository extends BaseDynamoDBRepository<Task> {
  constructor(
    @Inject(DYNAMODB_CLIENT) client: DynamoDBDocumentClient,
    configService: AppConfigService,
  ) {
    super(client, configService.tasksTableName);
  }

  async findByAssigneeId(assigneeId: string): Promise<Task[]> {
    return this.query({
      IndexName: 'assigneeId-dueDate-index',
      KeyConditionExpression: 'assigneeId = :assigneeId',
      ExpressionAttributeValues: {
        ':assigneeId': assigneeId,
      },
    });
  }

  async findTasksDueBetween(startDate: string, endDate: string): Promise<Task[]> {
    const allTasks = await this.findAll();
    return allTasks.filter((task) => {
      const dueDate = task.dueDate;
      return (
        dueDate >= startDate &&
        dueDate <= endDate &&
        task.status !== TaskStatus.COMPLETED &&
        task.status !== TaskStatus.CANCELLED
      );
    });
  }

  async findByFilters(filters: {
    assigneeId?: string;
    status?: TaskStatus;
    creatorId?: string;
  }): Promise<Task[]> {
    const allTasks = await this.findAll();
    return allTasks.filter((task) => {
      if (filters.assigneeId && task.assigneeId !== filters.assigneeId) {
        return false;
      }
      if (filters.status && task.status !== filters.status) {
        return false;
      }
      if (filters.creatorId && task.creatorId !== filters.creatorId) {
        return false;
      }
      return true;
    });
  }
}
