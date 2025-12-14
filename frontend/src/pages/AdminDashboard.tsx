import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import ThemeToggle from '../components/ThemeToggle';
import TransportManagement from '../components/admin/TransportManagement';
import RouteManagement from '../components/admin/RouteManagement';
import ScheduleManagement from '../components/admin/ScheduleManagement';
import Reports from '../components/admin/Reports';
import './Dashboard.css';

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'transport' | 'routes' | 'schedule' | 'reports'>('transport');

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Панель администратора</h1>
        <div className="header-actions">
          <span>Добро пожаловать, {user?.firstName || user?.email}</span>
          <ThemeToggle />
          <button onClick={() => navigate('/profile')} className="btn btn-secondary">Профиль</button>
          <button onClick={logout} className="btn btn-secondary">Выйти</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button
          className={activeTab === 'transport' ? 'active' : ''}
          onClick={() => setActiveTab('transport')}
        >
          Транспорт
        </button>
        <button
          className={activeTab === 'routes' ? 'active' : ''}
          onClick={() => setActiveTab('routes')}
        >
          Маршруты
        </button>
        <button
          className={activeTab === 'schedule' ? 'active' : ''}
          onClick={() => setActiveTab('schedule')}
        >
          Расписание
        </button>
        <button
          className={activeTab === 'reports' ? 'active' : ''}
          onClick={() => setActiveTab('reports')}
        >
          Отчёты
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'transport' && <TransportManagement />}
        {activeTab === 'routes' && <RouteManagement />}
        {activeTab === 'schedule' && <ScheduleManagement />}
        {activeTab === 'reports' && <Reports />}
      </main>
    </div>
  );
}

export default AdminDashboard;

