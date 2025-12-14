import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Получить все расписания
 */
export async function getAllSchedules(req: Request, res: Response) {
  try {
    const schedules = await prisma.schedule.findMany({
      include: {
        route: true,
        transport: true,
        driver: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(schedules);
  } catch (error: any) {
    console.error('Ошибка получения расписаний:', error);
    res.status(500).json({ error: 'Ошибка при получении расписаний' });
  }
}

/**
 * Получить расписание по ID
 */
export async function getScheduleById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const schedule = await prisma.schedule.findUnique({
      where: { id: parseInt(id) },
      include: {
        route: true,
        transport: true,
        driver: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    res.json(schedule);
  } catch (error: any) {
    console.error('Ошибка получения расписания:', error);
    res.status(500).json({ error: 'Ошибка при получении расписания' });
  }
}

/**
 * Создать новое расписание
 */
export async function createSchedule(req: Request, res: Response) {
  try {
    const { routeId, departureTime, interval, daysOfWeek, isRegular, specificDate, transportId, driverId } = req.body;

    // Валидация
    if (!routeId || !departureTime) {
      return res.status(400).json({ error: 'Маршрут и время отправления обязательны' });
    }

    // Проверка маршрута
    const route = await prisma.route.findUnique({
      where: { id: parseInt(routeId) }
    });

    if (!route) {
      return res.status(404).json({ error: 'Маршрут не найден' });
    }

    // Проверка транспорта
    if (transportId) {
      const transport = await prisma.transport.findUnique({
        where: { id: parseInt(transportId) }
      });

      if (!transport) {
        return res.status(404).json({ error: 'Транспорт не найден' });
      }
    }

    // Проверка водителя
    if (driverId) {
      const driver = await prisma.driver.findUnique({
        where: { id: parseInt(driverId) }
      });

      if (!driver) {
        return res.status(404).json({ error: 'Водитель не найден' });
      }
    }

    const schedule = await prisma.schedule.create({
      data: {
        routeId: parseInt(routeId),
        departureTime,
        interval: interval ? parseInt(interval) : null,
        daysOfWeek: daysOfWeek ? JSON.stringify(daysOfWeek) : JSON.stringify([]),
        isRegular: isRegular !== undefined ? isRegular : true,
        specificDate: specificDate ? new Date(specificDate) : null,
        transportId: transportId ? parseInt(transportId) : null,
        driverId: driverId ? parseInt(driverId) : null
      },
      include: {
        route: true,
        transport: true,
        driver: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    res.status(201).json(schedule);
  } catch (error: any) {
    console.error('Ошибка создания расписания:', error);
    res.status(500).json({ error: 'Ошибка при создании расписания' });
  }
}

/**
 * Обновить расписание
 */
export async function updateSchedule(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { routeId, departureTime, interval, daysOfWeek, isRegular, specificDate, transportId, driverId, isActive } = req.body;

    const existing = await prisma.schedule.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    // Проверка маршрута
    if (routeId) {
      const route = await prisma.route.findUnique({
        where: { id: parseInt(routeId) }
      });

      if (!route) {
        return res.status(404).json({ error: 'Маршрут не найден' });
      }
    }

    const schedule = await prisma.schedule.update({
      where: { id: parseInt(id) },
      data: {
        ...(routeId && { routeId: parseInt(routeId) }),
        ...(departureTime && { departureTime }),
        ...(interval !== undefined && { interval: interval ? parseInt(interval) : null }),
        ...(daysOfWeek && { daysOfWeek: JSON.stringify(daysOfWeek) }),
        ...(isRegular !== undefined && { isRegular }),
        ...(specificDate !== undefined && { specificDate: specificDate ? new Date(specificDate) : null }),
        ...(transportId !== undefined && { transportId: transportId ? parseInt(transportId) : null }),
        ...(driverId !== undefined && { driverId: driverId ? parseInt(driverId) : null }),
        ...(isActive !== undefined && { isActive })
      },
      include: {
        route: true,
        transport: true,
        driver: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    res.json(schedule);
  } catch (error: any) {
    console.error('Ошибка обновления расписания:', error);
    res.status(500).json({ error: 'Ошибка при обновлении расписания' });
  }
}

/**
 * Удалить расписание
 */
export async function deleteSchedule(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const schedule = await prisma.schedule.findUnique({
      where: { id: parseInt(id) }
    });

    if (!schedule) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    await prisma.schedule.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Расписание успешно удалено' });
  } catch (error: any) {
    console.error('Ошибка удаления расписания:', error);
    res.status(500).json({ error: 'Ошибка при удалении расписания' });
  }
}


