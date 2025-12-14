import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import ThemeToggle from '../components/ThemeToggle';
import RouteMap from '../components/RouteMap';
import { api, Route, Schedule } from '../services/api';
import './Dashboard.css';

function DriverDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [routes, setRoutes] = useState<Route[]>([]);
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'routes' | 'schedule' | 'trips'>('routes');
  const [showTripModal, setShowTripModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [tripData, setTripData] = useState({
    actualDeparture: '',
    actualArrival: '',
    passengersCount: '',
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [routesData, scheduleData] = await Promise.all([
        api.getMyRoutes(),
        api.getMySchedule(),
      ]);
      setRoutes(routesData);
      setSchedule(scheduleData);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkTrip = (scheduleItem: Schedule) => {
    setSelectedSchedule(scheduleItem);
    setShowTripModal(true);
  };

  const handleSubmitTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchedule) return;

    try {
      await api.markTripCompleted({
        scheduleId: selectedSchedule.id,
        actualDeparture: tripData.actualDeparture || undefined,
        actualArrival: tripData.actualArrival || undefined,
        passengersCount: tripData.passengersCount ? parseInt(tripData.passengersCount) : undefined,
        notes: tripData.notes || undefined,
      });
      setShowTripModal(false);
      setSelectedSchedule(null);
      setTripData({ actualDeparture: '', actualArrival: '', passengersCount: '', notes: '' });
      alert('Рейс успешно отмечен');
    } catch (error: any) {
      alert(error.message || 'Ошибка при отметке рейса');
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Панель водителя</h1>
        <div className="header-actions">
          <span>Добро пожаловать, {user?.firstName || user?.email}</span>
          <ThemeToggle />
          <button onClick={() => navigate('/profile')} className="btn btn-secondary">Профиль</button>
          <button onClick={logout} className="btn btn-secondary">Выйти</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button
          className={activeTab === 'routes' ? 'active' : ''}
          onClick={() => setActiveTab('routes')}
        >
          Мои маршруты
        </button>
        <button
          className={activeTab === 'schedule' ? 'active' : ''}
          onClick={() => setActiveTab('schedule')}
        >
          Расписание
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'routes' && (
          <div className="card">
            <h2>Назначенные маршруты</h2>
            {routes.length === 0 ? (
              <p>Маршруты не назначены</p>
            ) : (
              <div>
                <table className="table" style={{ marginBottom: '20px' }}>
                  <thead>
                    <tr>
                      <th>Название</th>
                      <th>Начало</th>
                      <th>Конец</th>
                      <th>Расстояние</th>
                      <th>Время</th>
                      <th>Транспорт</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routes.map((route) => (
                      <tr key={route.id}>
                        <td>{route.name}</td>
                        <td>{route.startStop}</td>
                        <td>{route.endStop}</td>
                        <td>{route.distance} км</td>
                        <td>{route.duration} мин</td>
                        <td>{route.transport ? `${route.transport.type} ${route.transport.number}` : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {routes.map((route) => (
                  <div key={route.id} className="card" style={{ marginTop: '20px' }}>
                    <h3>{route.name}</h3>
                    <p><strong>Маршрут:</strong> {route.startStop} → {route.endStop}</p>
                    <p><strong>Расстояние:</strong> {route.distance} км | <strong>Время:</strong> {route.duration} мин</p>
                    <div style={{ marginTop: '15px' }}>
                      <RouteMap route={route} height="350px" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="card">
            <h2>Моё расписание</h2>
            {schedule.length === 0 ? (
              <p>Расписание пусто</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Маршрут</th>
                    <th>Время отправления</th>
                    <th>Транспорт</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((item) => (
                    <tr key={item.id}>
                      <td>{item.route?.name || '-'}</td>
                      <td>{item.departureTime}</td>
                      <td>{item.transport ? `${item.transport.type} ${item.transport.number}` : '-'}</td>
                      <td>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleMarkTrip(item)}
                        >
                          Отметить выполнение
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>

      {showTripModal && selectedSchedule && (
        <div className="modal-overlay" onClick={() => setShowTripModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Отметить выполнение рейса</h3>
            <p><strong>Маршрут:</strong> {selectedSchedule.route?.name}</p>
            <p><strong>Планируемое время:</strong> {selectedSchedule.departureTime}</p>
            <form onSubmit={handleSubmitTrip}>
              <div className="form-group">
                <label>Фактическое время отправления</label>
                <input
                  type="datetime-local"
                  value={tripData.actualDeparture}
                  onChange={(e) => setTripData({ ...tripData, actualDeparture: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Фактическое время прибытия</label>
                <input
                  type="datetime-local"
                  value={tripData.actualArrival}
                  onChange={(e) => setTripData({ ...tripData, actualArrival: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Количество пассажиров</label>
                <input
                  type="number"
                  value={tripData.passengersCount}
                  onChange={(e) => setTripData({ ...tripData, passengersCount: e.target.value })}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Примечания</label>
                <textarea
                  value={tripData.notes}
                  onChange={(e) => setTripData({ ...tripData, notes: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Сохранить
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowTripModal(false)}
                >
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DriverDashboard;

