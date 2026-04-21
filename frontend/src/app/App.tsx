import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { LoginPage } from './components/LoginPage';
import { DashboardPage } from './components/DashboardPage';
import { Toaster } from 'sonner';
import { ThemeProvider } from './contexts/ThemeContext';
import { AlarmProvider } from './contexts/AlarmContext';

export default function App() {
  const [userEmail, setUserEmail] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLoginSuccess = (email: string) => {
    setUserEmail(email);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setUserEmail('');
    setIsAuthenticated(false);
  };

  return (
    <ThemeProvider>
      <AlarmProvider>
        <BrowserRouter>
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
            <Routes>
              <Route 
                path="/login" 
                element={
                  !isAuthenticated ? (
                    <LoginPage onLoginSuccess={handleLoginSuccess} />
                  ) : (
                    <Navigate to="/dashboard" replace />
                  )
                } 
              />
              <Route 
                path="/*" 
                element={
                  isAuthenticated ? (
                    <DashboardPage userEmail={userEmail} onLogout={handleLogout} />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                } 
              />
              <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AlarmProvider>
    </ThemeProvider>
  );
}