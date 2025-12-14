import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Получить список всех водителей (для админа)
 */
export async function getDrivers(req: Request, res: Response) {
  try {
    const drivers = await prisma.driver.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(drivers);
  } catch (error: any) {
    console.error('Ошибка получения водителей:', error);
    res.status(500).json({ error: 'Ошибка при получении списка водителей' });
  }
}


