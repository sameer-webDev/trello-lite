// Utility functions for Kanban operations
import { v4 as uuidv4 } from 'uuid';
import { Board, List, Task, LabelColor } from '@/types/kanban';

export const createBoard = (title: string, description?: string): Board => ({
  id: uuidv4(),
  title,
  description,
  lists: [],
  tasks: {},
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export const createList = (title: string): List => ({
  id: uuidv4(),
  title,
  taskIds: [],
});

export const createTask = (
  title: string,
  description?: string,
  labels: LabelColor[] = []
): Task => ({
  id: uuidv4(),
  title,
  description,
  labels,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

// Reorder items in an array
export const reorder = <T>(list: T[], startIndex: number, endIndex: number): T[] => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

// Move item between lists
export const moveBetweenLists = (
  sourceList: List,
  destList: List,
  sourceIndex: number,
  destIndex: number
): { source: List; destination: List } => {
  const sourceTaskIds = Array.from(sourceList.taskIds);
  const destTaskIds = Array.from(destList.taskIds);
  
  const [removed] = sourceTaskIds.splice(sourceIndex, 1);
  destTaskIds.splice(destIndex, 0, removed);

  return {
    source: { ...sourceList, taskIds: sourceTaskIds },
    destination: { ...destList, taskIds: destTaskIds },
  };
};

// Get sample board for new users
export const getSampleBoard = (): Board => {
  const board = createBoard('My First Board', 'A sample Kanban board to get you started');
  
  const todoList = createList('To Do');
  const inProgressList = createList('In Progress');
  const doneList = createList('Done');

  const task1 = createTask('Welcome to Kanban!', 'Drag and drop tasks between lists', ['blue']);
  const task2 = createTask('Create new tasks', 'Click the + button to add tasks', ['green']);
  const task3 = createTask('Edit task details', 'Click on a task to edit it', ['purple']);
  const task4 = createTask('Sample in-progress task', 'This task is being worked on', ['orange']);
  const task5 = createTask('Completed task', 'This task is done!', ['green']);

  todoList.taskIds = [task1.id, task2.id, task3.id];
  inProgressList.taskIds = [task4.id];
  doneList.taskIds = [task5.id];

  board.lists = [todoList, inProgressList, doneList];
  board.tasks = {
    [task1.id]: task1,
    [task2.id]: task2,
    [task3.id]: task3,
    [task4.id]: task4,
    [task5.id]: task5,
  };

  return board;
};
