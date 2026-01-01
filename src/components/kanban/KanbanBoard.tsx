import { useState } from 'react';
import { DragDropContext, Droppable, DropResult } from '@hello-pangea/dnd';
import { useKanban } from '@/context/KanbanContext';
import { useBoardActions } from '@/hooks/useBoardActions';
import { KanbanList } from './KanbanList';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const KanbanBoard = () => {
  const { activeBoard } = useKanban();
  const {
    addList,
    updateList,
    deleteList,
    addTask,
    updateTask,
    deleteTask,
    reorderTasks,
    moveTask,
    reorderLists,
  } = useBoardActions();

  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  if (!activeBoard) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-foreground">No board selected</h2>
          <p className="mt-2 text-muted-foreground">Create a new board or select one from the sidebar</p>
        </div>
      </div>
    );
  }

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, type, draggableId } = result;

    if (!destination) return;

    // If dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Reorder lists
    if (type === 'list') {
      reorderLists(activeBoard.id, source.index, destination.index);
      return;
    }

    // Reorder tasks within the same list
    if (source.droppableId === destination.droppableId) {
      reorderTasks(activeBoard.id, source.droppableId, source.index, destination.index);
      return;
    }

    // Move task between lists
    moveTask(
      activeBoard.id,
      source.droppableId,
      destination.droppableId,
      source.index,
      destination.index
    );
  };

  const handleAddList = () => {
    if (newListTitle.trim()) {
      addList(activeBoard.id, newListTitle.trim());
      setNewListTitle('');
      setIsAddingList(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Board Header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">{activeBoard.title}</h1>
          {activeBoard.description && (
            <p className="text-sm text-muted-foreground mt-1">{activeBoard.description}</p>
          )}
        </div>
      </div>

      {/* Board Content */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden bg-board p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="board" type="list" direction="horizontal">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="flex h-full gap-4"
              >
                {activeBoard.lists.map((list, index) => (
                  <KanbanList
                    key={list.id}
                    list={list}
                    tasks={activeBoard.tasks}
                    index={index}
                    boardId={activeBoard.id}
                    onAddTask={(listId, title, description, labels) =>
                      addTask(activeBoard.id, listId, title, description, labels)
                    }
                    onUpdateTask={(taskId, updates) =>
                      updateTask(activeBoard.id, taskId, updates)
                    }
                    onDeleteTask={(listId, taskId) =>
                      deleteTask(activeBoard.id, listId, taskId)
                    }
                    onUpdateList={(listId, title) =>
                      updateList(activeBoard.id, listId, title)
                    }
                    onDeleteList={(listId) => deleteList(activeBoard.id, listId)}
                  />
                ))}
                {provided.placeholder}

                {/* Add List */}
                <div className="w-72 flex-shrink-0">
                  {isAddingList ? (
                    <div className="rounded-xl bg-list p-3 space-y-2">
                      <Input
                        value={newListTitle}
                        onChange={(e) => setNewListTitle(e.target.value)}
                        placeholder="Enter list title..."
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddList();
                          if (e.key === 'Escape') {
                            setNewListTitle('');
                            setIsAddingList(false);
                          }
                        }}
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleAddList}>
                          Add list
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setNewListTitle('');
                            setIsAddingList(false);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      className="w-full justify-start bg-muted/50 hover:bg-muted text-muted-foreground"
                      onClick={() => setIsAddingList(true)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add another list
                    </Button>
                  )}
                </div>
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </div>
  );
};
