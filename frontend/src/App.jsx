// frontend/src/App.jsx
import React from 'react';
import GitHubFileSelector from './components/GitHubFileSelector';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-4">
      <h1 className="text-2xl font-bold mb-6 text-center">
         Test Case Generator - GitHub File Selector
      </h1>
      <GitHubFileSelector />
    </div>
  );
}

export default App;
