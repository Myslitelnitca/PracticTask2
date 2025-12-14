import React, { useState, useEffect } from 'react';
import { api, Schedule, Route, Transport } from '../../services/api';
import './Management.css';

const DAYS_OF_WEEK = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const DAY_LABELS: Record<string, string> = {
  MONDAY: 'Понедельник',
  TUESDAY: 'Вторник',
  WEDNESDAY: 'Среда',
  THURSDAY: 'Четверг',
  FRIDAY: 'Пятница',
  SATURDAY: 'Суббота',
  SUNDAY: 'Воскресенье',
};

function ScheduleManagement() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [transport, setTransport] = useState<Transport[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [formData, setFormData] = useState({
    routeId: '',
    departureTime: '',
    interval: '',
    daysOfWeek: [] as string[],
    isRegular: true,
    specificDate: '',
    transportId: '',
    driverId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [schedulesData, routesData, transportData] = await Promise.all([
        api.getSchedules(),
        api.getRoutes(),
        api.getTransport(),
      ]);
      setSchedules(schedulesData);
      setRoutes(routesData);
      setTransport(transportData);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        routeId: parseInt(formData.routeId),
        departureTime: formData.departureTime,
        interval: formData.interval ? parseInt(formData.interval) : undefined,
        daysOfWeek: formData.daysOfWeek,
        isRegular: formData.isRegular,
        specificDate: formData.specificDate || undefined,
        transportId: formData.transportId || undefined,
        driverId: formData.driverId || undefined,
      };

      if (editingSchedule) {
        await api.updateSchedule(editingSchedule.id, data);
      } else {
        await api.createSchedule(data);
      }
      setShowModal(false);
      setEditingSchedule(null);
      resetForm();
      loadData();
    } catch (error: any) {
      alert(error.message || 'Ошибка при сохранении');
    }
  };

  const resetForm = () => {
    setFormData({
      routeId: '',
      departureTime: '',
      interval: '',
      daysOfWeek: [],
      isRegular: true,
      specificDate: '',
      transportId: '',
      driverId: '',
    });
  };

  const handleEdit = (item: Schedule) => {
    setEditingSchedule(item);
    const days = item.daysOfWeek ? JSON.parse(item.daysOfWeek) : [];
    setFormData({
      routeId: item.routeId.toString(),
      departureTime: item.departureTime,
      interval: item.interval?.toString() || '',
      daysOfWeek: days,
      isRegular: item.isRegular,
      specificDate: item.specificDate ? item.specificDate.split('T')[0] : '',
      transportId: item.transport?.id?.toString() || '',
      driverId: item.driver?.id?.toString() || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить это расписание?')) return;
    try {
      await api.deleteSchedule(id);
      loadData();
    } catch (error: any) {
      alert(error.message || 'Ошибка при удалении');
    }
  };

  const toggleDay = (day: string) => {
    setFormData({
      ...formData,
      daysOfWeek: formData.daysOfWeek.includes(day)
        ? formData.daysOfWeek.filter((d) => d !== day)
        : [...formData.daysOfWeek, day],
    });
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="management-header">
        <h2>Управление расписанием</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Добавить расписание
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Маршрут</th>
              <th>Время отправления</th>
              <th>Интервал</th>
              <th>Дни недели</th>
              <th>Тип</th>
              <th>Транспорт</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {schedules.map((item) => {
              const days = item.daysOfWeek ? JSON.parse(item.daysOfWeek) : [];
              return (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.route?.name || '-'}</td>
                  <td>{item.departureTime}</td>
                  <td>{item.interval ? `${item.interval} мин` : '-'}</td>
                  <td>{days.map((d: string) => DAY_LABELS[d] || d).join(', ') || '-'}</td>
                  <td>{item.isRegular ? 'Регулярный' : 'Разовый'}</td>
                  <td>{item.transport ? `${item.transport.type} ${item.transport.number}` : '-'}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => handleEdit(item)}>
                      Редактировать
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(item.id)}>
                      Удалить
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{editingSchedule ? 'Редактировать расписание' : 'Добавить расписание'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Маршрут *</label>
                <select
                  value={formData.routeId}
                  onChange={(e) => setFormData({ ...formData, routeId: e.target.value })}
                  required
                >
                  <option value="">Выберите маршрут</option>
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.startStop} - {r.endStop})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Время отправления (HH:mm) *</label>
                <input
                  type="time"
                  value={formData.departureTime}
                  onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.isRegular}
                    onChange={(e) => setFormData({ ...formData, isRegular: e.target.checked })}
                  />
                  Регулярный рейс
                </label>
              </div>
              {formData.isRegular ? (
                <>
                  <div className="form-group">
                    <label>Интервал (минуты)</label>
                    <input
                      type="number"
                      value={formData.interval}
                      onChange={(e) => setFormData({ ...formData, interval: e.target.value })}
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Дни недели</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      {DAYS_OF_WEEK.map((day) => (
                        <label key={day} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <input
                            type="checkbox"
                            checked={formData.daysOfWeek.includes(day)}
                            onChange={() => toggleDay(day)}
                          />
                          {DAY_LABELS[day]}
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="form-group">
                  <label>Дата рейса</label>
                  <input
                    type="date"
                    value={formData.specificDate}
                    onChange={(e) => setFormData({ ...formData, specificDate: e.target.value })}
                  />
                </div>
              )}
              <div className="form-group">
                <label>Транспорт</label>
                <select
                  value={formData.transportId}
                  onChange={(e) => setFormData({ ...formData, transportId: e.target.value })}
                >
                  <option value="">Не назначен</option>
                  {transport.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.type} {t.number}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Сохранить
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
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

export default ScheduleManagement;


