import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { KanbanData, Card, ColumnType } from './types';
import './KanbanBoard.css';
import Column from './Column';

const initialData: KanbanData = {
  todo: {
    id: 'todo',
    title: 'Todo',
    cards: [
      { id: '1', content: 'Create initial project plan' },
      { id: '2', content: 'Design landing page' },
      { id: '3', content: 'Review codebase structure' },
    ],
  },
  inProgress: {
    id: 'inProgress',
    title: 'In Progress',
    cards: [
      { id: '4', content: 'Implement authentication' },
      { id: '5', content: 'Set up database schema' },
      { id: '6', content: 'Fix navbar bugs' },
    ],
  },
  done: {
    id: 'done',
    title: 'Done',
    cards: [],
  },
};

const KanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState(initialData);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find source and destination columns
    let sourceColumn: ColumnType | null = null;
    let destColumn: ColumnType | null = null;
    let sourceCardIndex = -1;
    let destCardIndex = -1;

    // Find source column
    for (const [colId, column] of Object.entries(columns)) {
      const cardIndex = column.cards.findIndex((card : Card )=> card.id === activeId);
      if (cardIndex !== -1) {
        sourceColumn = colId as ColumnType;
        sourceCardIndex = cardIndex;
        break;
      }
    }

    // Find destination (could be a card or a column)
    for (const [colId, column] of Object.entries(columns)) {
      const cardIndex = column.cards.findIndex((card : Card ) => card.id === overId);
      if (cardIndex !== -1) {
        destColumn = colId as ColumnType;
        destCardIndex = cardIndex;
        break;
      }
      
      // Check if dropping on column itself
      if (colId === overId) {
        destColumn = colId as ColumnType;
        destCardIndex = column.cards.length; // Add to end
      }
    }

    if (!sourceColumn || !destColumn) return;

    // If moving within same column
    if (sourceColumn === destColumn) {
      const column = columns[sourceColumn];
      const newCards = arrayMove(column.cards, sourceCardIndex, destCardIndex);
      setColumns({
        ...columns,
        [sourceColumn]: { ...column, cards: newCards },
      });
    } else {
      // Moving between columns
      const sourceCol = columns[sourceColumn];
      const destCol = columns[destColumn];
      
      const [movedCard] = sourceCol.cards.splice(sourceCardIndex, 1);
      destCol.cards.splice(destCardIndex, 0, movedCard);
      
      setColumns({
        ...columns,
        [sourceColumn]: { ...sourceCol, cards: [...sourceCol.cards] },
        [destColumn]: { ...destCol, cards: [...destCol.cards] },
      });
    }
  };

  const addCard = (columnId: ColumnType, content: string) => {
    if (!content.trim()) return;
    
    const newCard: Card = {
      id: Date.now().toString(),
      content: content.trim(),
    };

    setColumns({
      ...columns,
      [columnId]: {
        ...columns[columnId],
        cards: [...columns[columnId].cards, newCard],
      },
    });
  };

  const deleteCard = (columnId: ColumnType, cardId: string) => {
    setColumns({
      ...columns,
      [columnId]: {
        ...columns[columnId],
        cards: columns[columnId].cards.filter(card => card.id !== cardId),
      },
    });
  };

  const updateCardContent = (columnId: ColumnType, cardId: string, newContent: string) => {
    if (!newContent.trim()) return;

    setColumns({
      ...columns,
      [columnId]: {
        ...columns[columnId],
        cards: columns[columnId].cards.map(card =>
          card.id === cardId ? { ...card, content: newContent.trim() } : card
        ),
      },
    });
  };

  return (
    <div className="kanban-board">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <div className="columns-container">
          {(Object.entries(columns) as [ColumnType, typeof columns.todo][]).map(([colId, column]) => (
            <Column
              key={colId}
              id={colId}
              title={column.title}
              cards={column.cards}
              onAddCard={addCard}
              onDeleteCard={deleteCard}
              onUpdateCard={updateCardContent}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
};

export default KanbanBoard;