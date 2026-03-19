import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import AddEmployee from './pages/AddEmployee';
import EditEmployee from './pages/EditEmployee';
import LeaveRequests from './pages/LeaveRequests';
import NewLeaveRequest from './pages/NewLeaveRequest';
import MyLeaves from './pages/MyLeaves';
import LeaveTypes from './pages/LeaveTypes';
import { Toaster } from './components/ui/sonner';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const ProtectedRoute = ({ children, adminOnly = false }) => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (!token || !savedUser) {
      return <Navigate to="/login" replace />;
    }
    if (adminOnly) {
      const u = JSON.parse(savedUser);
      if (u.role !== 'admin') {
        return <Navigate to="/dashboard" replace />;
      }
    }
    return children;
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          {/* Admin: employee management */}
          <Route
            path="/employees"
            element={
              <ProtectedRoute adminOnly>
                <Employees user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees/add"
            element={
              <ProtectedRoute adminOnly>
                <AddEmployee user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employees/edit/:id"
            element={
              <ProtectedRoute adminOnly>
                <EditEmployee user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          {/* Leave types (admin only) */}
          <Route
            path="/leave-types"
            element={
              <ProtectedRoute adminOnly>
                <LeaveTypes user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          {/* Leave requests (admin: all, employee: own) */}
          <Route
            path="/leave-requests"
            element={
              <ProtectedRoute adminOnly>
                <LeaveRequests user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          {/* New leave request */}
          <Route
            path="/new-leave"
            element={
              <ProtectedRoute>
                <NewLeaveRequest user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          {/* Employee: my leaves */}
          <Route
            path="/my-leaves"
            element={
              <ProtectedRoute>
                <MyLeaves user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
