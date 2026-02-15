'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Trash2, Plus } from 'lucide-react';

interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

interface Tag {
  id: string;
  name: string;
  color: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  subtasks: Subtask[];
  tags: Tag[];
}

interface TaskModalProps {
  task: Task;
  columnId: string;
  onClose: () => void;
  onUpdate: (data: Partial<Task>) => void;
  onDelete: () => void;
}

const PREDEFINED_COLORS = [
  '#EF4444', // red
  '#F97316', // orange
  '#F59E0B', // amber
  '#22C55E', // green
  '#06B6D4', // cyan
  '#3B82F6', // blue
  '#8B5CF6', // violet
  '#EC4899', // pink
];

export function TaskModal({
  task,
  onClose,
  onUpdate,
  onDelete,
}: TaskModalProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [dueDate, setDueDate] = useState(
    task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
  );
  const [newTag, setNewTag] = useState('');
  const [selectedColor, setSelectedColor] = useState(PREDEFINED_COLORS[0]);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [newSubtask, setNewSubtask] = useState('');
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks);
  const [tags, setTags] = useState<Tag[]>(task.tags);
  const [isLoading, setIsLoading] = useState(false);

  // Sync local state when task prop changes
  useEffect(() => {
    setSubtasks(task.subtasks);
    setTags(task.tags);
  }, [task.subtasks, task.tags]);

  const handleSave = () => {
    onUpdate({
      title,
      description: description || null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    });
  };

  const handleAddTag = async () => {
    if (!newTag.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTag.trim(),
          color: selectedColor,
          taskId: task.id,
        }),
      });

      if (response.ok) {
        const { data } = await response.json();
        setTags((prev) => [...prev, data]);
        setNewTag('');
        setShowColorPicker(false);
      } else {
        const { error } = await response.json();
        alert(error || 'Failed to create tag');
      }
    } catch (error) {
      console.error('Create tag error:', error);
      alert('Failed to create tag');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTag = async (tagId: string) => {
    try {
      const response = await fetch(`/api/tags/${tagId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTags((prev) => prev.filter((t) => t.id !== tagId));
      }
    } catch (error) {
      console.error('Delete tag error:', error);
    }
  };

  const handleToggleSubtask = async (subtaskId: string, isCompleted: boolean) => {
    try {
      const response = await fetch(`/api/subtasks/${subtaskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !isCompleted }),
      });

      if (response.ok) {
        setSubtasks((prev) =>
          prev.map((s) =>
            s.id === subtaskId ? { ...s, isCompleted: !isCompleted } : s
          )
        );
      }
    } catch (error) {
      console.error('Toggle subtask error:', error);
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim() || isLoading) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/subtasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newSubtask.trim(),
          taskId: task.id,
        }),
      });

      if (response.ok) {
        const { data } = await response.json();
        setSubtasks((prev) => [...prev, data]);
        setNewSubtask('');
      } else {
        const { error } = await response.json();
        alert(error || 'Failed to create subtask');
      }
    } catch (error) {
      console.error('Create subtask error:', error);
      alert('Failed to create subtask');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSubtask = async (subtaskId: string) => {
    try {
      const response = await fetch(`/api/subtasks/${subtaskId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSubtasks((prev) => prev.filter((s) => s.id !== subtaskId));
      }
    } catch (error) {
      console.error('Delete subtask error:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-semibold">Edit Task</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600 resize-none"
              placeholder="Add a description..."
            />
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium mb-1">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Due Date
              </div>
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium mb-2">Tags</label>
            <div className="flex flex-wrap gap-1 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag.id}
                  className="text-xs px-2 py-1 rounded flex items-center gap-1 cursor-pointer group"
                  style={{
                    backgroundColor: `${tag.color}20`,
                    color: tag.color,
                  }}
                  onClick={() => handleDeleteTag(tag.id)}
                  title="Click to remove"
                >
                  {tag.name}
                  <X className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </span>
              ))}
            </div>
            <div className="space-y-2">
              {showColorPicker && (
                <div className="flex gap-1 flex-wrap">
                  {PREDEFINED_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        selectedColor === color
                          ? 'border-gray-800 dark:border-white scale-110'
                          : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => {
                    setNewTag(e.target.value);
                    if (!showColorPicker) setShowColorPicker(true);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                  placeholder="Add tag..."
                  className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"
                />
                <button
                  onClick={handleAddTag}
                  disabled={isLoading || !newTag.trim()}
                  className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Subtasks */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Subtasks ({subtasks.filter((s) => s.isCompleted).length}/
              {subtasks.length})
            </label>
            <div className="space-y-2 mb-2">
              {subtasks.map((subtask) => (
                <div
                  key={subtask.id}
                  className="flex items-center gap-2 group"
                >
                  <input
                    type="checkbox"
                    checked={subtask.isCompleted}
                    onChange={() =>
                      handleToggleSubtask(subtask.id, subtask.isCompleted)
                    }
                    className="rounded border-gray-300"
                  />
                  <span
                    className={`flex-1 text-sm ${
                      subtask.isCompleted ? 'line-through text-gray-500' : ''
                    }`}
                  >
                    {subtask.title}
                  </span>
                  <button
                    onClick={() => handleDeleteSubtask(subtask.id)}
                    className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                placeholder="Add subtask..."
                className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"
              />
              <button
                onClick={handleAddSubtask}
                disabled={isLoading || !newSubtask.trim()}
                className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onDelete}
            className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
