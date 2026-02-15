'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus, Settings, ArrowLeft, Sparkles } from 'lucide-react';
import { Column } from '@/components/Column';
import { TaskCard } from '@/components/TaskCard';
import { TaskModal } from '@/components/TaskModal';

interface Task {
  id: string;
  columnId: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  order: number;
  subtasks: { id: string; title: string; isCompleted: boolean }[];
  tags: { id: string; name: string; color: string }[];
}

interface Column {
  id: string;
  name: string;
  order: number;
  color: string | null;
  tasks: Task[];
}

interface Project {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  columns: Column[];
}

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const fetchProject = useCallback(async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/auth/login');
          return;
        }
        router.push('/dashboard');
        return;
      }

      setProject(data.data);
    } catch (error) {
      console.error('Failed to fetch project:', error);
      router.push('/dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [projectId, router]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = findTaskById(active.id as string);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over || active.id === over.id) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the columns
    const activeColumn = findColumnByTaskId(activeId);
    const overColumn = findColumnByTaskId(overId) || findColumnById(overId);

    if (!activeColumn || !overColumn) return;

    // Optimistic update
    const newColumns = [...project!.columns];
    const activeColIndex = newColumns.findIndex((c) => c.id === activeColumn.id);
    const overColIndex = newColumns.findIndex((c) => c.id === overColumn.id);

    const taskIndex = newColumns[activeColIndex].tasks.findIndex((t) => t.id === activeId);
    const [task] = newColumns[activeColIndex].tasks.splice(taskIndex, 1);

    if (activeColumn.id === overColumn.id) {
      // Reordering within the same column
      const overTaskIndex = newColumns[overColIndex].tasks.findIndex((t) => t.id === overId);
      newColumns[overColIndex].tasks.splice(overTaskIndex, 0, task);
    } else {
      // Moving to a different column
      task.columnId = overColumn.id;
      const insertIndex = newColumns[overColIndex].tasks.findIndex((t) => t.id === overId);
      if (insertIndex === -1) {
        newColumns[overColIndex].tasks.push(task);
      } else {
        newColumns[overColIndex].tasks.splice(insertIndex, 0, task);
      }
    }

    setProject((prev) => prev ? { ...prev, columns: newColumns } : null);

    // Update on server
    try {
      await fetch(`/api/tasks/${activeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columnId: overColumn.id }),
      });
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const findTaskById = (id: string): Task | undefined => {
    for (const column of project?.columns || []) {
      const task = column.tasks.find((t) => t.id === id);
      if (task) return task;
    }
    return undefined;
  };

  const findColumnByTaskId = (taskId: string): Column | undefined => {
    return project?.columns.find((col) => col.tasks.some((t) => t.id === taskId));
  };

  const findColumnById = (id: string): Column | undefined => {
    return project?.columns.find((col) => col.id === id);
  };

  const handleCreateTask = async (columnId: string, title: string) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columnId, title }),
      });

      const data = await response.json();

      if (response.ok) {
        setProject((prev) => {
          if (!prev) return prev;
          const newColumns = prev.columns.map((col) => {
            if (col.id === columnId) {
              return { ...col, tasks: [...col.tasks, data.data] };
            }
            return col;
          });
          return { ...prev, columns: newColumns };
        });
      }
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleUpdateTask = async (taskId: string, data: Partial<Task>) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        fetchProject();
        setSelectedTask(null);
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setProject((prev) => {
          if (!prev) return prev;
          const newColumns = prev.columns.map((col) => ({
            ...col,
            tasks: col.tasks.filter((t) => t.id !== taskId),
          }));
          return { ...prev, columns: newColumns };
        });
        setSelectedTask(null);
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-3">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: project.color || '#0ea5e9' }}
            />
            <h1 className="text-xl font-bold">{project.name}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            AI Suggest
          </button>
          <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-x-auto">
          <div className="flex gap-4 h-full min-w-max px-1">
            <SortableContext
              items={project.columns.map((c) => c.id)}
              strategy={horizontalListSortingStrategy}
            >
              {project.columns.map((column) => (
                <Column
                  key={column.id}
                  column={column}
                  onCreateTask={(title) => handleCreateTask(column.id, title)}
                  onTaskClick={(task) => {
                    setSelectedTask(task);
                    setSelectedColumnId(column.id);
                  }}
                />
              ))}
            </SortableContext>

            {/* Add Column Button */}
            <div className="w-72 flex-shrink-0">
              <button className="w-full p-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" />
                Add Column
              </button>
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="rotate-3 shadow-xl">
              <TaskCard task={activeTask} isDragging />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {/* Task Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          columnId={selectedColumnId!}
          onClose={() => {
            setSelectedTask(null);
            setSelectedColumnId(null);
          }}
          onUpdate={(data) => handleUpdateTask(selectedTask.id, data)}
          onDelete={() => handleDeleteTask(selectedTask.id)}
        />
      )}
    </div>
  );
}
