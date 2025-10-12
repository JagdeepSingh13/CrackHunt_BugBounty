# CrackHunt Backend

A clean, well-structured Node.js backend for the CrackHunt gaming platform. This backend provides authentication, user management, game progress tracking, and leaderboard functionality.

## Features

- **User Authentication**: Registration, login, logout with JWT tokens
- **Game Progress Tracking**: Score updates, level completion tracking
- **Leaderboard System**: Rankings based on user scores
- **Clean Architecture**: Well-organized code with proper separation of concerns
- **Error Handling**: Comprehensive error handling and validation
- **Database Integration**: PostgreSQL with Prisma ORM
- **Security**: Password hashing, JWT authentication, CORS protection

## Project Structure

```
clean Backend/
├── controllers/          # Business logic controllers
│   ├── authController.js
│   └── userController.js
├── routes/              # API route definitions
│   ├── authRoutes.js
│   └── userRoutes.js
├── middleware/           # Custom middleware
│   ├── authMiddleware.js
│   └── errorHandler.js
├── lib/                 # Utility libraries
│   ├── db.js
│   └── seed.js
├── prisma/              # Database schema
│   └── schema.prisma
├── config/              # Configuration files
├── index.js             # Main server file
├── package.json         # Dependencies and scripts
├── env.example          # Environment variables template
└── README.md           # This file
```

## Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

### 1. Clone and Install Dependencies

```bash
cd "clean Backend"
npm install
```

### 2. Environment Setup

```bash
# Copy the environment template
cp env.example .env

# Edit .env with your actual values
# Make sure to set:
# - DATABASE_URL (your PostgreSQL connection string)
# - JWT_SECRET (a long, random secret key)
# - JWT_REFRESH_SECRET (a different long, random secret key)
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed the database with initial levels
npm run db:seed
```

### 4. Start the Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:8000` (or the PORT specified in your .env file).

## API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/register` | Register a new user | Public |
| POST | `/login` | Login user | Public |
| POST | `/logout` | Logout user | Private |
| POST | `/refresh` | Refresh access token | Public |

### User Routes (`/api/user`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/update-score` | Update user score for completed level | Private |
| GET | `/progress` | Get user progress and statistics | Private |
| GET | `/leaderboard` | Get leaderboard with rankings | Private |
| GET | `/levels` | Get all available levels | Public |

## API Usage Examples

### Register User

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "player1",
    "email": "player1@example.com",
    "password": "password123",
    "name": "Player One"
  }'
```

### Login User

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "player1@example.com",
    "password": "password123"
  }'
```

### Update Score

```bash
curl -X POST http://localhost:8000/api/user/update-score \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "level_completed": "level-1",
    "completion_time": 45000
  }'
```

### Get Leaderboard

```bash
curl -X GET http://localhost:8000/api/user/leaderboard \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Database Schema

### User Model
- `id`: Unique identifier
- `username`: Unique username
- `email`: Unique email address
- `password`: Hashed password
- `name`: Display name
- `refreshToken`: JWT refresh token
- `createdAt`, `updatedAt`: Timestamps

### Level Model
- `id`: Unique identifier
- `name`: Level name
- `levelNumber`: Sequential level number
- `description`: Level description
- `difficulty`: Difficulty level (easy/medium/hard)
- `createdAt`, `updatedAt`: Timestamps

### UserLevelProgress Model
- `id`: Unique identifier
- `userId`: Reference to User
- `levelId`: Reference to Level
- `completedTime`: Calculated score
- `isCompleted`: Completion status
- `attempts`: Number of attempts
- `bestTime`: Best completion time
- `createdAt`, `updatedAt`: Timestamps

## Security Features

- **Password Hashing**: Using bcrypt with salt rounds
- **JWT Authentication**: Access and refresh token system
- **CORS Protection**: Configured for specific origins
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Secure error responses without sensitive data

## Deployment

### Environment Variables for Production

```bash
NODE_ENV=production
PORT=5000
DATABASE_URL=your-production-database-url
JWT_SECRET=your-production-jwt-secret
JWT_REFRESH_SECRET=your-production-refresh-secret
```

### Docker Deployment (Optional)

Create a `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
EXPOSE 5000
CMD ["npm", "start"]
```

## Testing

```bash
# Run database seeding
npm run db:seed

# Open Prisma Studio for database management
npm run db:studio
```

## Scripts

- `npm start`: Start production server
- `npm run dev`: Start development server with auto-restart
- `npm run db:generate`: Generate Prisma client
- `npm run db:push`: Push schema changes to database
- `npm run db:seed`: Seed database with initial data
- `npm run db:studio`: Open Prisma Studio

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions, please create an issue in the repository or contact the development team.

---

**Happy Gaming!**
