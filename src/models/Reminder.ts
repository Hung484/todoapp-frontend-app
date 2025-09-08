export enum ReminderMethod {
  EMAIL = 'Email',
  PUSH = 'Push',
  SMS = 'SMS',
}

export enum ReminderStatus {
  SCHEDULED = 'Scheduled',
  SENT = 'Sent',
  FAILED = 'Failed',
}

export interface Reminder {
  id: number;
  taskId: number;
  remindAt: string;
  method: ReminderMethod;
  status: ReminderStatus;
}