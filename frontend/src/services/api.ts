const API_URL = '/api';

// Типы для API
export interface User {
  id: number;
  email: string;
  role: 'ADMIN' | 'DRIVER' | 'PASSENGER';
  firstName?: string;
  lastName?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export interface Transport {
  id: number;
  type: string;
  number: string;
  capacity: number;
  status: 'WORKING' | 'REPAIR' | 'UNAVAILABLE';
}

export interface Route {
  id: number;
  name: string;
  startStop: string;
  endStop: string;
  intermediateStops?: string;
  distance: number;
  duration: number;
  isActive: boolean;
  transport?: Transport;
  driver?: {
    id: number;
    user: {
      id: number;
      email: string;
      firstName?: string;
      lastName?: string;
    };
  };
}

export interface Schedule {
  id: number;
  routeId: number;
  departureTime: string;
  interval?: number;
  daysOfWeek: string;
  isRegular: boolean;
  specificDate?: string;
  isActive: boolean;
  route?: Route;
  transport?: Transport;
  driver?: any;
}

export interface TripHistory {
  id: number;
  scheduleId: number;
  routeId: number;
  plannedDeparture: string;
  actualDeparture?: string;
  actualArrival?: string;
  passengersCount: number;
  status: string;
  route?: Route;
  transport?: Transport;
  driver?: any;
}

// Получение токена из localStorage
function getToken(): string | null {
  return localStorage.getItem('token');
}

// Базовый fetch с авторизацией
async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Токен недействителен, перенаправляем на логин
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  return response;
}

// API методы
export const api = {
  // Auth
  async register(data: { email: string; password: string; role?: string; firstName?: string; lastName?: string; phone?: string; licenseNumber?: string }): Promise<AuthResponse> {
    const response = await fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response.json();
  },

  // Transport (ADMIN)
  async getTransport(): Promise<Transport[]> {
    const response = await fetchWithAuth('/transport');
    return response.json();
  },

  async createTransport(data: Partial<Transport>): Promise<Transport> {
    const response = await fetchWithAuth('/transport', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async updateTransport(id: number, data: Partial<Transport>): Promise<Transport> {
    const response = await fetchWithAuth(`/transport/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async deleteTransport(id: number): Promise<void> {
    await fetchWithAuth(`/transport/${id}`, {
      method: 'DELETE',
    });
  },

  // Routes (ADMIN)
  async getRoutes(): Promise<Route[]> {
    const response = await fetchWithAuth('/routes');
    return response.json();
  },

  async createRoute(data: Partial<Route>): Promise<Route> {
    const response = await fetchWithAuth('/routes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async updateRoute(id: number, data: Partial<Route>): Promise<Route> {
    const response = await fetchWithAuth(`/routes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async deleteRoute(id: number): Promise<void> {
    await fetchWithAuth(`/routes/${id}`, {
      method: 'DELETE',
    });
  },

  async assignTransportAndDriver(routeId: number, transportId?: number, driverId?: number): Promise<Route> {
    const response = await fetchWithAuth(`/routes/${routeId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ transportId, driverId }),
    });
    return response.json();
  },

  async createReverseRoute(routeId: number): Promise<Route> {
    const response = await fetchWithAuth(`/routes/${routeId}/reverse`, {
      method: 'POST',
    });
    return response.json();
  },

  // Schedule (ADMIN)
  async getSchedules(): Promise<Schedule[]> {
    const response = await fetchWithAuth('/schedule');
    return response.json();
  },

  async createSchedule(data: Partial<Schedule>): Promise<Schedule> {
    const response = await fetchWithAuth('/schedule', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async updateSchedule(id: number, data: Partial<Schedule>): Promise<Schedule> {
    const response = await fetchWithAuth(`/schedule/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async deleteSchedule(id: number): Promise<void> {
    await fetchWithAuth(`/schedule/${id}`, {
      method: 'DELETE',
    });
  },

  // Driver
  async getMyRoutes(): Promise<Route[]> {
    const response = await fetchWithAuth('/driver/routes');
    return response.json();
  },

  async getMySchedule(): Promise<Schedule[]> {
    const response = await fetchWithAuth('/driver/schedule');
    return response.json();
  },

  async markTripCompleted(data: { scheduleId: number; actualDeparture?: string; actualArrival?: string; passengersCount?: number; notes?: string }): Promise<TripHistory> {
    const response = await fetchWithAuth('/driver/trips', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Passenger
  async getSchedule(): Promise<Schedule[]> {
    const response = await fetchWithAuth('/passenger/schedule');
    return response.json();
  },

  async searchRoutes(startStop: string, endStop: string): Promise<Route[]> {
    const response = await fetchWithAuth(`/passenger/routes/search?startStop=${encodeURIComponent(startStop)}&endStop=${encodeURIComponent(endStop)}`);
    return response.json();
  },

  async getUpcomingTrips(): Promise<Schedule[]> {
    const response = await fetchWithAuth('/passenger/upcoming');
    return response.json();
  },

  // Reports (ADMIN)
  async getStatistics(startDate?: string, endDate?: string): Promise<any> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const response = await fetchWithAuth(`/reports/statistics?${params.toString()}`);
    return response.json();
  },

  async exportReport(startDate?: string, endDate?: string): Promise<Blob> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const response = await fetchWithAuth(`/reports/export?${params.toString()}`);
    return response.blob();
  },

  // Profile
  async getProfile(): Promise<any> {
    const response = await fetchWithAuth('/profile');
    return response.json();
  },

  async updateProfile(data: { firstName?: string; lastName?: string; phone?: string; currentPassword?: string; newPassword?: string; licenseNumber?: string }): Promise<any> {
    const response = await fetchWithAuth('/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Admin
  async getDrivers(): Promise<any[]> {
    const response = await fetchWithAuth('/admin/drivers');
    return response.json();
  },
};

