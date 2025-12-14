import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Получить весь транспорт
 */
export async function getAllTransport(req: Request, res: Response) {
  try {
    const transport = await prisma.transport.findMany({
      orderBy: { createdAt: 'desc' }
    });

    res.json(transport);
  } catch (error: any) {
    console.error('Ошибка получения транспорта:', error);
    res.status(500).json({ error: 'Ошибка при получении транспорта' });
  }
}

/**
 * Получить транспорт по ID
 */
export async function getTransportById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const transport = await prisma.transport.findUnique({
      where: { id: parseInt(id) },
      include: {
        routes: true,
        schedules: true
      }
    });

    if (!transport) {
      return res.status(404).json({ error: 'Транспорт не найден' });
    }

    res.json(transport);
  } catch (error: any) {
    console.error('Ошибка получения транспорта:', error);
    res.status(500).json({ error: 'Ошибка при получении транспорта' });
  }
}

/**
 * Создать новый транспорт
 */
export async function createTransport(req: Request, res: Response) {
  try {
    const { type, number, capacity, status } = req.body;

    // Валидация
    if (!type || !number || !capacity) {
      return res.status(400).json({ error: 'Тип, номер и вместимость обязательны' });
    }

    // Проверка уникальности номера
    const existing = await prisma.transport.findUnique({
      where: { number }
    });

    if (existing) {
      return res.status(400).json({ error: 'Транспорт с таким номером уже существует' });
    }

    const transport = await prisma.transport.create({
      data: {
        type,
        number,
        capacity: parseInt(capacity),
        status: status || 'WORKING'
      }
    });

    res.status(201).json(transport);
  } catch (error: any) {
    console.error('Ошибка создания транспорта:', error);
    res.status(500).json({ error: 'Ошибка при создании транспорта' });
  }
}

/**
 * Обновить транспорт
 */
export async function updateTransport(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { type, number, capacity, status } = req.body;

    // Проверка существования
    const existing = await prisma.transport.findUnique({
      where: { id: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Транспорт не найден' });
    }

    // Если меняется номер, проверяем уникальность
    if (number && number !== existing.number) {
      const duplicate = await prisma.transport.findUnique({
        where: { number }
      });

      if (duplicate) {
        return res.status(400).json({ error: 'Транспорт с таким номером уже существует' });
      }
    }

    const transport = await prisma.transport.update({
      where: { id: parseInt(id) },
      data: {
        ...(type && { type }),
        ...(number && { number }),
        ...(capacity && { capacity: parseInt(capacity) }),
        ...(status && { status })
      }
    });

    res.json(transport);
  } catch (error: any) {
    console.error('Ошибка обновления транспорта:', error);
    res.status(500).json({ error: 'Ошибка при обновлении транспорта' });
  }
}

/**
 * Удалить транспорт
 */
export async function deleteTransport(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const transport = await prisma.transport.findUnique({
      where: { id: parseInt(id) }
    });

    if (!transport) {
      return res.status(404).json({ error: 'Транспорт не найден' });
    }

    await prisma.transport.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Транспорт успешно удалён' });
  } catch (error: any) {
    console.error('Ошибка удаления транспорта:', error);
    res.status(500).json({ error: 'Ошибка при удалении транспорта' });
  }
}


