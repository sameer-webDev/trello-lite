import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Board, List, Task, KanbanState, LabelColor } from '@/types/kanban';
import { loadState, saveState } from '@/utils/storage';
import { createBoard, createList, createTask, reorder, moveBetweenLists, getSampleBoard } from '@/utils/kanban';

// Action types
type KanbanAction =
  | { type: 'ADD_BOARD'; payload: { title: string; description?: string } }
  | { type: 'UPDATE_BOARD'; payload: { boardId: string; title: string; description?: string } }
  | { type: 'DELETE_BOARD'; payload: { boardId: string } }
  | { type: 'SET_ACTIVE_BOARD'; payload: { boardId: string | null } }
  | { type: 'ADD_LIST'; payload: { boardId: string; title: string } }
  | { type: 'UPDATE_LIST'; payload: { boardId: string; listId: string; title: string } }
  | { type: 'DELETE_LIST'; payload: { boardId: string; listId: string } }
  | { type: 'ADD_TASK'; payload: { boardId: string; listId: string; title: string; description?: string; labels?: LabelColor[] } }
  | { type: 'UPDATE_TASK'; payload: { boardId: string; taskId: string; updates: Partial<Task> } }
  | { type: 'DELETE_TASK'; payload: { boardId: string; listId: string; taskId: string } }
  | { type: 'REORDER_TASKS'; payload: { boardId: string; listId: string; startIndex: number; endIndex: number } }
  | { type: 'MOVE_TASK'; payload: { boardId: string; sourceListId: string; destListId: string; sourceIndex: number; destIndex: number } }
  | { type: 'REORDER_LISTS'; payload: { boardId: string; startIndex: number; endIndex: number } };

// Initial state
const getInitialState = (): KanbanState => {
  const savedState = loadState();
  if (savedState && savedState.boards.length > 0) {
    return savedState;
  }
  
  // Create sample board for new users
  const sampleBoard = getSampleBoard();
  return {
    boards: [sampleBoard],
    activeBoardId: sampleBoard.id,
  };
};

// Reducer
const kanbanReducer = (state: KanbanState, action: KanbanAction): KanbanState => {
  switch (action.type) {
    case 'ADD_BOARD': {
      const newBoard = createBoard(action.payload.title, action.payload.description);
      return {
        ...state,
        boards: [...state.boards, newBoard],
        activeBoardId: newBoard.id,
      };
    }

    case 'UPDATE_BOARD': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? { ...board, title: action.payload.title, description: action.payload.description, updatedAt: new Date().toISOString() }
            : board
        ),
      };
    }

    case 'DELETE_BOARD': {
      const filteredBoards = state.boards.filter((b) => b.id !== action.payload.boardId);
      return {
        ...state,
        boards: filteredBoards,
        activeBoardId: state.activeBoardId === action.payload.boardId
          ? (filteredBoards[0]?.id || null)
          : state.activeBoardId,
      };
    }

    case 'SET_ACTIVE_BOARD': {
      return {
        ...state,
        activeBoardId: action.payload.boardId,
      };
    }

    case 'ADD_LIST': {
      const newList = createList(action.payload.title);
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? { ...board, lists: [...board.lists, newList], updatedAt: new Date().toISOString() }
            : board
        ),
      };
    }

    case 'UPDATE_LIST': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                lists: board.lists.map((list) =>
                  list.id === action.payload.listId ? { ...list, title: action.payload.title } : list
                ),
                updatedAt: new Date().toISOString(),
              }
            : board
        ),
      };
    }

    case 'DELETE_LIST': {
      return {
        ...state,
        boards: state.boards.map((board) => {
          if (board.id !== action.payload.boardId) return board;
          
          const listToDelete = board.lists.find((l) => l.id === action.payload.listId);
          const newTasks = { ...board.tasks };
          
          // Remove tasks that belong to this list
          listToDelete?.taskIds.forEach((taskId) => {
            delete newTasks[taskId];
          });

          return {
            ...board,
            lists: board.lists.filter((l) => l.id !== action.payload.listId),
            tasks: newTasks,
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    }

    case 'ADD_TASK': {
      const newTask = createTask(action.payload.title, action.payload.description, action.payload.labels);
      return {
        ...state,
        boards: state.boards.map((board) => {
          if (board.id !== action.payload.boardId) return board;
          return {
            ...board,
            lists: board.lists.map((list) =>
              list.id === action.payload.listId
                ? { ...list, taskIds: [...list.taskIds, newTask.id] }
                : list
            ),
            tasks: { ...board.tasks, [newTask.id]: newTask },
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    }

    case 'UPDATE_TASK': {
      return {
        ...state,
        boards: state.boards.map((board) => {
          if (board.id !== action.payload.boardId) return board;
          const task = board.tasks[action.payload.taskId];
          if (!task) return board;
          return {
            ...board,
            tasks: {
              ...board.tasks,
              [action.payload.taskId]: {
                ...task,
                ...action.payload.updates,
                updatedAt: new Date().toISOString(),
              },
            },
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    }

    case 'DELETE_TASK': {
      return {
        ...state,
        boards: state.boards.map((board) => {
          if (board.id !== action.payload.boardId) return board;
          const newTasks = { ...board.tasks };
          delete newTasks[action.payload.taskId];
          return {
            ...board,
            lists: board.lists.map((list) =>
              list.id === action.payload.listId
                ? { ...list, taskIds: list.taskIds.filter((id) => id !== action.payload.taskId) }
                : list
            ),
            tasks: newTasks,
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    }

    case 'REORDER_TASKS': {
      return {
        ...state,
        boards: state.boards.map((board) => {
          if (board.id !== action.payload.boardId) return board;
          return {
            ...board,
            lists: board.lists.map((list) =>
              list.id === action.payload.listId
                ? { ...list, taskIds: reorder(list.taskIds, action.payload.startIndex, action.payload.endIndex) }
                : list
            ),
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    }

    case 'MOVE_TASK': {
      return {
        ...state,
        boards: state.boards.map((board) => {
          if (board.id !== action.payload.boardId) return board;
          
          const sourceList = board.lists.find((l) => l.id === action.payload.sourceListId);
          const destList = board.lists.find((l) => l.id === action.payload.destListId);
          
          if (!sourceList || !destList) return board;

          const { source, destination } = moveBetweenLists(
            sourceList,
            destList,
            action.payload.sourceIndex,
            action.payload.destIndex
          );

          return {
            ...board,
            lists: board.lists.map((list) => {
              if (list.id === action.payload.sourceListId) return source;
              if (list.id === action.payload.destListId) return destination;
              return list;
            }),
            updatedAt: new Date().toISOString(),
          };
        }),
      };
    }

    case 'REORDER_LISTS': {
      return {
        ...state,
        boards: state.boards.map((board) =>
          board.id === action.payload.boardId
            ? {
                ...board,
                lists: reorder(board.lists, action.payload.startIndex, action.payload.endIndex),
                updatedAt: new Date().toISOString(),
              }
            : board
        ),
      };
    }

    default:
      return state;
  }
};

// Context
interface KanbanContextType {
  state: KanbanState;
  dispatch: React.Dispatch<KanbanAction>;
  activeBoard: Board | null;
}

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

// Provider
export const KanbanProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(kanbanReducer, undefined, getInitialState);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeBoard = state.boards.find((b) => b.id === state.activeBoardId) || null;

  return (
    <KanbanContext.Provider value={{ state, dispatch, activeBoard }}>
      {children}
    </KanbanContext.Provider>
  );
};

// Hook
export const useKanban = () => {
  const context = useContext(KanbanContext);
  if (context === undefined) {
    throw new Error('useKanban must be used within a KanbanProvider');
  }
  return context;
};
