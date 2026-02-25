import React from 'react';
import KanbanBoard from './components/KanbanBoard';
import './App.css';

function App() {
  return (
    <div className="App">
      <h1 style={{ textAlign: 'center', color: '#1e293b', margin: '20px 0' }}>
        Kanban Board
      </h1>
      <KanbanBoard />
    </div>
  );
}

export default App;