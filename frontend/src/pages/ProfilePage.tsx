import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import ThemeToggle from '../components/ThemeToggle';
import ProfileEdit from '../components/ProfileEdit';
import './Dashboard.css';

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleBack = () => {
    // Вернуться на соответствующий дашборд в зависимости от роли
    if (user?.role === 'ADMIN') {
      navigate('/admin');
    } else if (user?.role === 'DRIVER') {
      navigate('/driver');
    } else {
      navigate('/passenger');
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Мой профиль</h1>
        <div className="header-actions">
          <ThemeToggle />
          <button onClick={handleBack} className="btn btn-secondary">
            Назад
          </button>
          <button onClick={logout} className="btn btn-secondary">Выйти</button>
        </div>
      </header>

      <main className="dashboard-content">
        <ProfileEdit />
      </main>
    </div>
  );
}

export default ProfilePage;

