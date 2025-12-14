import React, { useState, useEffect } from 'react';
import { api, Transport } from '../../services/api';
import './Management.css';

function TransportManagement() {
  const [transport, setTransport] = useState<Transport[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTransport, setEditingTransport] = useState<Transport | null>(null);
  const [formData, setFormData] = useState({
    type: '',
    number: '',
    capacity: '',
    status: 'WORKING' as Transport['status'],
  });

  useEffect(() => {
    loadTransport();
  }, []);

  const loadTransport = async () => {
    try {
      setLoading(true);
      const data = await api.getTransport();
      setTransport(data);
    } catch (error) {
      console.error('Ошибка загрузки транспорта:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTransport) {
        await api.updateTransport(editingTransport.id, formData);
      } else {
        await api.createTransport(formData);
      }
      setShowModal(false);
      setEditingTransport(null);
      setFormData({ type: '', number: '', capacity: '', status: 'WORKING' });
      loadTransport();
    } catch (error: any) {
      alert(error.message || 'Ошибка при сохранении');
    }
  };

  const handleEdit = (item: Transport) => {
    setEditingTransport(item);
    setFormData({
      type: item.type,
      number: item.number,
      capacity: item.capacity.toString(),
      status: item.status,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Вы уверены, что хотите удалить этот транспорт?')) return;
    try {
      await api.deleteTransport(id);
      loadTransport();
    } catch (error: any) {
      alert(error.message || 'Ошибка при удалении');
    }
  };

  const getStatusLabel = (status: Transport['status']) => {
    const labels: Record<Transport['status'], string> = {
      WORKING: 'Исправен',
      REPAIR: 'В ремонте',
      UNAVAILABLE: 'Недоступен',
    };
    return labels[status];
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="management-header">
        <h2>Управление транспортом</h2>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          Добавить транспорт
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Тип</th>
              <th>Номер</th>
              <th>Вместимость</th>
              <th>Состояние</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {transport.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.type}</td>
                <td>{item.number}</td>
                <td>{item.capacity}</td>
                <td>{getStatusLabel(item.status)}</td>
                <td>
                  <button className="btn btn-secondary" onClick={() => handleEdit(item)}>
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
            <h3>{editingTransport ? 'Редактировать транспорт' : 'Добавить транспорт'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Тип *</label>
                <input
                  type="text"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  required
                  placeholder="Например: Автобус"
                />
              </div>
              <div className="form-group">
                <label>Номер *</label>
                <input
                  type="text"
                  value={formData.number}
                  onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Вместимость *</label>
                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  required
                  min="1"
                />
              </div>
              <div className="form-group">
                <label>Состояние *</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as Transport['status'] })}
                  required
                >
                  <option value="WORKING">Исправен</option>
                  <option value="REPAIR">В ремонте</option>
                  <option value="UNAVAILABLE">Недоступен</option>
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

export default TransportManagement;


