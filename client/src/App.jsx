
import './App.css';
import { useLocation } from 'react-router-dom';
import AppRoutes from './app/AppRoutes';
import Navbar from './components/Navbar';

function App() {
  const { pathname } = useLocation();

  return (
    <div className="app">
      {(pathname === '/' || pathname === '/about') && <Navbar />}
      <AppRoutes />
    </div>
  );
}

export default App;
