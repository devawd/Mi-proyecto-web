import { useState } from 'react';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Inventory } from './pages/Inventory';
import { Production } from './pages/Production';
import { Sales } from './pages/Sales';
import { Reports } from './pages/Reports';
import { AI } from './pages/AI';
import { Users } from './pages/Users';
import { Settings } from './pages/Settings';
import { Alerts } from './pages/Alerts';
import { Sidebar } from './components/Layout/Sidebar';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage('dashboard');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'inventory':
        return <Inventory />;
      case 'production':
        return <Production />;
      case 'sales':
        return <Sales />;
      case 'reports':
        return <Reports />;
      case 'ai':
        return <AI />;
      case 'users':
        return <Users />;
      case 'settings':
        return <Settings />;
      case 'alerts':
        return <Alerts />;
      default:
        return <Dashboard />;
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAFBFC]">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} onLogout={handleLogout} />
      <div className="flex-1 overflow-y-auto">
        {renderPage()}
      </div>
    </div>
  );
}
