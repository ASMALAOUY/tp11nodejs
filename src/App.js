import React, { useState } from 'react';
import './App.css';
import FetchBasic from './components/FetchDemo/FetchBasic';
import FetchAdvanced from './components/FetchDemo/FetchAdvanced';
import FetchUpload from './components/FetchDemo/FetchUpload';
import AxiosBasic from './components/AxiosDemo/AxiosBasic';
import AxiosAdvanced from './components/AxiosDemo/AxiosAdvanced';

function App() {
  const [activeTab, setActiveTab] = useState('fetch-basic');

  const renderContent = () => {
    switch (activeTab) {
      case 'fetch-basic':    return <FetchBasic />;
      case 'fetch-advanced': return <FetchAdvanced />;
      case 'fetch-upload':   return <FetchUpload />;
      case 'axios-basic':    return <AxiosBasic />;
      case 'axios-advanced': return <AxiosAdvanced />;
      default: return <div>Sélectionnez un onglet</div>;
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Communication HTTP Frontend-Backend</h1>
        <p>Démonstration de l'API Fetch et d'Axios</p>
      </header>

      <nav className="App-nav">
        <div className="nav-section">
          <h3>API Fetch</h3>
          {['fetch-basic', 'fetch-advanced', 'fetch-upload'].map(tab => (
            <button key={tab}
              className={activeTab === tab ? 'active' : ''}
              onClick={() => setActiveTab(tab)}>
              {tab.replace('fetch-', 'Fetch ')}
            </button>
          ))}
        </div>
        <div className="nav-section">
          <h3>Axios</h3>
          {['axios-basic', 'axios-advanced'].map(tab => (
            <button key={tab}
              className={activeTab === tab ? 'active' : ''}
              onClick={() => setActiveTab(tab)}>
              {tab.replace('axios-', 'Axios ')}
            </button>
          ))}
        </div>
      </nav>

      <main className="App-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;