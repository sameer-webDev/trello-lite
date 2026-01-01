import { useState } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { List, Task, LabelColor } from '@/types/kanban';
import { TaskCard } from './TaskCard';
import { TaskEditModal } from './TaskEditModal';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface KanbanListProps {
  list: List;
  tasks: Record<string, Task>;
  index: number;
  boardId: string;
  onAddTask: (listId: string, title: string, description?: string, labels?: LabelColor[]) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onDeleteTask: (listId: string, taskId: string) => void;
  onUpdateList: (listId: string, title: string) => void;
  onDeleteList: (listId: string) => void;
}

export const KanbanList = ({
  list,
  tasks,
  index,
  boardId,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onUpdateList,
  onDeleteList,
}: KanbanListProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(list.title);
  const [isAddingTask, setIsAddingTask] = useState(false);

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle !== list.title) {
      onUpdateList(list.id, editTitle.trim());
    } else {
      setEditTitle(list.title);
    }
    setIsEditing(false);
  };

  const handleAddTask = (title: string, description: string, labels: LabelColor[]) => {
    onAddTask(list.id, title, description, labels);
    setIsAddingTask(false);
  };

  const listTasks = list.taskIds.map((taskId) => tasks[taskId]).filter(Boolean);

  return (
    <Draggable draggableId={`list-${list.id}`} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`flex w-72 flex-shrink-0 flex-col rounded-xl bg-list ${
            snapshot.isDragging ? 'list-dragging shadow-dragging' : ''
          }`}
        >
          {/* List Header */}
          <div
            {...provided.dragHandleProps}
            className="flex items-center justify-between px-3 py-3"
          >
            {isEditing ? (
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveTitle();
                  if (e.key === 'Escape') {
                    setEditTitle(list.title);
                    setIsEditing(false);
                  }
                }}
                autoFocus
                className="h-7 text-sm font-semibold"
              />
            ) : (
              <h3
                className="text-sm font-semibold text-list-header cursor-pointer hover:text-primary transition-colors"
                onClick={() => setIsEditing(true)}
              >
                {list.title}
              </h3>
            )}

            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground mr-1">
                {listTasks.length}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="p-1 rounded-md hover:bg-muted transition-colors"
                    aria-label="List options"
                  >
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDeleteList(list.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Task List */}
          <Droppable droppableId={list.id} type="task">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`flex-1 overflow-y-auto px-2 pb-2 space-y-2 min-h-[60px] scrollbar-thin ${
                  snapshot.isDraggingOver ? 'bg-primary/5 rounded-lg' : ''
                }`}
              >
                {listTasks.map((task, taskIndex) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={taskIndex}
                    boardId={boardId}
                    listId={list.id}
                    onUpdate={onUpdateTask}
                    onDelete={(taskId) => onDeleteTask(list.id, taskId)}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Add Task Button */}
          <div className="p-2 pt-0">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
              onClick={() => setIsAddingTask(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add a card
            </Button>
          </div>

          <TaskEditModal
            isOpen={isAddingTask}
            onClose={() => setIsAddingTask(false)}
            onSave={handleAddTask}
          />
        </div>
      )}
    </Draggable>
  );
};
