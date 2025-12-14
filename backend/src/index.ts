import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

// Импорт маршрутов
import authRoutes from './routes/auth.routes';
import transportRoutes from './routes/transport.routes';
import routeRoutes from './routes/route.routes';
import scheduleRoutes from './routes/schedule.routes';
import driverRoutes from './routes/driver.routes';
import passengerRoutes from './routes/passenger.routes';
import reportRoutes from './routes/report.routes';
import profileRoutes from './routes/profile.routes';
import adminRoutes from './routes/admin.routes';

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json());

// Базовый маршрут
app.get('/', (req, res) => {
  res.json({ message: 'Transport Schedule API' });
});

// API маршруты
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/transport', transportRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/passenger', passengerRoutes);
app.use('/api/reports', reportRoutes);

// Обработка ошибок
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Что-то пошло не так!' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

