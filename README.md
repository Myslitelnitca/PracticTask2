# Планирование расписания транспорта

Учебное приложение для управления расписанием общественного транспорта.

## Архитектура проекта

```
ПриложухаБелоус/
├── backend/                 # Backend приложение
│   ├── src/
│   │   ├── routes/         # Маршруты API
│   │   ├── controllers/    # Контроллеры
│   │   ├── services/       # Бизнес-логика
│   │   ├── middlewares/    # Middleware (auth, validation)
│   │   ├── prisma/         # Prisma schema и миграции
│   │   ├── utils/          # Утилиты (JWT, валидация)
│   │   └── index.ts        # Точка входа
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
│
├── frontend/                # Frontend приложение
│   ├── src/
│   │   ├── pages/          # Страницы приложения
│   │   ├── components/     # React компоненты
│   │   ├── services/       # API клиенты
│   │   ├── auth/           # Логика аутентификации
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md
```

## Технологии

- **Backend**: Node.js, Express, TypeScript
- **Frontend**: React, Vite, TypeScript
- **База данных**: SQLite
- **ORM**: Prisma
- **Аутентификация**: JWT

## Роли пользователей

- **ADMIN** - администратор/диспетчер (полный доступ)
- **DRIVER** - водитель (просмотр маршрутов, отметка рейсов)
- **PASSENGER** - пассажир (просмотр расписания, поиск маршрутов)

## Установка и запуск

Подробные инструкции по установке и запуску см. в файле [SETUP.md](./SETUP.md)

### Быстрый старт

**Backend:**
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Auth
- POST `/api/auth/register` - Регистрация
- POST `/api/auth/login` - Авторизация

### Transport (ADMIN)
- GET `/api/transport` - Список транспорта
- POST `/api/transport` - Создать транспорт
- PUT `/api/transport/:id` - Обновить транспорт
- DELETE `/api/transport/:id` - Удалить транспорт

### Routes (ADMIN)
- GET `/api/routes` - Список маршрутов
- POST `/api/routes` - Создать маршрут
- PUT `/api/routes/:id` - Обновить маршрут
- DELETE `/api/routes/:id` - Удалить маршрут

### Schedule (ADMIN)
- GET `/api/schedule` - Список расписаний
- POST `/api/schedule` - Создать расписание
- PUT `/api/schedule/:id` - Обновить расписание
- DELETE `/api/schedule/:id` - Удалить расписание

### Driver
- GET `/api/driver/routes` - Назначенные маршруты
- GET `/api/driver/schedule` - Расписание водителя
- POST `/api/driver/trips` - Отметить выполнение рейса

### Passenger
- GET `/api/passenger/schedule` - Расписание
- GET `/api/passenger/routes/search` - Поиск маршрута
- GET `/api/passenger/upcoming` - Ближайшие рейсы

### Reports (ADMIN)
- GET `/api/reports/statistics` - Статистика
- GET `/api/reports/export` - Экспорт CSV

