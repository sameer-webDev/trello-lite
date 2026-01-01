// Core data models for the Kanban board

export type LabelColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'pink';

export interface Task {
  id: string;
  title: string;
  description?: string;
  labels: LabelColor[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface List {
  id: string;
  title: string;
  taskIds: string[];
}

export interface Board {
  id: string;
  title: string;
  description?: string;
  lists: List[];
  tasks: Record<string, Task>;
  createdAt: string;
  updatedAt: string;
}

export interface KanbanState {
  boards: Board[];
  activeBoardId: string | null;
}
