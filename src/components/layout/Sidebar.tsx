import { useState } from 'react';
import { useKanban } from '@/context/KanbanContext';
import { useBoardActions } from '@/hooks/useBoardActions';
import { Layout, Plus, ChevronLeft, Trash2, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar = ({ isOpen, onToggle }: SidebarProps) => {
  const { state } = useKanban();
  const { boards, activeBoardId, setActiveBoard, addBoard, updateBoard, deleteBoard } = useBoardActions();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<{ id: string; title: string; description?: string } | null>(null);
  const [boardToDelete, setBoardToDelete] = useState<string | null>(null);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [newBoardDescription, setNewBoardDescription] = useState('');

  const handleCreateBoard = () => {
    if (newBoardTitle.trim()) {
      addBoard(newBoardTitle.trim(), newBoardDescription.trim() || undefined);
      setNewBoardTitle('');
      setNewBoardDescription('');
      setIsCreateModalOpen(false);
    }
  };

  const handleEditBoard = () => {
    if (editingBoard && editingBoard.title.trim()) {
      updateBoard(editingBoard.id, editingBoard.title.trim(), editingBoard.description?.trim() || undefined);
      setEditingBoard(null);
      setIsEditModalOpen(false);
    }
  };

  const handleDeleteBoard = () => {
    if (boardToDelete) {
      deleteBoard(boardToDelete);
      setBoardToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const openEditModal = (board: typeof boards[0]) => {
    setEditingBoard({ id: board.id, title: board.title, description: board.description });
    setIsEditModalOpen(true);
  };

  const openDeleteDialog = (boardId: string) => {
    setBoardToDelete(boardId);
    setIsDeleteDialogOpen(true);
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-40 h-full bg-card border-r border-border transition-all duration-300 ${
          isOpen ? 'w-64' : 'w-0'
        } overflow-hidden`}
      >
        <div className="flex h-full flex-col w-64">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-4 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Layout className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">Kanban</span>
            </div>
            <button
              onClick={onToggle}
              className="p-1 rounded-md hover:bg-muted transition-colors"
              aria-label="Close sidebar"
            >
              <ChevronLeft className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>

          {/* Boards List */}
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Your Boards
              </h2>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6"
                onClick={() => setIsCreateModalOpen(true)}
                aria-label="Create new board"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <nav className="space-y-1">
              {boards.map((board) => (
                <div
                  key={board.id}
                  className={`group flex items-center justify-between rounded-lg px-3 py-2 cursor-pointer transition-colors ${
                    activeBoardId === board.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted text-foreground'
                  }`}
                  onClick={() => setActiveBoard(board.id)}
                >
                  <span className="text-sm font-medium truncate flex-1">{board.title}</span>
                  <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                    activeBoardId === board.id ? 'text-primary-foreground/80' : 'text-muted-foreground'
                  }`}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(board);
                      }}
                      className="p-1 rounded hover:bg-background/20"
                      aria-label="Edit board"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDeleteDialog(board.id);
                      }}
                      className="p-1 rounded hover:bg-background/20"
                      aria-label="Delete board"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </nav>

            {boards.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No boards yet. Create your first board!
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-border p-4">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Create New Board
            </Button>
          </div>
        </div>
      </aside>

      {/* Toggle Button (when closed) */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed left-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-lg bg-card border border-border shadow-md hover:bg-muted transition-colors"
          aria-label="Open sidebar"
        >
          <Layout className="h-5 w-5 text-foreground" />
        </button>
      )}

      {/* Create Board Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Board</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="board-title">Board Name</Label>
              <Input
                id="board-title"
                value={newBoardTitle}
                onChange={(e) => setNewBoardTitle(e.target.value)}
                placeholder="Enter board name..."
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="board-description">Description (optional)</Label>
              <Textarea
                id="board-description"
                value={newBoardDescription}
                onChange={(e) => setNewBoardDescription(e.target.value)}
                placeholder="Add a description..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateBoard} disabled={!newBoardTitle.trim()}>
              Create Board
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Board Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Board</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-board-title">Board Name</Label>
              <Input
                id="edit-board-title"
                value={editingBoard?.title || ''}
                onChange={(e) =>
                  setEditingBoard((prev) => (prev ? { ...prev, title: e.target.value } : null))
                }
                placeholder="Enter board name..."
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-board-description">Description (optional)</Label>
              <Textarea
                id="edit-board-description"
                value={editingBoard?.description || ''}
                onChange={(e) =>
                  setEditingBoard((prev) => (prev ? { ...prev, description: e.target.value } : null))
                }
                placeholder="Add a description..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditBoard} disabled={!editingBoard?.title.trim()}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Board</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this board? This action cannot be undone.
              All lists and tasks within this board will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBoard}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
