import React, { useState, useCallback } from 'react';
import { TreeNodeData, TreeViewProps } from '../types';
import TreeNode from './TreeNode';
import './TreeView.css';

// Helper function to generate next alphabet for new root nodes
const getNextRootAlphabet = (nodes: TreeNodeData[]): string => {
  if (nodes.length === 0) return 'A';
  
  const rootNames = nodes.map(node => node.name).filter(name => name.length === 1 && name.match(/[A-Z]/));
  if (rootNames.length === 0) return 'A';
  
  const sortedNames = [...rootNames].sort();
  const lastName = sortedNames[sortedNames.length - 1];
  const lastCharCode = lastName.charCodeAt(0);
  
  if (lastCharCode < 90) { // 90 is 'Z'
    return String.fromCharCode(lastCharCode + 1);
  }
  
  // If we've used all A-Z, start appending numbers
  return `A${nodes.length + 1}`;
};

// Helper function to generate next child alphabet
const getNextChildAlphabet = (parentNode: TreeNodeData): string => {
  const children = parentNode.children || [];
  if (children.length === 0) return 'A';
  
  const childNames = children.map(child => child.name);
  const sortedNames = [...childNames].sort();
  const lastName = sortedNames[sortedNames.length - 1];
  
  if (lastName.length === 1 && lastName.match(/[A-Z]/)) {
    const lastCharCode = lastName.charCodeAt(0);
    if (lastCharCode < 90) {
      return String.fromCharCode(lastCharCode + 1);
    }
  }
  
  // If beyond Z or not a single letter, append number
  return `${lastName}1`;
};

const TreeView: React.FC<TreeViewProps> = ({ 
  data, 
  onNodeChange,
  onLazyLoad 
}) => {
  const [nodes, setNodes] = useState<TreeNodeData[]>(data);
  const [draggedNode, setDraggedNode] = useState<{
    id: string;
    parentId: string | null;
  } | null>(null);

  const updateNodes = useCallback((updatedNodes: TreeNodeData[]) => {
    setNodes(updatedNodes);
    onNodeChange?.(updatedNodes);
  }, [onNodeChange]);

  const findNodeAndParent = (
    nodes: TreeNodeData[],
    nodeId: string,
    parentId: string | null = null
  ): { node: TreeNodeData; parent: TreeNodeData[] | null; index: number } | null => {
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].id === nodeId) {
        return { node: nodes[i], parent: parentId ? null : nodes, index: i };
      }
      if (nodes[i].children) {
        const result = findNodeAndParent(nodes[i].children!, nodeId, nodes[i].id);
        if (result) {
          return { ...result, parent: nodes[i].children! };
        }
      }
    }
    return null;
  };

  const updateNodeInTree = (
    nodes: TreeNodeData[],
    nodeId: string,
    updates: Partial<TreeNodeData>
  ): TreeNodeData[] => {
    return nodes.map(node => {
      if (node.id === nodeId) {
        return { ...node, ...updates };
      }
      if (node.children) {
        return {
          ...node,
          children: updateNodeInTree(node.children, nodeId, updates)
        };
      }
      return node;
    });
  };

  const handleToggle = async (nodeId: string) => {
    const nodeInfo = findNodeAndParent(nodes, nodeId);
    if (!nodeInfo) return;

    const node = nodeInfo.node;
    const newExpandedState = !node.isExpanded;

    if (newExpandedState && !node.hasLazyLoaded && onLazyLoad && (!node.children || node.children.length === 0)) {
      // Mark as loading
      let updatedNodes = updateNodeInTree(nodes, nodeId, { isLoading: true });
      setNodes(updatedNodes);

      try {
        const lazyChildren = await onLazyLoad(nodeId);
        updatedNodes = updateNodeInTree(nodes, nodeId, {
          isExpanded: true,
          isLoading: false,
          hasLazyLoaded: true,
          children: lazyChildren
        });
      } catch (error) {
        updatedNodes = updateNodeInTree(nodes, nodeId, {
          isLoading: false,
          isExpanded: false
        });
      }
      updateNodes(updatedNodes);
    } else {
      const updatedNodes = updateNodeInTree(nodes, nodeId, { isExpanded: newExpandedState });
      updateNodes(updatedNodes);
    }
  };

  const handleAddChild = (parentId: string) => {
    // Find the parent node to determine next alphabet
    const parentInfo = findNodeAndParent(nodes, parentId);
    if (!parentInfo) return;

    const parentNode = parentInfo.node;
    const nextChildName = getNextChildAlphabet(parentNode);

    const newNode: TreeNodeData = {
      id: `node-${Date.now()}-${Math.random()}`,
      name: nextChildName,
      children: []
    };

    const addNodeToTree = (nodes: TreeNodeData[]): TreeNodeData[] => {
      return nodes.map(node => {
        if (node.id === parentId) {
          return {
            ...node,
            children: [...(node.children || []), newNode],
            isExpanded: true
          };
        }
        if (node.children) {
          return { ...node, children: addNodeToTree(node.children) };
        }
        return node;
      });
    };

    const updatedNodes = addNodeToTree(nodes);
    updateNodes(updatedNodes);
  };

  const handleAddRootNode = () => {
    const nextRootName = getNextRootAlphabet(nodes);
    
    const newNode: TreeNodeData = {
      id: `root-${Date.now()}`,
      name: nextRootName,
      children: [],
      isExpanded: true
    };

    const updatedNodes = [...nodes, newNode];
    updateNodes(updatedNodes);
  };

  const handleDelete = (nodeId: string) => {
    const deleteNodeFromTree = (nodes: TreeNodeData[]): TreeNodeData[] => {
      return nodes.filter(node => {
        if (node.id === nodeId) {
          return false;
        }
        if (node.children) {
          node.children = deleteNodeFromTree(node.children);
        }
        return true;
      });
    };

    const updatedNodes = deleteNodeFromTree(nodes);
    updateNodes(updatedNodes);
  };

  const handleEdit = (nodeId: string, newName: string) => {
    const updatedNodes = updateNodeInTree(nodes, nodeId, { name: newName });
    updateNodes(updatedNodes);
  };

  const handleDragStart = (e: React.DragEvent, nodeId: string, parentId: string | null) => {
    setDraggedNode({ id: nodeId, parentId });
    e.dataTransfer.setData('text/plain', nodeId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetNodeId: string, targetParentId: string | null) => {
    e.preventDefault();
    
    if (!draggedNode || draggedNode.id === targetNodeId) {
      setDraggedNode(null);
      return;
    }

    // Remove from original location
    const removeNode = (nodes: TreeNodeData[], nodeId: string): [TreeNodeData[], TreeNodeData | null] => {
      let removedNode: TreeNodeData | null = null;
      
      const filtered = nodes.filter(node => {
        if (node.id === nodeId) {
          removedNode = node;
          return false;
        }
        if (node.children) {
          node.children = removeNode(node.children, nodeId)[0];
        }
        return true;
      });

      return [filtered, removedNode];
    };

    // Add to new location
    const addNode = (nodes: TreeNodeData[], targetId: string, nodeToAdd: TreeNodeData): TreeNodeData[] => {
      return nodes.map(node => {
        if (node.id === targetId) {
          return {
            ...node,
            children: [...(node.children || []), nodeToAdd]
          };
        }
        if (node.children) {
          return {
            ...node,
            children: addNode(node.children, targetId, nodeToAdd)
          };
        }
        return node;
      });
    };

    const [nodesWithoutDragged, draggedNodeData] = removeNode(nodes, draggedNode.id);
    
    if (draggedNodeData) {
      const updatedNodes = addNode(nodesWithoutDragged, targetNodeId, draggedNodeData);
      updateNodes(updatedNodes);
    }

    setDraggedNode(null);
  };

  return (
    <div className="tree-view">
      <div className="tree-header">
        <button className="add-root-button" onClick={handleAddRootNode}>
          + Add Root Node
        </button>
      </div>
      {nodes.map(node => (
        <TreeNode
          key={node.id}
          node={node}
          level={0}
          onToggle={handleToggle}
          onAddChild={handleAddChild}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          parentId={null}
        />
      ))}
    </div>
  );
};

export default TreeView;