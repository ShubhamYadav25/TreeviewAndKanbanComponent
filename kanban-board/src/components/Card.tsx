import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './Card.css';

interface CardProps {
  id: string;
  content: string;
  onDelete: () => void;
  onUpdate: (newContent: string) => void;
}

const Card: React.FC<CardProps> = ({ id, content, onDelete, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(content);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditContent(content);
  };

  const handleBlur = () => {
    if (editContent.trim() && editContent !== content) {
      onUpdate(editContent.trim());
    }
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card ${isDragging ? 'dragging' : ''}`}
      {...attributes}
    >
      <div className="card-content" onDoubleClick={handleDoubleClick}>
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onBlur={handleBlur}
            onKeyPress={handleKeyPress}
            className="card-edit-input"
          />
        ) : (
          <>
            <span className="drag-handle" {...listeners}>⋮⋮</span>
            <span className="card-text">{content}</span>
          </>
        )}
      </div>
      <button onClick={onDelete} className="delete-button" title="Delete card">
        ×
      </button>
    </div>
  );
};

export default Card;