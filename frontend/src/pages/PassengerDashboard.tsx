import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/authContext';
import ThemeToggle from '../components/ThemeToggle';
import RouteMap from '../components/RouteMap';
import { api, Schedule, Route } from '../services/api';
import './Dashboard.css';

function PassengerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [upcomingTrips, setUpcomingTrips] = useState<Schedule[]>([]);
  const [searchResults, setSearchResults] = useState<Route[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'schedule' | 'search' | 'upcoming'>('schedule');
  const [searchData, setSearchData] = useState({
    startStop: '',
    endStop: '',
  });

  useEffect(() => {
    loadSchedule();
    loadUpcomingTrips();
  }, []);

  const loadSchedule = async () => {
    try {
      setLoading(true);
      const data = await api.getSchedule();
      setSchedule(data);
    } catch (error) {
      console.error('Ошибка загрузки расписания:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUpcomingTrips = async () => {
    try {
      const data = await api.getUpcomingTrips();
      setUpcomingTrips(data);
    } catch (error) {
      console.error('Ошибка загрузки ближайших рейсов:', error);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchData.startStop || !searchData.endStop) {
      alert('Введите начальную и конечную остановки');
      return;
    }

    try {
      setLoading(true);
      const results = await api.searchRoutes(searchData.startStop, searchData.endStop);
      setSearchResults(results);
    } catch (error: any) {
      alert(error.message || 'Ошибка при поиске');
    } finally {
      setLoading(false);
    }
  };

  if (loading && activeTab === 'schedule') return <div>Загрузка...</div>;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Панель пассажира</h1>
        <div className="header-actions">
          <span>Добро пожаловать, {user?.firstName || user?.email}</span>
          <ThemeToggle />
          <button onClick={() => navigate('/profile')} className="btn btn-secondary">Профиль</button>
          <button onClick={logout} className="btn btn-secondary">Выйти</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button
          className={activeTab === 'schedule' ? 'active' : ''}
          onClick={() => setActiveTab('schedule')}
        >
          Расписание
        </button>
        <button
          className={activeTab === 'search' ? 'active' : ''}
          onClick={() => setActiveTab('search')}
        >
          Поиск маршрута
        </button>
        <button
          className={activeTab === 'upcoming' ? 'active' : ''}
          onClick={() => setActiveTab('upcoming')}
        >
          Ближайшие рейсы
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'schedule' && (
          <div className="card">
            <h2>Расписание рейсов</h2>
            {schedule.length === 0 ? (
              <p>Расписание пусто</p>
            ) : (
              <div>
                <table className="table" style={{ marginBottom: '20px' }}>
                  <thead>
                    <tr>
                      <th>Маршрут</th>
                      <th>Начало</th>
                      <th>Конец</th>
                      <th>Время отправления</th>
                      <th>Транспорт</th>
                    </tr>
                  </thead>
                  <tbody>
                    {schedule.map((item) => (
                      <tr key={item.id}>
                        <td>{item.route?.name || '-'}</td>
                        <td>{item.route?.startStop || '-'}</td>
                        <td>{item.route?.endStop || '-'}</td>
                        <td>{item.departureTime}</td>
                        <td>{item.transport ? `${item.transport.type} ${item.transport.number}` : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {schedule.map((item) => {
                  if (!item.route) return null;
                  return (
                    <div key={item.id} className="card" style={{ marginTop: '20px' }}>
                      <h3>{item.route.name}</h3>
                      <p><strong>Маршрут:</strong> {item.route.startStop} → {item.route.endStop}</p>
                      <p><strong>Время отправления:</strong> {item.departureTime}</p>
                      <p><strong>Транспорт:</strong> {item.transport ? `${item.transport.type} ${item.transport.number}` : '-'}</p>
                      <div style={{ marginTop: '15px' }}>
                        <h4>Карта маршрута:</h4>
                        <RouteMap route={item.route} height="350px" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'search' && (
          <div className="card">
            <h2>Поиск маршрута</h2>
            <form onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Начальная остановка</label>
                  <input
                    type="text"
                    value={searchData.startStop}
                    onChange={(e) => setSearchData({ ...searchData, startStop: e.target.value })}
                    placeholder="Введите начальную остановку"
                    required
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Конечная остановка</label>
                  <input
                    type="text"
                    value={searchData.endStop}
                    onChange={(e) => setSearchData({ ...searchData, endStop: e.target.value })}
                    placeholder="Введите конечную остановку"
                    required
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Поиск...' : 'Найти'}
                  </button>
                </div>
              </div>
            </form>

            {searchResults.length > 0 ? (
              <div>
                <h3>Результаты поиска:</h3>
                {searchResults.map((route) => (
                  <div key={route.id} className="card" style={{ marginBottom: '15px' }}>
                    <h4>{route.name}</h4>
                    <p><strong>Маршрут:</strong> {route.startStop} → {route.endStop}</p>
                    <p><strong>Расстояние:</strong> {route.distance} км</p>
                    <p><strong>Время в пути:</strong> {route.duration} минут</p>
                    {route.schedules && route.schedules.length > 0 && (
                      <div style={{ marginTop: '10px', marginBottom: '15px' }}>
                        <strong>Расписание:</strong>
                        <ul>
                          {route.schedules.map((schedule: Schedule) => (
                            <li key={schedule.id}>
                              {schedule.departureTime} - {schedule.transport ? `${schedule.transport.type} ${schedule.transport.number}` : ''}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div style={{ marginTop: '15px' }}>
                      <h5>Карта маршрута:</h5>
                      <RouteMap route={route} height="300px" />
                    </div>
                  </div>
                ))}
              </div>
            ) : searchData.startStop && searchData.endStop && !loading ? (
              <p>Маршруты не найдены</p>
            ) : null}
          </div>
        )}

        {activeTab === 'upcoming' && (
          <div className="card">
            <h2>Ближайшие рейсы</h2>
            {upcomingTrips.length === 0 ? (
              <p>Ближайшие рейсы не найдены</p>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Маршрут</th>
                    <th>Начало</th>
                    <th>Конец</th>
                    <th>Время отправления</th>
                    <th>Транспорт</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingTrips.map((item) => (
                    <tr key={item.id}>
                      <td>{item.route?.name || '-'}</td>
                      <td>{item.route?.startStop || '-'}</td>
                      <td>{item.route?.endStop || '-'}</td>
                      <td>{item.departureTime}</td>
                      <td>{item.transport ? `${item.transport.type} ${item.transport.number}` : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default PassengerDashboard;

