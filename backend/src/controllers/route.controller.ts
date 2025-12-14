import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Получить все маршруты
 */
export async function getAllRoutes(req: Request, res: Response) {
  try {
    const routes = await prisma.route.findMany({
      include: {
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

    res.json(routes);
  } catch (error: any) {
    console.error('Ошибка получения маршрутов:', error);
    res.status(500).json({ error: 'Ошибка при получении маршрутов' });
  }
}

/**
 * Получить маршрут по ID
 */
export async function getRouteById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const route = await prisma.route.findUnique({
      where: { id: parseInt(id) },
      include: {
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
        },
        schedules: true
      }
    });

    if (!route) {
      return res.status(404).json({ error: 'Маршрут не найден' });
    }

    res.json(route);
  } catch (error: any) {
    console.error('Ошибка получения маршрута:', error);
    res.status(500).json({ error: 'Ошибка при получении маршрута' });
  }
}

/**
 * Создать новый маршрут
 */
export async function createRoute(req: Request, res: Response) {
  try {
    const { name, startStop, endStop, intermediateStops, distance, duration, transportId, driverId } = req.body;

    // Валидация
    if (!name || !startStop || !endStop || !distance || !duration) {
      return res.status(400).json({ error: 'Название, начальная и конечная остановки, расстояние и время обязательны' });
    }

    const route = await prisma.route.create({
      data: {
        name,
        startStop,
        endStop,
        intermediateStops: intermediateStops ? JSON.stringify(intermediateStops) : null,
        distance: parseFloat(distance),
        duration: parseInt(duration),
        transportId: transportId ? parseInt(transportId) : null,
        driverId: driverId ? parseInt(driverId) : null
      },
      include: {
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

    res.status(201).json(route);
  } catch (error: any) {
    console.error('Ошибка создания маршрута:', error);
    res.status(500).json({ error: 'Ошибка при создании маршрута' });
  }
}

/**
 * Обновить маршрут
 */
export async function updateRoute(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { name, startStop, endStop, intermediateStops, distance, duration, isActive } = req.body;

    const existing = await prisma.route.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Маршрут не найден' });
    }

    const route = await prisma.route.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(startStop && { startStop }),
        ...(endStop && { endStop }),
        ...(intermediateStops !== undefined && { intermediateStops: intermediateStops ? JSON.stringify(intermediateStops) : null }),
        ...(distance && { distance: parseFloat(distance) }),
        ...(duration && { duration: parseInt(duration) }),
        ...(isActive !== undefined && { isActive })
      },
      include: {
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

    res.json(route);
  } catch (error: any) {
    console.error('Ошибка обновления маршрута:', error);
    res.status(500).json({ error: 'Ошибка при обновлении маршрута' });
  }
}

/**
 * Удалить маршрут
 */
export async function deleteRoute(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const route = await prisma.route.findUnique({
      where: { id: parseInt(id) }
    });

    if (!route) {
      return res.status(404).json({ error: 'Маршрут не найден' });
    }

    await prisma.route.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Маршрут успешно удалён' });
  } catch (error: any) {
    console.error('Ошибка удаления маршрута:', error);
    res.status(500).json({ error: 'Ошибка при удалении маршрута' });
  }
}

/**
 * Создать обратный маршрут (копия с перевернутыми остановками)
 */
export async function createReverseRoute(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const originalRoute = await prisma.route.findUnique({
      where: { id: parseInt(id) },
      include: {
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

    if (!originalRoute) {
      return res.status(404).json({ error: 'Маршрут не найден' });
    }

    // Переворачиваем промежуточные остановки
    let reversedIntermediateStops: string[] | null = null;
    if (originalRoute.intermediateStops) {
      try {
        const intermediate = JSON.parse(originalRoute.intermediateStops) as string[];
        if (Array.isArray(intermediate) && intermediate.length > 0) {
          reversedIntermediateStops = [...intermediate].reverse();
        }
      } catch (error) {
        // Если не удалось распарсить, оставляем null
      }
    }

    // Создаем название обратного маршрута
    const reverseName = `${originalRoute.name} Обратный`;

    // Создаем обратный маршрут
    const reverseRoute = await prisma.route.create({
      data: {
        name: reverseName,
        startStop: originalRoute.endStop, // Конечная становится начальной
        endStop: originalRoute.startStop, // Начальная становится конечной
        intermediateStops: reversedIntermediateStops ? JSON.stringify(reversedIntermediateStops) : null,
        distance: originalRoute.distance, // Расстояние остается тем же
        duration: originalRoute.duration, // Время остается тем же
        transportId: null, // Не копируем транспорт
        driverId: null, // Не копируем водителя
        isActive: originalRoute.isActive
      },
      include: {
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

    res.status(201).json(reverseRoute);
  } catch (error: any) {
    console.error('Ошибка создания обратного маршрута:', error);
    res.status(500).json({ error: 'Ошибка при создании обратного маршрута' });
  }
}

/**
 * Назначить транспорт и водителя на маршрут
 */
export async function assignTransportAndDriver(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { transportId, driverId } = req.body;

    const route = await prisma.route.findUnique({
      where: { id: parseInt(id) }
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

    const updatedRoute = await prisma.route.update({
      where: { id: parseInt(id) },
      data: {
        transportId: transportId ? parseInt(transportId) : null,
        driverId: driverId ? parseInt(driverId) : null
      },
      include: {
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

    res.json(updatedRoute);
  } catch (error: any) {
    console.error('Ошибка назначения транспорта и водителя:', error);
    res.status(500).json({ error: 'Ошибка при назначении транспорта и водителя' });
  }
}


