import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../auth/authContext';
import './admin/Management.css';

interface ProfileData {
  id: number;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  driverProfile?: {
    licenseNumber: string;
  };
}

function ProfileEdit() {
  const { user, login } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    licenseNumber: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getProfile();
      setProfile(data);
      setFormData({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: data.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        licenseNumber: data.driverProfile?.licenseNumber || '',
      });
    } catch (error: any) {
      setError('Ошибка при загрузке профиля');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Проверка совпадения паролей
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      setError('Новые пароли не совпадают');
      return;
    }

    // Минимальная длина пароля
    if (formData.newPassword && formData.newPassword.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }

    try {
      setSaving(true);
      const updateData: any = {
        firstName: formData.firstName || undefined,
        lastName: formData.lastName || undefined,
        phone: formData.phone || undefined,
      };

      // Добавить пароль, если указан
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      // Добавить номер водительского удостоверения для водителей
      if (user?.role === 'DRIVER' && formData.licenseNumber) {
        updateData.licenseNumber = formData.licenseNumber;
      }

      const response = await api.updateProfile(updateData);

      // Обновить данные в контексте аутентификации
      if (response.user) {
        login(
          localStorage.getItem('token') || '',
          {
            id: response.user.id,
            email: response.user.email,
            role: response.user.role,
            firstName: response.user.firstName,
            lastName: response.user.lastName,
          }
        );
      }

      setSuccess('Профиль успешно обновлён');
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      
      // Перезагрузить профиль
      await loadProfile();
    } catch (error: any) {
      setError(error.message || 'Ошибка при обновлении профиля');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div>Загрузка...</div>;
  }

  if (!profile) {
    return <div>Профиль не найден</div>;
  }

  return (
    <div className="card">
      <h2>Редактирование профиля</h2>
      
      {error && <div className="error-message" style={{ marginBottom: '15px' }}>{error}</div>}
      {success && <div style={{ background: '#d4edda', color: '#155724', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={profile.email}
            disabled
            style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
          />
          <small style={{ color: '#666' }}>Email нельзя изменить</small>
        </div>

        <div className="form-group">
          <label>Роль</label>
          <input
            type="text"
            value={profile.role}
            disabled
            style={{ background: '#f5f5f5', cursor: 'not-allowed' }}
          />
        </div>

        <div className="form-group">
          <label>Имя</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="Введите имя"
          />
        </div>

        <div className="form-group">
          <label>Фамилия</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Введите фамилию"
          />
        </div>

        <div className="form-group">
          <label>Телефон</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Введите телефон"
          />
        </div>

        {user?.role === 'DRIVER' && (
          <div className="form-group">
            <label>Номер водительского удостоверения</label>
            <input
              type="text"
              name="licenseNumber"
              value={formData.licenseNumber}
              onChange={handleChange}
              placeholder="Введите номер удостоверения"
            />
          </div>
        )}

        <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #ddd' }} />

        <h3 style={{ marginBottom: '15px' }}>Смена пароля (оставьте пустым, если не хотите менять)</h3>

        <div className="form-group">
          <label>Текущий пароль</label>
          <input
            type="password"
            name="currentPassword"
            value={formData.currentPassword}
            onChange={handleChange}
            placeholder="Введите текущий пароль"
          />
        </div>

        <div className="form-group">
          <label>Новый пароль</label>
          <input
            type="password"
            name="newPassword"
            value={formData.newPassword}
            onChange={handleChange}
            placeholder="Введите новый пароль"
          />
        </div>

        <div className="form-group">
          <label>Подтвердите новый пароль</label>
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Подтвердите новый пароль"
          />
        </div>

        <div style={{ marginTop: '20px' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ProfileEdit;


