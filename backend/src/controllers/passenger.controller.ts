import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Получить расписание (все активные рейсы)
 */
export async function getSchedule(req: Request, res: Response) {
  try {
    const schedules = await prisma.schedule.findMany({
      where: {
        isActive: true
      },
      include: {
        route: {
          include: {
            transport: true
          }
        },
        transport: true,
        driver: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      },
      orderBy: {
        departureTime: 'asc'
      }
    });

    res.json(schedules);
  } catch (error: any) {
    console.error('Ошибка получения расписания:', error);
    res.status(500).json({ error: 'Ошибка при получении расписания' });
  }
}

/**
 * Поиск маршрута по начальной и конечной остановке
 * Ищет по всем остановкам маршрута (начальная, промежуточные, конечная)
 * и проверяет, что начальная остановка идет раньше конечной
 */
export async function searchRoutes(req: Request, res: Response) {
  try {
    const { startStop, endStop } = req.query;

    if (!startStop || !endStop) {
      return res.status(400).json({ error: 'Начальная и конечная остановки обязательны' });
    }

    const startStopLower = (startStop as string).toLowerCase().trim();
    const endStopLower = (endStop as string).toLowerCase().trim();

    // Получаем все активные маршруты
    const allRoutes = await prisma.route.findMany({
      where: {
        isActive: true
      },
      include: {
        transport: true,
        schedules: {
          where: { isActive: true },
          include: {
            transport: true,
            driver: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true
                  }
                }
              }
            }
          }
        }
      }
    });

    // Функция для проверки, содержит ли строка подстроку (без учета регистра)
    const containsIgnoreCase = (text: string, search: string): boolean => {
      return text.toLowerCase().includes(search.toLowerCase());
    };

    // Функция для получения всех остановок маршрута в порядке следования
    const getAllStops = (route: any): string[] => {
      const stops: string[] = [route.startStop];
      
      if (route.intermediateStops) {
        try {
          const intermediate = JSON.parse(route.intermediateStops);
          if (Array.isArray(intermediate)) {
            stops.push(...intermediate);
          }
        } catch (error) {
          // Если не удалось распарсить, игнорируем промежуточные остановки
        }
      }
      
      stops.push(route.endStop);
      return stops;
    };

    // Фильтруем маршруты, где:
    // 1. Начальная остановка поиска встречается в маршруте
    // 2. Конечная остановка поиска встречается в маршруте
    // 3. Начальная остановка идет раньше конечной в порядке маршрута
    const matchingRoutes = allRoutes.filter(route => {
      const allStops = getAllStops(route);
      
      // Находим индексы остановок в маршруте
      let startIndex = -1;
      let endIndex = -1;
      
      for (let i = 0; i < allStops.length; i++) {
        const stop = allStops[i];
        if (startIndex === -1 && containsIgnoreCase(stop, startStopLower)) {
          startIndex = i;
        }
        if (containsIgnoreCase(stop, endStopLower)) {
          endIndex = i;
        }
      }
      
      // Проверяем, что обе остановки найдены и начальная идет раньше конечной
      return startIndex !== -1 && endIndex !== -1 && startIndex < endIndex;
    });

    res.json(matchingRoutes);
  } catch (error: any) {
    console.error('Ошибка поиска маршрутов:', error);
    res.status(500).json({ error: 'Ошибка при поиске маршрутов' });
  }
}

/**
 * Получить ближайшие рейсы
 */
export async function getUpcomingTrips(req: Request, res: Response) {
  try {
    const now = new Date();
    const today = now.toISOString().split('T')[0]; // YYYY-MM-DD

    // Получить все активные расписания
    const schedules = await prisma.schedule.findMany({
      where: {
        isActive: true
      },
      include: {
        route: {
          include: {
            transport: true
          }
        },
        transport: true,
        driver: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    // Фильтровать ближайшие рейсы (упрощённая логика)
    // В реальном приложении здесь была бы более сложная логика с учётом дней недели и времени
    const upcomingTrips = schedules
      .filter(schedule => {
        // Для регулярных рейсов проверяем день недели
        if (schedule.isRegular) {
          const daysOfWeek = JSON.parse(schedule.daysOfWeek || '[]');
          const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
          const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
          return daysOfWeek.includes(dayNames[currentDay]);
        } else {
          // Для разовых рейсов проверяем дату
          if (schedule.specificDate) {
            return schedule.specificDate >= now;
          }
          return false;
        }
      })
      .slice(0, 20) // Ограничиваем 20 ближайшими
      .sort((a, b) => {
        // Сортировка по времени отправления
        return a.departureTime.localeCompare(b.departureTime);
      });

    res.json(upcomingTrips);
  } catch (error: any) {
    console.error('Ошибка получения ближайших рейсов:', error);
    res.status(500).json({ error: 'Ошибка при получении ближайших рейсов' });
  }
}

