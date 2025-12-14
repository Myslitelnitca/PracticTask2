import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Получить статистику выполненных рейсов
 */
export async function getStatistics(req: Request, res: Response) {
  try {
    const { startDate, endDate } = req.query;

    // Фильтр по датам (опционально)
    const whereClause: any = {};
    if (startDate || endDate) {
      whereClause.plannedDeparture = {};
      if (startDate) {
        whereClause.plannedDeparture.gte = new Date(startDate as string);
      }
      if (endDate) {
        whereClause.plannedDeparture.lte = new Date(endDate as string);
      }
    }

    // Общая статистика рейсов
    const totalTrips = await prisma.tripHistory.count({
      where: whereClause
    });

    const completedTrips = await prisma.tripHistory.count({
      where: {
        ...whereClause,
        status: 'COMPLETED'
      }
    });

    const cancelledTrips = await prisma.tripHistory.count({
      where: {
        ...whereClause,
        status: 'CANCELLED'
      }
    });

    // Статистика по маршрутам (загруженность)
    const routeStats = await prisma.tripHistory.groupBy({
      by: ['routeId'],
      where: {
        ...whereClause,
        status: 'COMPLETED'
      },
      _count: {
        id: true
      },
      _sum: {
        passengersCount: true
      }
    });

    // Получить информацию о маршрутах
    const routeDetails = await Promise.all(
      routeStats.map(async (stat) => {
        const route = await prisma.route.findUnique({
          where: { id: stat.routeId },
          select: {
            id: true,
            name: true,
            startStop: true,
            endStop: true
          }
        });

        return {
          route,
          tripsCount: stat._count.id,
          totalPassengers: stat._sum.passengersCount || 0
        };
      })
    );

    // Статистика по транспорту
    const transportStats = await prisma.tripHistory.groupBy({
      by: ['transportId'],
      where: {
        ...whereClause,
        status: 'COMPLETED',
        transportId: { not: null }
      },
      _count: {
        id: true
      }
    });

    const transportDetails = await Promise.all(
      transportStats.map(async (stat) => {
        if (!stat.transportId) return null;
        
        const transport = await prisma.transport.findUnique({
          where: { id: stat.transportId },
          select: {
            id: true,
            type: true,
            number: true
          }
        });

        return {
          transport,
          tripsCount: stat._count.id
        };
      })
    );

    res.json({
      summary: {
        totalTrips,
        completedTrips,
        cancelledTrips,
        completionRate: totalTrips > 0 ? (completedTrips / totalTrips) * 100 : 0
      },
      routeStatistics: routeDetails,
      transportStatistics: transportDetails.filter(Boolean)
    });
  } catch (error: any) {
    console.error('Ошибка получения статистики:', error);
    res.status(500).json({ error: 'Ошибка при получении статистики' });
  }
}

/**
 * Экспорт отчёта в CSV
 */
export async function exportReport(req: Request, res: Response) {
  try {
    const { startDate, endDate } = req.query;

    const whereClause: any = {};
    if (startDate || endDate) {
      whereClause.plannedDeparture = {};
      if (startDate) {
        whereClause.plannedDeparture.gte = new Date(startDate as string);
      }
      if (endDate) {
        whereClause.plannedDeparture.lte = new Date(endDate as string);
      }
    }

    // Получить все рейсы
    const trips = await prisma.tripHistory.findMany({
      where: whereClause,
      include: {
        route: {
          select: {
            name: true,
            startStop: true,
            endStop: true
          }
        },
        transport: {
          select: {
            type: true,
            number: true
          }
        },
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
        plannedDeparture: 'desc'
      }
    });

    // Формирование CSV
    const csvHeader = 'ID,Маршрут,Начало,Конец,Транспорт,Водитель,Планируемое отправление,Фактическое отправление,Фактическое прибытие,Пассажиры,Статус\n';
    
    const csvRows = trips.map(trip => {
      const routeName = trip.route?.name || 'N/A';
      const startStop = trip.route?.startStop || 'N/A';
      const endStop = trip.route?.endStop || 'N/A';
      const transport = trip.transport ? `${trip.transport.type} ${trip.transport.number}` : 'N/A';
      const driver = trip.driver ? `${trip.driver.user.firstName} ${trip.driver.user.lastName}` : 'N/A';
      const plannedDep = trip.plannedDeparture.toISOString();
      const actualDep = trip.actualDeparture?.toISOString() || 'N/A';
      const actualArr = trip.actualArrival?.toISOString() || 'N/A';
      const passengers = trip.passengersCount || 0;
      const status = trip.status;

      return `${trip.id},"${routeName}","${startStop}","${endStop}","${transport}","${driver}","${plannedDep}","${actualDep}","${actualArr}",${passengers},"${status}"`;
    }).join('\n');

    const csv = csvHeader + csvRows;

    // Установка заголовков для скачивания файла
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="report-${new Date().toISOString().split('T')[0]}.csv"`);
    
    // Добавляем BOM для корректного отображения кириллицы в Excel
    res.write('\ufeff');
    res.end(csv);
  } catch (error: any) {
    console.error('Ошибка экспорта отчёта:', error);
    res.status(500).json({ error: 'Ошибка при экспорте отчёта' });
  }
}


