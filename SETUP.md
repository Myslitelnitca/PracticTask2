# Инструкция по установке и запуску

## Требования

- Node.js (версия 18 или выше)
- npm или yarn

## Установка

### 1. Backend

```bash
cd backend
npm install
```

### 2. Настройка базы данных

**Windows (PowerShell):**
```powershell
# Создать файл .env (скопировать из env.example)
Copy-Item env.example .env

# Или вручную создать файл .env в папке backend со следующим содержимым:
# DATABASE_URL="file:./prisma/database.db"
# JWT_SECRET="your-secret-key-change-in-production"
# JWT_EXPIRES_IN="7d"
# PORT=3000
```

**Linux/Mac:**
```bash
# Создать файл .env (скопировать из env.example)
cp env.example .env
```

**Затем:**
```bash
# Сгенерировать Prisma Client
npx prisma generate

# Создать миграции и базу данных
npx prisma migrate dev --name init
```

### 3. Frontend

```bash
cd frontend
npm install
```

## Запуск

### Backend

```bash
cd backend
npm run dev
```

Сервер запустится на `http://localhost:3000`

### Frontend

```bash
cd frontend
npm run dev
```

Приложение откроется на `http://localhost:5173`

## Создание первого пользователя

После запуска приложения:

1. Откройте `http://localhost:5173`
2. Нажмите "Зарегистрироваться"
3. Выберите роль (ADMIN, DRIVER или PASSENGER)
4. Заполните форму регистрации

**Важно:** Для роли DRIVER необходимо указать номер водительского удостоверения.

## Структура проекта

```
ПриложухаБелоус/
├── backend/          # Backend приложение
│   ├── src/
│   │   ├── routes/   # API маршруты
│   │   ├── controllers/  # Контроллеры
│   │   ├── services/ # Бизнес-логика
│   │   ├── middlewares/  # Middleware
│   │   ├── prisma/   # Prisma schema
│   │   └── utils/    # Утилиты
│   └── package.json
│
└── frontend/         # Frontend приложение
    ├── src/
    │   ├── pages/    # Страницы
    │   ├── components/  # Компоненты
    │   ├── services/ # API клиенты
    │   └── auth/     # Аутентификация
    └── package.json
```

## API Endpoints

### Авторизация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Транспорт (ADMIN)
- `GET /api/transport` - Список транспорта
- `POST /api/transport` - Создать транспорт
- `PUT /api/transport/:id` - Обновить транспорт
- `DELETE /api/transport/:id` - Удалить транспорт

### Маршруты (ADMIN)
- `GET /api/routes` - Список маршрутов
- `POST /api/routes` - Создать маршрут
- `PUT /api/routes/:id` - Обновить маршрут
- `DELETE /api/routes/:id` - Удалить маршрут
- `POST /api/routes/:id/assign` - Назначить транспорт и водителя

### Расписание (ADMIN)
- `GET /api/schedule` - Список расписаний
- `POST /api/schedule` - Создать расписание
- `PUT /api/schedule/:id` - Обновить расписание
- `DELETE /api/schedule/:id` - Удалить расписание

### Водитель (DRIVER)
- `GET /api/driver/routes` - Назначенные маршруты
- `GET /api/driver/schedule` - Расписание водителя
- `POST /api/driver/trips` - Отметить выполнение рейса

### Пассажир (PASSENGER)
- `GET /api/passenger/schedule` - Расписание
- `GET /api/passenger/routes/search` - Поиск маршрута
- `GET /api/passenger/upcoming` - Ближайшие рейсы

### Отчёты (ADMIN)
- `GET /api/reports/statistics` - Статистика
- `GET /api/reports/export` - Экспорт CSV

## Роли пользователей

- **ADMIN** - Полный доступ к управлению транспортом, маршрутами, расписанием и отчётам
- **DRIVER** - Просмотр назначенных маршрутов и расписания, отметка выполнения рейсов
- **PASSENGER** - Просмотр расписания, поиск маршрутов, просмотр ближайших рейсов

## Примечания

- База данных SQLite создаётся автоматически при выполнении миграций
- Файл базы данных: `backend/prisma/database.db`
- JWT токен хранится в localStorage браузера
- Для production необходимо изменить JWT_SECRET в .env файле

