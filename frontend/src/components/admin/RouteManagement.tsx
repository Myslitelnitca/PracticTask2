import React, { useState, useEffect } from 'react';
import { api, Route, Transport } from '../../services/api';
import RouteMap from '../RouteMap';
import './Management.css';

interface Driver {
  id: number;
  licenseNumber: string;
  user: {
    id: number;
    email: string;
    firstName?: string;
    lastName?: string;
  };
}

function RouteManagement() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [transport, setTransport] = useState<Transport[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [assigningRoute, setAssigningRoute] = useState<Route | null>(null);
  const [viewingRoute, setViewingRoute] = useState<Route | null>(null);
  const [assignData, setAssignData] = useState({
    transportId: '',
    driverId: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    startStop: '',
    endStop: '',
    intermediateStops: '',
    distance: '',
    duration: '',
    transportId: '',
    driverId: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [routesData, transportData, driversData] = await Promise.all([
        api.getRoutes(),
        api.getTransport(),
        api.getDrivers(),
      ]);
      setRoutes(routesData);
      setTransport(transportData);
      setDrivers(driversData);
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
        ...formData,
        intermediateStops: formData.intermediateStops
          ? formData.intermediateStops.split(',').map((s) => s.trim())
          : undefined,
        distance: parseFloat(formData.distance),
        duration: parseInt(formData.duration),
        transportId: formData.transportId || undefined,
        driverId: formData.driverId || undefined,
      };

      if (editingRoute) {
        await api.updateRoute(editingRoute.id, data);
      } else {
        await api.createRoute(data);
      }
      setShowModal(false);
      setEditingRoute(null);
      resetForm();
      loadData();
    } catch (error: any) {
      alert(error.message || 'Ошибка при сохранении');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      startStop: '',
      endStop: '',
      intermediateStops: '',
      distance: '',
      duration: '',
      transportId: '',
      driverId: '',
    });
  };

  const handleEdit = (item: Route) => {
    setEditingRoute(item);
    setFormData({
      name: item.name,
      startStop: item.startStop,
      endStop: item.endStop,
      intermediateStops: item.intermediateStops
        ? JSON.parse(item.intermediateStops).join(', ')
        : '',
      distance: item.distance.toString(),
      duration: item.duration.toString(),
      transportId: item.transport?.id?.toString() || '',
      driverId: item.driver?.id?.toString() || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот маршрут?')) return;
    try {
      await api.deleteRoute(id);
      loadData();
    } catch (error: any) {
      alert(error.message || 'Ошибка при удалении');
    }
  };

  const handleCreateReverse = async (item: Route) => {
    if (!confirm(`Создать обратный маршрут для "${item.name}"?`)) return;
    try {
      await api.createReverseRoute(item.id);
      alert('Обратный маршрут успешно создан');
      loadData();
    } catch (error: any) {
      alert(error.message || 'Ошибка при создании обратного маршрута');
    }
  };

  const handleAssign = (item: Route) => {
    setAssigningRoute(item);
    setAssignData({
      transportId: item.transport?.id?.toString() || '',
      driverId: item.driver?.id?.toString() || '',
    });
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningRoute) return;

    try {
      await api.assignTransportAndDriver(
        assigningRoute.id,
        assignData.transportId ? parseInt(assignData.transportId) : undefined,
        assignData.driverId ? parseInt(assignData.driverId) : undefined
      );
      setShowAssignModal(false);
      setAssigningRoute(null);
      loadData();
    } catch (error: any) {
      alert(error.message || 'Ошибка при назначении');
    }
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="management-header">
        <h2>Управление маршрутами</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Добавить маршрут
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Название</th>
              <th>Начало</th>
              <th>Конец</th>
              <th>Расстояние (км)</th>
              <th>Время (мин)</th>
              <th>Транспорт</th>
              <th>Водитель</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {routes.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.startStop}</td>
                <td>{item.endStop}</td>
                <td>{item.distance}</td>
                <td>{item.duration}</td>
                <td>{item.transport ? `${item.transport.type} ${item.transport.number}` : '-'}</td>
                <td>
                  {item.driver?.user 
                    ? `${item.driver.user.firstName || ''} ${item.driver.user.lastName || ''}`.trim() || item.driver.user.email
                    : '-'}
                </td>
                <td>
                  <button className="btn btn-primary" onClick={() => { setViewingRoute(item); setShowMapModal(true); }} style={{ marginRight: '5px' }}>
                    Карта
                  </button>
                  <button className="btn btn-primary" onClick={() => handleCreateReverse(item)} style={{ marginRight: '5px' }} title="Создать обратный маршрут">
                    Копировать обратный
                  </button>
                  <button className="btn btn-primary" onClick={() => handleAssign(item)} style={{ marginRight: '5px' }}>
                    Назначить
                  </button>
                  <button className="btn btn-secondary" onClick={() => handleEdit(item)} style={{ marginRight: '5px' }}>
                    Редактировать
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDelete(item.id)}>
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{editingRoute ? 'Редактировать маршрут' : 'Добавить маршрут'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Название *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Начальная остановка *</label>
                <input
                  type="text"
                  value={formData.startStop}
                  onChange={(e) => setFormData({ ...formData, startStop: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Конечная остановка *</label>
                <input
                  type="text"
                  value={formData.endStop}
                  onChange={(e) => setFormData({ ...formData, endStop: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Промежуточные остановки (через запятую)</label>
                <input
                  type="text"
                  value={formData.intermediateStops}
                  onChange={(e) => setFormData({ ...formData, intermediateStops: e.target.value })}
                  placeholder="Остановка 1, Остановка 2"
                />
              </div>
              <div className="form-group">
                <label>Расстояние (км) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.distance}
                  onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Время в пути (минуты) *</label>
                <input
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  required
                />
              </div>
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
              <div className="form-group">
                <label>Водитель</label>
                <select
                  value={formData.driverId}
                  onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                >
                  <option value="">Не назначен</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.user.firstName || ''} {d.user.lastName || ''} ({d.user.email}) - {d.licenseNumber}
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

      {showAssignModal && assigningRoute && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Назначить транспорт и водителя на маршрут</h3>
            <p><strong>Маршрут:</strong> {assigningRoute.name}</p>
            <form onSubmit={handleAssignSubmit}>
              <div className="form-group">
                <label>Транспорт</label>
                <select
                  value={assignData.transportId}
                  onChange={(e) => setAssignData({ ...assignData, transportId: e.target.value })}
                >
                  <option value="">Не назначен</option>
                  {transport.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.type} {t.number}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Водитель</label>
                <select
                  value={assignData.driverId}
                  onChange={(e) => setAssignData({ ...assignData, driverId: e.target.value })}
                >
                  <option value="">Не назначен</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.user.firstName || ''} {d.user.lastName || ''} ({d.user.email}) - {d.licenseNumber}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Назначить
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAssignModal(false)}>
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMapModal && viewingRoute && (
        <div className="modal-overlay" onClick={() => setShowMapModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '90vw', width: '900px' }}>
            <h3>Карта маршрута: {viewingRoute.name}</h3>
            <div style={{ marginBottom: '15px' }}>
              <p><strong>Маршрут:</strong> {viewingRoute.startStop} → {viewingRoute.endStop}</p>
              <p><strong>Расстояние:</strong> {viewingRoute.distance} км | <strong>Время:</strong> {viewingRoute.duration} мин</p>
            </div>
            <div style={{ marginBottom: '15px' }}>
              <RouteMap route={viewingRoute} height="500px" />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowMapModal(false)}>
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RouteManagement;

