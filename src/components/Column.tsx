'use client';

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, MoreHorizontal } from 'lucide-react';
import { TaskCard } from './TaskCard';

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

interface ColumnProps {
  column: {
    id: string;
    name: string;
    order: number;
    color: string | null;
    tasks: Task[];
  };
  onCreateTask: (title: string) => void;
  onTaskClick: (task: Task) => void;
}

export function Column({ column, onCreateTask, onTaskClick }: ColumnProps) {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: 'column',
      column,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      onCreateTask(newTaskTitle.trim());
      setNewTaskTitle('');
      setIsAddingTask(false);
    }
  };

  const completedSubtasks = column.tasks.reduce(
    (acc, task) =>
      acc + task.subtasks.filter((st) => st.isCompleted).length,
    0
  );
  const totalSubtasks = column.tasks.reduce(
    (acc, task) => acc + task.subtasks.length,
    0
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="w-72 flex-shrink-0 bg-gray-100 dark:bg-gray-800/50 rounded-xl flex flex-col max-h-full"
    >
      {/* Column Header */}
      <div
        {...attributes}
        {...listeners}
        className="p-3 flex items-center justify-between cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: column.color || '#94a3b8' }}
          />
          <span className="font-medium text-sm">{column.name}</span>
          <span className="text-xs text-gray-500 bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded">
            {column.tasks.length}
          </span>
        </div>
        <button className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded">
          <MoreHorizontal className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Tasks */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 kanban-column">
        {column.tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task)}
          />
        ))}
      </div>

      {/* Add Task */}
      <div className="p-2">
        {isAddingTask ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 shadow-sm">
            <textarea
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Enter task title..."
              className="w-full px-2 py-1 text-sm resize-none border-0 focus:outline-none focus:ring-0 bg-transparent"
              rows={2}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAddTask();
                }
                if (e.key === 'Escape') {
                  setIsAddingTask(false);
                  setNewTaskTitle('');
                }
              }}
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={handleAddTask}
                className="px-3 py-1 bg-primary-600 text-white text-sm rounded hover:bg-primary-700"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setIsAddingTask(false);
                  setNewTaskTitle('');
                }}
                className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAddingTask(true)}
            className="w-full p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg flex items-center justify-center gap-2 text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        )}
      </div>
    </div>
  );
}
