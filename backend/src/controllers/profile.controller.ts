import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword } from '../utils/bcrypt';

const prisma = new PrismaClient();

/**
 * Получить профиль текущего пользователя
 */
export async function getProfile(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        createdAt: true,
        driverProfile: {
          select: {
            id: true,
            licenseNumber: true,
            hireDate: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json(user);
  } catch (error: any) {
    console.error('Ошибка получения профиля:', error);
    res.status(500).json({ error: 'Ошибка при получении профиля' });
  }
}

/**
 * Обновить профиль текущего пользователя
 */
export async function updateProfile(req: Request, res: Response) {
  try {
    const userId = req.user!.userId;
    const { firstName, lastName, phone, currentPassword, newPassword, licenseNumber } = req.body;

    // Получить текущего пользователя
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        driverProfile: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    // Обновление пароля (если указан)
    let hashedPassword = user.password;
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Текущий пароль обязателен для смены пароля' });
      }

      // Проверка текущего пароля
      const isPasswordValid = await comparePassword(currentPassword, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Неверный текущий пароль' });
      }

      // Хеширование нового пароля
      hashedPassword = await hashPassword(newPassword);
    }

    // Обновление данных пользователя
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(newPassword && { password: hashedPassword })
      },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        createdAt: true,
        driverProfile: {
          select: {
            id: true,
            licenseNumber: true,
            hireDate: true
          }
        }
      }
    });

    // Обновление данных водителя (если роль DRIVER и указан licenseNumber)
    if (user.role === 'DRIVER' && licenseNumber !== undefined) {
      if (user.driverProfile) {
        await prisma.driver.update({
          where: { id: user.driverProfile.id },
          data: {
            licenseNumber
          }
        });
      } else {
        // Создать профиль водителя, если его нет
        await prisma.driver.create({
          data: {
            userId: user.id,
            licenseNumber
          }
        });
      }
    }

    // Получить обновленные данные с профилем водителя
    const finalUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        phone: true,
        createdAt: true,
        driverProfile: {
          select: {
            id: true,
            licenseNumber: true,
            hireDate: true
          }
        }
      }
    });

    res.json({
      message: 'Профиль успешно обновлён',
      user: finalUser
    });
  } catch (error: any) {
    console.error('Ошибка обновления профиля:', error);
    res.status(500).json({ error: 'Ошибка при обновлении профиля' });
  }
}


