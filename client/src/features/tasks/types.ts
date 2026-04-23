export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  completedAt: string | null;
}

export interface PaginatedResponse {
  tasks: Task[];
  total: number;
  page: number;
  totalPages: number;
  completedTotal: number;
  grandTotal: number;
}
