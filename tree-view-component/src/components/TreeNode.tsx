import React, { useState, useRef, useEffect } from 'react';
import { TreeNodeData } from '../types';
import './TreeView.css';

interface TreeNodeProps {
  node: TreeNodeData;
  level: number;
  onToggle: (nodeId: string) => void;
  onAddChild: (parentId: string) => void;
  onDelete: (nodeId: string) => void;
  onEdit: (nodeId: string, newName: string) => void;
  onDragStart: (e: React.DragEvent, nodeId: string, parentId: string | null) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, targetNodeId: string, targetParentId: string | null) => void;
  parentId: string | null;
  isDragOver?: boolean;
}

// Function to get next alphabet letter
const getNextAlphabet = (currentName: string): string => {
  if (currentName.length === 1 && currentName.match(/[A-Z]/)) {
    const nextCharCode = currentName.charCodeAt(0) + 1;
    if (nextCharCode <= 90) { // Z is 90
      return String.fromCharCode(nextCharCode);
    }
  }
  // If not a single letter or beyond Z, append a number
  return `${currentName}1`;
};

const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  level,
  onToggle,
  onAddChild,
  onDelete,
  onEdit,
  onDragStart,
  onDragOver,
  onDrop,
  parentId,
  isDragOver
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [isEditing]);

  const handleEdit = () => {
    if (editValue.trim() && editValue !== node.name) {
      onEdit(node.id, editValue.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEdit();
    } else if (e.key === 'Escape') {
      setEditValue(node.name);
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (showDeleteConfirm) {
      onDelete(node.id);
      setShowDeleteConfirm(false);
    } else {
      setShowDeleteConfirm(true);
    }
  };

  const handleAddChild = () => {
    // Get the next alphabet based on the current node's children
    const childNames = node.children?.map(child => child.name) || [];
    let nextName = 'A';
    
    if (childNames.length > 0) {
      // Sort alphabetically and get the last one
      const sortedNames = [...childNames].sort();
      const lastName = sortedNames[sortedNames.length - 1];
      nextName = getNextAlphabet(lastName);
    }
    
    // Prompt with suggested name
    const newNodeName = prompt('Enter node name:', nextName);
    if (newNodeName) {
      onAddChild(node.id);
    }
  };

  return (
    <div
      className={`tree-node ${isDragOver ? 'drag-over' : ''}`}
      style={{ marginLeft: `${level * 24}px` }}
      data-level={level}
      draggable={!isEditing}
      onDragStart={(e) => onDragStart(e, node.id, parentId)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, node.id, parentId)}
    >
      <div className="node-content">
        <div className="node-main">
          {node.children && node.children.length > 0 ? (
            <button
              className="expand-button"
              onClick={() => onToggle(node.id)}
              disabled={node.isLoading}
            >
              {node.isLoading ? '⌛' : (node.isExpanded ? '−' : '+')}
            </button>
          ) : (
            <span className="expand-placeholder">•</span>
          )}
          
          {isEditing ? (
            <input
              ref={editInputRef}
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleEdit}
              onKeyDown={handleKeyDown}
              className="edit-input"
            />
          ) : (
            <span
              className="node-name"
              onDoubleClick={() => setIsEditing(true)}
            >
              {node.name}
            </span>
          )}
        </div>

        <div className="node-actions">
          <button
            className="action-button add"
            onClick={handleAddChild}
            title="Add Child"
          >
            +
          </button>
          <button
            className={`action-button delete ${showDeleteConfirm ? 'confirm' : ''}`}
            onClick={handleDelete}
            onMouseLeave={() => setShowDeleteConfirm(false)}
            title={showDeleteConfirm ? 'Click again to confirm' : 'Delete'}
          >
            {showDeleteConfirm ? '✓' : '×'}
          </button>
        </div>
      </div>

      {node.isExpanded && node.children && node.children.length > 0 && (
        <div className="children-container">
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              onToggle={onToggle}
              onAddChild={onAddChild}
              onDelete={onDelete}
              onEdit={onEdit}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              parentId={node.id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default TreeNode;