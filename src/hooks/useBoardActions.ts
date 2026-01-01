import { useKanban } from '@/context/KanbanContext';
import { LabelColor, Task } from '@/types/kanban';

export const useBoardActions = () => {
  const { dispatch, state } = useKanban();

  const addBoard = (title: string, description?: string) => {
    dispatch({ type: 'ADD_BOARD', payload: { title, description } });
  };

  const updateBoard = (boardId: string, title: string, description?: string) => {
    dispatch({ type: 'UPDATE_BOARD', payload: { boardId, title, description } });
  };

  const deleteBoard = (boardId: string) => {
    dispatch({ type: 'DELETE_BOARD', payload: { boardId } });
  };

  const setActiveBoard = (boardId: string | null) => {
    dispatch({ type: 'SET_ACTIVE_BOARD', payload: { boardId } });
  };

  const addList = (boardId: string, title: string) => {
    dispatch({ type: 'ADD_LIST', payload: { boardId, title } });
  };

  const updateList = (boardId: string, listId: string, title: string) => {
    dispatch({ type: 'UPDATE_LIST', payload: { boardId, listId, title } });
  };

  const deleteList = (boardId: string, listId: string) => {
    dispatch({ type: 'DELETE_LIST', payload: { boardId, listId } });
  };

  const addTask = (boardId: string, listId: string, title: string, description?: string, labels?: LabelColor[]) => {
    dispatch({ type: 'ADD_TASK', payload: { boardId, listId, title, description, labels } });
  };

  const updateTask = (boardId: string, taskId: string, updates: Partial<Task>) => {
    dispatch({ type: 'UPDATE_TASK', payload: { boardId, taskId, updates } });
  };

  const deleteTask = (boardId: string, listId: string, taskId: string) => {
    dispatch({ type: 'DELETE_TASK', payload: { boardId, listId, taskId } });
  };

  const reorderTasks = (boardId: string, listId: string, startIndex: number, endIndex: number) => {
    dispatch({ type: 'REORDER_TASKS', payload: { boardId, listId, startIndex, endIndex } });
  };

  const moveTask = (
    boardId: string,
    sourceListId: string,
    destListId: string,
    sourceIndex: number,
    destIndex: number
  ) => {
    dispatch({ type: 'MOVE_TASK', payload: { boardId, sourceListId, destListId, sourceIndex, destIndex } });
  };

  const reorderLists = (boardId: string, startIndex: number, endIndex: number) => {
    dispatch({ type: 'REORDER_LISTS', payload: { boardId, startIndex, endIndex } });
  };

  return {
    boards: state.boards,
    activeBoardId: state.activeBoardId,
    addBoard,
    updateBoard,
    deleteBoard,
    setActiveBoard,
    addList,
    updateList,
    deleteList,
    addTask,
    updateTask,
    deleteTask,
    reorderTasks,
    moveTask,
    reorderLists,
  };
};
