# User Management Service

Сервис управления пользователями с аутентификацией и авторизацией, разработанный на TypeScript с использованием Express.js.

## 📋 Возможности

- **Регистрация пользователей** с валидацией данных
- **Аутентификация** через JWT токены
- **Авторизация** на основе ролей (admin/user)
- **Управление пользователями**: просмотр, блокировка/разблокировка
- **Безопасность**: хеширование паролей, валидация входных данных
- **База данных**: SQLite с Prisma ORM
- **Тестирование**: Jest unit tests
- **TypeScript**: полная типизация

## 🏗️ Архитектура

Проект следует лучшим практикам и организован по следующей структуре:

```
src/
├── controllers/     # Контроллеры для обработки HTTP запросов
├── middleware/      # Middleware для аутентификации и авторизации
├── routes/         # Определение API маршрутов
├── models/         # (Модели данных определены в Prisma schema)
├── utils/          # Утилиты (база данных, аутентификация, валидация)
├── types/          # TypeScript типы и интерфейсы
└── tests/          # Тесты
```

## 📊 Модель пользователя

Пользователь содержит следующие поля:

- **ФИО** (fullName) - строка, обязательное поле
- **Дата рождения** (dateOfBirth) - дата в формате YYYY-MM-DD
- **Email** - уникальное значение, используется для аутентификации
- **Пароль** - хешируется с использованием bcrypt
- **Роль** - ADMIN или USER (по умолчанию USER)
- **Статус** - ACTIVE или INACTIVE (по умолчанию ACTIVE)

## 🔗 API Endpoints

### Публичные endpoints

#### 1. Регистрация пользователя
```
POST /api/users/register
```

**Тело запроса:**
```json
{
  "fullName": "Иван Иванов",
  "dateOfBirth": "1990-01-15",
  "email": "ivan@example.com",
  "password": "SecurePassword123",
  "role": "USER" 
}
```

**Ответ (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "user-id",
    "fullName": "Иван Иванов",
    "email": "ivan@example.com",
    "role": "USER",
    "status": "ACTIVE",
    "dateOfBirth": "1990-01-15",
    "createdAt": "2023-09-03T12:00:00Z",
    "updatedAt": "2023-09-03T12:00:00Z"
  }
}
```

#### 2. Авторизация пользователя
```
POST /api/users/login
```

**Тело запроса:**
```json
{
  "email": "ivan@example.com",
  "password": "SecurePassword123"
}
```

**Ответ (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt-token-here",
    "user": {
      "id": "user-id",
      "fullName": "Иван Иванов",
      "email": "ivan@example.com",
      "role": "USER",
      "status": "ACTIVE"
    }
  }
}
```

### Приватные endpoints (требуют авторизации)

Для всех приватных endpoints необходимо передавать JWT токен в заголовке:
```
Authorization: Bearer <jwt-token>
```

#### 3. Получение пользователя по ID
```
GET /api/users/:id
```

**Доступ:** Админ или сам пользователь

**Ответ (200):**
```json
{
  "success": true,
  "data": {
    "id": "user-id",
    "fullName": "Иван Иванов",
    "email": "ivan@example.com",
    "role": "USER",
    "status": "ACTIVE",
    "dateOfBirth": "1990-01-15",
    "createdAt": "2023-09-03T12:00:00Z",
    "updatedAt": "2023-09-03T12:00:00Z"
  }
}
```

#### 4. Получение списка пользователей
```
GET /api/users?page=1&limit=10
```

**Доступ:** Только администратор

**Ответ (200):**
```json
{
  "success": true,
  "data": {
    "users": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

#### 5. Блокировка пользователя
```
PUT /api/users/:id/block
```

**Доступ:** Админ или пользователь может заблокировать себя

**Тело запроса:**
```json
{
  "status": "INACTIVE" 
}
```

**Ответ (200):**
```json
{
  "success": true,
  "message": "User blocked successfully",
  "data": {
  }
}
```

## 🚀 Установка и запуск

### Предварительные требования

- Node.js 16+ 
- npm или yarn

### Установка

1. Клонируйте репозиторий или создайте новую папку проекта
2. Установите зависимости:
```bash
npm install
```

3. Настройте переменные окружения:
```bash
cp .env.example .env
```

Отредактируйте `.env` файл:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key"
PORT=3000
NODE_ENV=development
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="admin123"
```

4. Инициализируйте базу данных:
```bash
npm run db:push
```

5. Создайте начальных пользователей:
```bash
npm run seed
```

### Запуск

**Разработка:**
```bash
npm run dev
```

**Продакшн:**
```bash
npm run build
npm start
```

**Тестирование:**
```bash
npm test
```

Сервер будет доступен по адресу: `http://localhost:3000`

## 🔧 Доступные команды

- `npm run dev` - Запуск в режиме разработки с hot reload
- `npm run build` - Сборка проекта
- `npm start` - Запуск продакшн версии
- `npm test` - Запуск тестов
- `npm run test:watch` - Запуск тестов в режиме наблюдения
- `npm run seed` - Заполнение базы данных начальными данными
- `npm run db:generate` - Генерация Prisma client
- `npm run db:push` - Применение схемы базы данных
- `npm run db:reset` - Сброс базы данных

## 📱 Тестирование API

### С использованием curl (Linux/Mac)

**Регистрация пользователя:**
```bash
curl -X POST http://localhost:3000/api/users/register \\
  -H "Content-Type: application/json" \\
  -d '{
    "fullName": "Тест Пользователь",
    "dateOfBirth": "1995-03-20",
    "email": "test@example.com",
    "password": "Password123"
  }'
```

**Авторизация:**
```bash
curl -X POST http://localhost:3000/api/users/login \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### С использованием PowerShell (Windows)

**Регистрация пользователя:**
```powershell
$body = @{
  fullName = "Тест Пользователь"
  dateOfBirth = "1995-03-20"
  email = "test@example.com"
  password = "Password123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/users/register" -Method POST -Body $body -ContentType "application/json"
```

**Авторизация:**
```powershell
$loginBody = @{
  email = "admin@example.com"
  password = "admin123"
} | ConvertTo-Json

$result = Invoke-RestMethod -Uri "http://localhost:3000/api/users/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $result.data.token
```

## 🔐 Безопасность

- **JWT токены** с временем жизни 24 часа
- **Хеширование паролей** с помощью bcrypt (12 раундов)
- **Валидация входных данных** на всех endpoints
- **CORS** настроен для безопасности
- **Helmet** для установки заголовков безопасности
- **Авторизация на основе ролей** (RBAC)

## 📝 Валидация данных

### Пароли должны содержать:
- Минимум 6 символов
- Минимум одну строчную букву
- Минимум одну заглавную букву  
- Минимум одну цифру

### Email адреса:
- Должны соответствовать стандартному формату email
- Преобразуются в нижний регистр при сохранении

### Даты:
- Должны быть в формате YYYY-MM-DD
- Проверяются на корректность

## 🗂️ База данных

Используется SQLite для простоты развертывания. Для продакшна можно легко переключиться на PostgreSQL, MySQL или другие СУБД, поддерживаемые Prisma.

**Схема базы данных:**
```prisma
model User {
  id          String     @id @default(cuid())
  fullName    String
  dateOfBirth DateTime
  email       String     @unique
  password    String
  role        UserRole   @default(USER)
  status      UserStatus @default(ACTIVE)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

enum UserRole {
  ADMIN
  USER
}

enum UserStatus {
  ACTIVE
  INACTIVE
}
```

## 📊 Логирование

В режиме разработки выводятся:
- HTTP запросы с временными метками
- SQL запросы Prisma
- Ошибки с полным stack trace

В продакшне логируются только ошибки.

## 🧪 Тестирование

Проект включает unit тесты для:
- Утилит аутентификации (хеширование, JWT)
- Утилит валидации
- Проверки формата данных

Для запуска тестов:
```bash
npm test
```

## 🚀 Развертывание

### Docker (опционально)

Можно создать Dockerfile для контейнеризации:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Переменные окружения для продакшна

```env
NODE_ENV=production
DATABASE_URL="postgresql://user:password@host:port/database"
JWT_SECRET="очень-длинный-случайный-ключ-для-продакшна"
PORT=3000
```