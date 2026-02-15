'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, CheckSquare } from 'lucide-react';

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

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  isDragging?: boolean;
}

export function TaskCard({ task, onClick, isDragging = false }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const completedSubtasks = task.subtasks.filter((st) => st.isCompleted).length;
  const hasSubtasks = task.subtasks.length > 0;

  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? 'shadow-lg' : ''
      }`}
    >
      {/* Title */}
      <p className="text-sm font-medium mb-2 line-clamp-2">{task.title}</p>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.tags.map((tag) => (
            <span
              key={tag.id}
              className="text-xs px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: `${tag.color}20`,
                color: tag.color,
              }}
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Footer: Due date & Subtasks */}
      {(dueDate || hasSubtasks) && (
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {dueDate && (
            <div
              className={`flex items-center gap-1 ${
                isOverdue ? 'text-red-500' : ''
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>
                {dueDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
          )}

          {hasSubtasks && (
            <div className="flex items-center gap-1">
              <CheckSquare className="w-3 h-3" />
              <span>
                {completedSubtasks}/{task.subtasks.length}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
