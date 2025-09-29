export type Subtask = {
  id: string;
  title: string;
  completed: boolean;
};

export enum TaskPriority {
  Low = "Low",
  Medium = "Medium",
  High = "High",
}

export enum TaskStatus {
  Backlog = "Backlog",
  InProgress = "In Progress",
  Done = "Done",
}

export type Task = {
  id: string;
  title: string;
  deadline: Date;
  priority: TaskPriority;
  status: TaskStatus;
  subtasks: Subtask[];
};
