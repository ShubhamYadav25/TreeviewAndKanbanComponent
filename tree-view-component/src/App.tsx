import React, { useState } from 'react';
import TreeView from './components/TreeView';
import { TreeNodeData } from './types';
import './App.css';

const generateInitialData = (): TreeNodeData[] => {
  return [
    {
      id: 'root-1',
      name: 'A',
      isExpanded: true,
      children: [
        { 
          id: 'child-1-1', 
          name: 'B', 
          children: [
            { id: 'child-1-1-1', name: 'C', children: [] }
          ] 
        }
      ]
    }
  ];
};

const App: React.FC = () => {
  const [treeData, setTreeData] = useState<TreeNodeData[]>(generateInitialData);

  // Simulate API call for lazy loading
  const handleLazyLoad = async (nodeId: string): Promise<TreeNodeData[]> => {
    console.log(`Lazy loading children for node ${nodeId}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Return mock children based on node ID
    return [
      {
        id: `${nodeId}-lazy-1`,
        name: `Lazy Child`,
        children: []
      }
    ];
  };

  return (
    <div className="app">
      <main className="app-main">
        <div className="tree-container">
          <TreeView 
            data={treeData}
            onNodeChange={setTreeData}
            onLazyLoad={handleLazyLoad}
          />
        </div>
      </main>
    </div>
  );
};

export default App;