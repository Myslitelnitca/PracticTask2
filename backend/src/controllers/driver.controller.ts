import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Получить назначенные маршруты водителя
 */
export async function getMyRoutes(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;

    // Найти профиль водителя
    const driver = await prisma.driver.findUnique({
      where: { userId },
      include: {
        routes: {
          include: {
            transport: true,
            schedules: {
              where: { isActive: true }
            }
          }
        }
      }
    });

    if (!driver) {
      return res.status(404).json({ error: 'Профиль водителя не найден' });
    }

    res.json(driver.routes);
  } catch (error: any) {
    console.error('Ошибка получения маршрутов водителя:', error);
    res.status(500).json({ error: 'Ошибка при получении маршрутов' });
  }
}

/**
 * Получить расписание водителя
 */
export async function getMySchedule(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;

    // Найти профиль водителя
    const driver = await prisma.driver.findUnique({
      where: { userId }
    });

    if (!driver) {
      return res.status(404).json({ error: 'Профиль водителя не найден' });
    }

    // Получить расписания, где водитель назначен
    const schedules = await prisma.schedule.findMany({
      where: {
        driverId: driver.id,
        isActive: true
      },
      include: {
        route: {
          include: {
            transport: true
          }
        },
        transport: true
      },
      orderBy: {
        departureTime: 'asc'
      }
    });

    res.json(schedules);
  } catch (error: any) {
    console.error('Ошибка получения расписания водителя:', error);
    res.status(500).json({ error: 'Ошибка при получении расписания' });
  }
}

/**
 * Отметить выполнение рейса
 */
export async function markTripCompleted(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;
    const { scheduleId, actualDeparture, actualArrival, passengersCount, notes } = req.body;

    // Валидация
    if (!scheduleId) {
      return res.status(400).json({ error: 'ID расписания обязателен' });
    }

    // Найти профиль водителя
    const driver = await prisma.driver.findUnique({
      where: { userId }
    });

    if (!driver) {
      return res.status(404).json({ error: 'Профиль водителя не найден' });
    }

    // Проверить расписание
    const schedule = await prisma.schedule.findUnique({
      where: { id: parseInt(scheduleId) },
      include: {
        route: true,
        transport: true
      }
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    // Проверить, что водитель назначен на это расписание
    if (schedule.driverId !== driver.id) {
      return res.status(403).json({ error: 'Вы не назначены на этот рейс' });
    }

    // Создать запись в истории рейсов
    const tripHistory = await prisma.tripHistory.create({
      data: {
        scheduleId: schedule.id,
        routeId: schedule.routeId,
        transportId: schedule.transportId,
        driverId: driver.id,
        plannedDeparture: schedule.specificDate || new Date(), // Упрощённая логика
        actualDeparture: actualDeparture ? new Date(actualDeparture) : null,
        actualArrival: actualArrival ? new Date(actualArrival) : null,
        passengersCount: passengersCount ? parseInt(passengersCount) : 0,
        status: actualArrival ? 'COMPLETED' : 'IN_PROGRESS',
        notes: notes || null
      },
      include: {
        route: true,
        transport: true
      }
    });

    res.status(201).json(tripHistory);
  } catch (error: any) {
    console.error('Ошибка отметки рейса:', error);
    res.status(500).json({ error: 'Ошибка при отметке рейса' });
  }
}


