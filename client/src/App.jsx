import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateBill from './pages/CreateBill';
import ViewBill from './pages/ViewBill';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth.me().then((data) => setUser(data.user)).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  const onLogin = (u) => setUser(u);
  const onLogout = () => auth.logout().then(() => setUser(null));

  if (loading) return <div className="app" style={{ justifyContent: 'center', alignItems: 'center', display: 'flex' }}>Loading...</div>;

  return (
    <div className="app">
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login onLogin={onLogin} />} />
        <Route path="/" element={user ? <Dashboard user={user} onLogout={onLogout} /> : <Navigate to="/login" replace />} />
        <Route path="/bill/new" element={user ? <CreateBill /> : <Navigate to="/login" replace />} />
        <Route path="/bill/:id/edit" element={user ? <CreateBill /> : <Navigate to="/login" replace />} />
        <Route path="/bill/:id" element={user ? <ViewBill /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </div>
  );
}

export default App;
