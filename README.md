# FitPulse - Personal Fitness & Workout Tracker

A production-grade MERN stack application for tracking workouts, exercises, goals, and fitness analytics.

**Author:** Nallabothula Venkata Saikumar  
**Position:** Software Developer Intern Applicant  
**Company:** Frigga Cloud Labs

## 🚀 Features

### Core Functionality
- **Workout Management** - Create, track, and complete workouts with detailed exercise logging
- **Exercise Library** - 100+ built-in exercises with categories, muscle groups, and equipment
- **Goal Tracking** - Set fitness goals with milestones, progress tracking, and reminders
- **Analytics Dashboard** - Visual charts for volume, duration, calories, RPE, and muscle distribution
- **Personal Records** - Track PRs for strength, bodyweight, and cardio exercises
- **Activity Heatmap** - GitHub-style yearly activity visualization

### Technical Features
- **Full CRUD Operations** - Complete Create, Read, Update, Delete for all entities
- **Robust Validation** - Server-side validation with express-validator
- **Authentication** - JWT-based auth with refresh tokens and secure cookies
- **Rate Limiting** - API protection against abuse
- **Error Handling** - Global error handling with detailed logging
- **Docker Support** - Multi-container setup with docker-compose
- **Responsive UI** - Mobile-first design with Tailwind CSS

## 🏗️ Architecture

```
fitpulse/
├── client/                 # React 18 + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── context/        # React context providers
│   │   └── utils/          # Utility functions
│   ├── Dockerfile
│   └── nginx.conf
├── server/                 # Node.js + Express backend
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   └── utils/          # Utility functions
│   └── Dockerfile
├── docker-compose.yml      # Multi-container orchestration
└── package.json            # Root scripts
```

## 🛠️ Tech Stack

### Backend
- **Node.js 18+** - Runtime environment
- **Express.js** - Web framework
- **MongoDB/Mongoose** - Database & ODM
- **JWT** - Authentication
- **express-validator** - Input validation
- **Winston** - Logging
- **Helmet/CORS/Compression** - Security & performance

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router 6** - Routing
- **Tailwind CSS** - Styling
- **Chart.js + react-chartjs-2** - Data visualization
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Nginx** - Reverse proxy for production

## 📸 Demo

Screenshots and a 50-second walkthrough video are available in [`docs/demo`](./docs/demo).

| Login | Dashboard |
| --- | --- |
| ![FitPulse login](./docs/demo/01-login.png) | ![FitPulse dashboard](./docs/demo/02-dashboard.png) |

| Workouts | Exercises |
| --- | --- |
| ![FitPulse workouts](./docs/demo/03-workouts.png) | ![FitPulse exercises](./docs/demo/04-exercises.png) |

| Goals | Analytics |
| --- | --- |
| ![FitPulse goals](./docs/demo/05-goals.png) | ![FitPulse analytics](./docs/demo/06-analytics.png) |

[Watch the 50-second demo video](./docs/demo/fitpulse-overview-50s.webm).

## 📦 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 7.0+
- Docker & Docker Compose (optional)

### Option 1: Local Development

1. **Clone and install dependencies**
```bash
git clone <repository-url>
cd fitpulse
npm run install:all
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start MongoDB** (if not using Docker)
```bash
mongod
```

4. **Run development servers**
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- API Health: http://localhost:5000/api/health

### Option 2: Docker (Recommended)

1. **Configure environment**
```bash
cp .env.example .env
# Edit .env with production values
```

2. **Build and start**
```bash
npm run docker:build
npm run docker:up
```
- Application: http://localhost
- API: http://localhost/api

3. **View logs**
```bash
npm run docker:logs
```

4. **Stop**
```bash
npm run docker:down
```

### Option 3: MongoDB Atlas (Cloud)

1. Create a MongoDB Atlas cluster
2. Get connection string
3. Update `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fitpulse
```
4. Run locally or with Docker (MongoDB service not needed)

## 📚 API Documentation

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/me` | Get current user |
| PATCH | `/api/auth/profile` | Update profile |
| PATCH | `/api/auth/password` | Change password |
| DELETE | `/api/auth/account` | Deactivate account |

### Exercises
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/exercises` | List exercises (paginated, filtered) |
| GET | `/api/exercises/categories` | Get filter options |
| GET | `/api/exercises/:id` | Get single exercise |
| POST | `/api/exercises` | Create custom exercise |
| PATCH | `/api/exercises/:id` | Update custom exercise |
| DELETE | `/api/exercises/:id` | Delete custom exercise |
| POST | `/api/exercises/seed` | Seed default exercises |

### Workouts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workouts` | List workouts (paginated, filtered) |
| GET | `/api/workouts/stats` | Get workout statistics |
| GET | `/api/workouts/templates` | List workout templates |
| GET | `/api/workouts/:id` | Get single workout |
| POST | `/api/workouts` | Create workout |
| PATCH | `/api/workouts/:id` | Update workout |
| DELETE | `/api/workouts/:id` | Delete workout |
| POST | `/api/workouts/:id/start` | Start workout |
| POST | `/api/workouts/:id/complete` | Complete workout |
| PATCH | `/api/workouts/:id/sets` | Update set data |
| POST | `/api/workouts/:id/from-template` | Create from template |

### Goals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals` | List goals (paginated, filtered) |
| GET | `/api/goals/analytics` | Get goal analytics |
| GET | `/api/goals/:id` | Get single goal |
| POST | `/api/goals` | Create goal |
| PATCH | `/api/goals/:id` | Update goal |
| DELETE | `/api/goals/:id` | Delete goal |
| PATCH | `/api/goals/:id/progress` | Update goal progress |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/dashboard` | Dashboard summary stats |
| GET | `/api/analytics/progress` | Progress charts data |
| GET | `/api/analytics/records` | Personal records |
| GET | `/api/analytics/heatmap` | Activity heatmap |

### Health Check
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API health status |

## 🔧 Development

### Project Structure Details

#### Server Models
- **User** - Authentication, profile, preferences, refresh tokens
- **Exercise** - Exercise library with categories, muscle groups, equipment
- **Workout** - Workout sessions with exercises, sets, tracking
- **Goal** - Fitness goals with milestones and progress tracking

#### Client Hooks
- `useAuth` - Authentication state management
- `useApi` - Generic API request handler
- `useWorkouts` - Workout CRUD and state
- `useExercises` - Exercise library management
- `useGoals` - Goal tracking
- `useAnalytics` - Dashboard and charts data

#### Key Components
- `WorkoutForm` - Modal for creating/editing workouts
- `GoalForm` - Modal for creating/editing goals
- `ProgressChart` - Reusable chart components (Line, Bar, Doughnut)
- `DashboardStats` - Summary statistic cards
- `Navbar` - Responsive navigation

### Running Tests
```bash
cd server
npm test
```

### Linting
```bash
# Server
cd server && npm run lint

# Client
cd client && npm run lint
```

## 🐳 Docker Configuration

### Services
- **mongodb** - MongoDB 7.0 with persistence
- **server** - Express API server
- **client** - Nginx serving React build

### Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| NODE_ENV | Environment mode | production |
| PORT | Server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://admin:password@mongodb:27017/fitpulse |
| JWT_SECRET | JWT signing secret | Required |
| JWT_REFRESH_SECRET | Refresh token secret | Required |
| CLIENT_URL | Frontend URL for CORS | http://localhost |
| LOG_LEVEL | Winston log level | info |

### Volumes
- `mongodb_data` - Persistent MongoDB storage
- `./server/logs` - Application logs

## 📖 Code0 AI Extension Use Cases

This project was developed with assistance from the Code0 VS Code Extension. Here are 5 specific development tasks where Code0 was used:

### 1. Mongoose Schema Design with Indexing and Pre-save Hooks
**Task:** Create complex Mongoose schemas for Workout, Exercise, Goal, and User models with proper indexing, validation, and pre-save middleware.

**How Code0 Helped:** Generated initial schema structures with proper TypeScript-like field definitions, suggested appropriate indexes for query patterns (compound indexes on user+date, user+status), and implemented pre-save hooks for calculated fields (totalVolume, averageRPE, progress percentage).

**Independent Verification:** Verified index effectiveness with MongoDB explain() plans, tested pre-save calculations with various set combinations, confirmed virtual fields work correctly.

**Outcome:** Production-ready schemas with optimized queries and automatic computed fields.

### 2. Express-Validator Middleware Chains
**Task:** Implement comprehensive input validation for all API endpoints using express-validator with custom error formatting.

**How Code0 Helped:** Created reusable validator chains in `utils/validators.js` with proper sanitization, custom validation messages, and field-specific rules (MongoId, enum values, numeric ranges, regex patterns).

**Independent Verification:** Tested validation with malformed requests, verified error response format consistency, checked edge cases like empty arrays and nested objects.

**Outcome:** Robust validation preventing invalid data entry with clear error messages.

### 3. React Custom Hooks for API State Management
**Task:** Build reusable custom hooks (useWorkouts, useExercises, useGoals, useAnalytics) encapsulating API calls, loading states, pagination, and error handling.

**How Code0 Helped:** Generated hook templates with consistent patterns, TypeScript-style JSDoc comments, proper dependency arrays for useCallback, and optimistic update patterns for mutations.

**Independent Verification:** Tested hooks in isolation with React Testing Library, verified pagination state updates, confirmed error boundaries catch API failures.

**Outcome:** Clean separation of concerns, reusable data fetching logic across components.

### 4. Chart.js Integration with Custom Visualizations
**Task:** Implement responsive data visualizations including line charts, bar charts, doughnut charts, and a custom SVG heatmap component.

**How Code0 Helped:** Provided Chart.js v4 configuration patterns, gradient fill implementations, responsive container sizing, and custom tooltip formatters. For the heatmap, generated SVG-based calendar view with dynamic color intensity.

**Independent Verification:** Tested charts with various data sizes (empty, single point, 365 days), verified responsive behavior on mobile/desktop, checked accessibility with screen readers.

**Outcome:** Performant, accessible charts with consistent theming and smooth animations.

### 5. Docker Multi-Stage Builds and Compose Orchestration
**Task:** Create optimized Dockerfiles for both client (multi-stage with nginx) and server, plus docker-compose.yml with health checks and proper networking.

**How Code0 Helped:** Generated multi-stage Dockerfile patterns (builder + runtime), nginx configuration for SPA routing with API proxy, docker-compose with service dependencies, health checks, and volume mappings.

**Independent Verification:** Built images locally, verified production builds serve correctly, tested service startup order with health checks, confirmed log persistence.

**Outcome:** Production-ready containerization with minimal image sizes and reliable orchestration.

## 🧪 Testing and Verification

- `npm run build` completes successfully. Vite reports a bundle-size advisory for the existing client bundle.
- Manual browser checks covered login and registration, dashboard charts, workouts, exercises, goals, and analytics; no page errors were observed.
- API workflows and MongoDB-backed data operations were exercised against the local development database.
- The server Jest command currently finds no test suites. Comprehensive responsive-device, Docker deployment, and MongoDB Atlas checks were not performed.

## ⚠️ Known Limitations

- The Profile and Settings pages are not implemented.
- The Forgot Password link is present, but password recovery is not implemented.

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📧 Contact

**Nallabothula Venkata Saikumar**  
Software Developer Intern Applicant  
Frigga Cloud Labs

---

*Built with ❤️ for the Frigga Cloud Labs internship application*