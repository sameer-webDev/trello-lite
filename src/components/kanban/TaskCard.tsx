import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Task, LabelColor } from '@/types/kanban';
import { LabelBadge } from './LabelBadge';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TaskEditModal } from './TaskEditModal';

interface TaskCardProps {
  task: Task;
  index: number;
  boardId: string;
  listId: string;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
}

export const TaskCard = ({ task, index, boardId, listId, onUpdate, onDelete }: TaskCardProps) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleSave = (title: string, description: string, labels: LabelColor[]) => {
    onUpdate(task.id, { title, description, labels });
    setIsEditModalOpen(false);
  };

  return (
    <>
      <Draggable draggableId={task.id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`group relative rounded-lg bg-card p-3 shadow-card transition-card hover:shadow-card-hover ${
              snapshot.isDragging ? 'task-dragging shadow-dragging' : ''
            }`}
          >
            {/* Labels */}
            {task.labels.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1">
                {task.labels.map((label) => (
                  <LabelBadge key={label} color={label} />
                ))}
              </div>
            )}

            {/* Task title */}
            <h4 className="text-sm font-medium text-card-foreground pr-6">{task.title}</h4>

            {/* Description preview */}
            {task.description && (
              <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{task.description}</p>
            )}

            {/* Actions menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-muted"
                  aria-label="Task options"
                >
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => setIsEditModalOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(task.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </Draggable>

      <TaskEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        task={task}
        onSave={handleSave}
      />
    </>
  );
};
