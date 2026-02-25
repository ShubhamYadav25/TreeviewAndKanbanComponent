import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Card from './Card';
import { Card as CardType, ColumnType } from './types';
import './Column.css';

interface ColumnProps {
  id: ColumnType;
  title: string;
  cards: CardType[];
  onAddCard: (columnId: ColumnType, content: string) => void;
  onDeleteCard: (columnId: ColumnType, cardId: string) => void;
  onUpdateCard: (columnId: ColumnType, cardId: string, newContent: string) => void;
}

const Column: React.FC<ColumnProps> = ({
  id,
  title,
  cards,
  onAddCard,
  onDeleteCard,
  onUpdateCard,
}) => {
  const [newCardContent, setNewCardContent] = useState('');
  const { setNodeRef } = useDroppable({ id });

  const handleAddCard = () => {
    if (newCardContent.trim()) {
      onAddCard(id, newCardContent);
      setNewCardContent('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddCard();
    }
  };

  return (
    <div className="column" ref={setNodeRef}>
      <div className="column-header">
        <h2 className="column-title">{title}</h2>
        <span className="card-count">{cards.length}</span>
      </div>

      <div className="cards-container">
        <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <Card
              key={card.id}
              id={card.id}
              content={card.content}
              onDelete={() => onDeleteCard(id, card.id)}
              onUpdate={(newContent) => onUpdateCard(id, card.id, newContent)}
            />
          ))}
        </SortableContext>
      </div>

      <div className="add-card-form">
        <input
          type="text"
          value={newCardContent}
          onChange={(e) => setNewCardContent(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="+ Add a card"
          className="card-input"
        />
        {newCardContent.trim() && (
          <button onClick={handleAddCard} className="add-button">
            Add
          </button>
        )}
      </div>
    </div>
  );
};

export default Column;