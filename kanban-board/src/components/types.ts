export interface Card {
  id: string;
  content: string;
}

export interface Column {
  id: ColumnType;
  title: string;
  cards: Card[];
}

export type ColumnType = 'todo' | 'inProgress' | 'done';

export interface KanbanData {
  todo: Column;
  inProgress: Column;
  done: Column;
}