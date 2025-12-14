import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import './Management.css';

function Reports() {
  const [statistics, setStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const data = await api.getStatistics(startDate || undefined, endDate || undefined);
      setStatistics(data);
    } catch (error) {
      console.error('Ошибка загрузки статистики:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await api.exportReport(startDate || undefined, endDate || undefined);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      alert('Ошибка при экспорте отчёта');
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="management-header">
        <h2>Отчёты и статистика</h2>
        <button className="btn btn-primary" onClick={handleExport}>
          Экспорт CSV
        </button>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <h3>Фильтры</h3>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Начальная дата</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Конечная дата</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={loadStatistics}>
            Применить
          </button>
        </div>
      </div>

      {statistics && (
        <>
          <div className="card">
            <h3>Общая статистика</h3>
            <table className="table">
              <tbody>
                <tr>
                  <td><strong>Всего рейсов</strong></td>
                  <td>{statistics.summary.totalTrips}</td>
                </tr>
                <tr>
                  <td><strong>Выполнено</strong></td>
                  <td>{statistics.summary.completedTrips}</td>
                </tr>
                <tr>
                  <td><strong>Отменено</strong></td>
                  <td>{statistics.summary.cancelledTrips}</td>
                </tr>
                <tr>
                  <td><strong>Процент выполнения</strong></td>
                  <td>{statistics.summary.completionRate.toFixed(2)}%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3>Статистика по маршрутам</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Маршрут</th>
                  <th>Количество рейсов</th>
                  <th>Всего пассажиров</th>
                </tr>
              </thead>
              <tbody>
                {statistics.routeStatistics.map((stat: any, index: number) => (
                  <tr key={index}>
                    <td>
                      {stat.route?.name || 'N/A'}
                      <br />
                      <small>{stat.route?.startStop} - {stat.route?.endStop}</small>
                    </td>
                    <td>{stat.tripsCount}</td>
                    <td>{stat.totalPassengers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3>Статистика по транспорту</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Транспорт</th>
                  <th>Количество рейсов</th>
                </tr>
              </thead>
              <tbody>
                {statistics.transportStatistics.map((stat: any, index: number) => (
                  <tr key={index}>
                    <td>
                      {stat.transport?.type} {stat.transport?.number}
                    </td>
                    <td>{stat.tripsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;


