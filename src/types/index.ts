export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  columns: Column[];
  milestones: Milestone[];
}

export interface Column {
  id: string;
  projectId: string;
  name: string;
  order: number;
  color: string | null;
  tasks: Task[];
}

export interface Task {
  id: string;
  columnId: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  subtasks: Subtask[];
  tags: Tag[];
}

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
}

export interface Tag {
  id: string;
  taskId: string;
  name: string;
  color: string;
}

export interface Milestone {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  targetDate: Date | null;
  isCompleted: boolean;
}

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// Form Types
export interface RegisterFormData {
  email: string;
  password: string;
  name?: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface CreateProjectFormData {
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface CreateTaskFormData {
  title: string;
  description?: string;
  dueDate?: string;
  columnId: string;
}

// Zustand Store Types
export interface KanbanState {
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  setProjects: (projects: Project[]) => void;
  setCurrentProject: (project: Project | null) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, data: Partial<Project>) => void;
  removeProject: (id: string) => void;
}
