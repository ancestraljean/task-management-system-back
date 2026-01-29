export enum NotificationType {
  TASK_CREATED = 'TASK_CREATED',
  TASK_REMINDER = 'TASK_REMINDER',
  TASK_UPDATED = 'TASK_UPDATED',
  TASK_DELETED = 'TASK_DELETED',
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata: Record<string, unknown>;
  read: boolean;
  createdAt: string;
}
