# MoldMasters API 🛠️🇲🇩

Backend platform for the MoldMasters marketplace, connecting service professionals and clients in Moldova.

---

## 📖 Description

**MoldMasters API** is a high-performance system built with NestJS. It follows **S.O.L.I.D** principles and utilizes the **Coordinator** pattern to maintain a clean and scalable architecture.

### 🚀 Tech Stack
- **Framework:** NestJS (Node.js 22)
- **ORM:** Prisma
- **Database:** PostgreSQL
- **Caching:** Redis (with specialized CacheService)
- **Task Queues:** Bull (Redis-based)
- **Real-time:** Socket.io (Websockets)
- **Security:** JWT (Access/Refresh Tokens), Passport, Helmet, Rate Limiting
- **Logging:** Winston (with Daily Rotation)
- **API Docs:** Swagger (OpenAPI 3.0)

### 🏗 Architecture
The system is decomposed to ensure **Single Responsibility Principle (SRP)**:
- **Query Services:** Optimized for read-only operations and data fetching.
- **Action Services:** Focused on state mutations and complex business logic.
- **Service Coordinators:** Orchestrate calls between specialized sub-services.
- **Event-Driven:** Uses `EventEmitter2` for decoupled communication between modules (resolving circular dependencies).

---

## 🛠 Setup and Execution

### 🐳 Via Docker (Recommended)
1. Ensure Docker and Docker Compose are installed.
2. Initialize environment variables:
   ```bash
   cp .env.example .env
   ```
3. Boot up the environment (from project root):
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```
   Or from backend: `npm run docker:dev:up`

### 💻 Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Generate Prisma client:
   ```bash
   npx prisma generate
   ```
3. Start in watch mode:
   ```bash
   npm run start:dev
   ```

---

## 📂 Module Map

| Module | Description |
| :--- | :--- |
| `Users` | User management, identity verification, and profile handling. |
| `Masters` | Professional catalog, discovery, filters, and portfolio management. |
| `Leads` | The core matching system between clients and service providers. |
| `Notifications` | Multichannel alerts (SMS, Telegram, Email, WebSockets). |
| `Websocket` | Real-time signaling and live status updates. |
| `Analytics` | Performance tracking, conversion metrics, and system stats. |
| `Recommendations` | Behavior-based suggestion engine. |

---

## 📜 License
Private / MoldMasters Team © 2026
