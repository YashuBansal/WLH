import { useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { DashboardPage } from './components/DashboardPage';
import { Toaster } from 'sonner';
import { ThemeProvider } from './contexts/ThemeContext';
import { AlarmProvider } from './contexts/AlarmContext';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'login' | 'dashboard'>('login');
  const [userEmail, setUserEmail] = useState('');

  const handleLoginSuccess = (email: string) => {
    setUserEmail(email);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUserEmail('');
    setCurrentPage('login');
  };

  return (
    <ThemeProvider>
      <AlarmProvider>
        <div className="min-h-screen">
          <Toaster 
            position="top-right" 
            richColors 
            dir="ltr"
            expand={true}
            toastOptions={{
              style: {
                borderRadius: '12px',
                padding: '16px',
              },
              className: 'toast-slide-left',
            }}
          />
          {currentPage === 'login' ? (
            <LoginPage onLoginSuccess={handleLoginSuccess} />
          ) : (
            <DashboardPage userEmail={userEmail} onLogout={handleLogout} />
          )}
        </div>
      </AlarmProvider>
    </ThemeProvider>
  );
}