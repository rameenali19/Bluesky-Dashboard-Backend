# Bluesky Dashboard — Backend

A real-time analytics backend that collects public activity from Bluesky, processes and synchronizes the data across databases, and provides analytics through a dashboard API.

## 1. Project Overview

Social media platforms generate a continuous stream of data: posts, likes, reposts, and other interactions. Analyzing this activity requires more than simply collecting records and displaying them.

The **Bluesky Dashboard** is designed to collect live public activity from Bluesky and transform it into structured, queryable analytics.

Instead of making dashboard requests process large amounts of raw social media data every time, the system separates data ingestion, synchronization, and analytics delivery into independent services.

The backend uses a three-service architecture:

1. **Ingestion Stream** — Collects live events from Bluesky Jetstream and stores them in PostgreSQL.
2. **CDC (Change Data Capture)** — Synchronizes data from PostgreSQL to MongoDB using background workers.
3. **Dashboard API** — Serves processed analytics and statistics to the frontend.

The project uses PostgreSQL as its primary data store and MongoDB as its analytics database, with Redis supporting background job processing and caching.

## 2. System Architecture

The backend is divided into three independently running services, each responsible for a specific part of the data pipeline.

### Architecture Diagram

```mermaid
flowchart TD
    A["Bluesky Platform"] --> B["Bluesky Jetstream"]

    subgraph Backend["Bluesky Dashboard Backend"]
        subgraph Ingestion["1. Ingestion Stream"]
            C["Jetstream WebSocket Connection"]
            D["Event Processing"]
            E["Batching and Validation"]
            C --> D --> E
        end

        subgraph Storage["Primary Database"]
            F[("PostgreSQL")]
        end

        subgraph CDC["2. Change Data Capture"]
            G["Sync Scheduler"]
            H["BullMQ Queue"]
            I["CDC Workers"]
            G --> H --> I
        end

        subgraph Analytics["Analytics Database"]
            J[("MongoDB")]
        end

        subgraph API["3. Dashboard API"]
            K["Hono API"]
            L["Analytics Queries"]
            M["Redis Cache"]
            K --> L
            L <--> M
        end
    end

    B --> C
    E --> F
    F --> G
    I <--> F
    I --> J
    J --> L
    H <--> R[("Redis")]
    K <--> R

    L --> N["Dashboard Response"]
    N --> O["Bluesky Dashboard Frontend"]

    style Backend fill:#f5f5f5,stroke:#777
```

### Data Flow

The system follows this sequence:

1. **Data Collection:** Bluesky Jetstream provides a live WebSocket stream of public repository events.
2. **Ingestion:** The Ingestion Stream processes relevant events, including posts, likes, and reposts.
3. **Primary Storage:** Processed records are stored in PostgreSQL, which acts as the source of truth.
4. **Change Synchronization:** The CDC service identifies records that need synchronization and processes them through background jobs.
5. **Analytics Storage:** CDC workers write the synchronized data into MongoDB, where it is organized for analytics queries.
6. **API Delivery:** The Dashboard API retrieves analytics from MongoDB and uses Redis for caching and background-job infrastructure.
7. **Visualization:** The API returns structured responses to the frontend, which displays the dashboard statistics.

## 3. Backend Services

### 3.1 Ingestion Stream

**Directory:** `injestionStream/`

The Ingestion Stream is responsible for collecting live data from Bluesky.

It connects to the Bluesky Jetstream WebSocket endpoint:

`https://jetstream.us-east.bsky.network`

It listens for relevant events, including:

- Post creation
- Likes
- Reposts

Its responsibilities include:

- Maintaining the Jetstream WebSocket connection.
- Processing incoming events.
- Extracting and organizing relevant data.
- Writing records to PostgreSQL in batches.
- Tracking the ingestion cursor and synchronization state.
- Handling reconnection and retry logic.
- Managing graceful shutdown and database disconnection.

**Batch Processing:** Events are buffered before being written to PostgreSQL. The ingestion service flushes its buffer when it reaches 500 events or when two minutes have passed.

The cursor is saved only after a successful batch write, helping prevent the ingestion process from advancing past data that has not been persisted.

The ingestion service is designed to operate independently of CDC, so a synchronization failure does not need to stop data collection.

### 3.2 Change Data Capture (CDC)

**Directory:** `cdc/`

The CDC service is responsible for synchronizing data between PostgreSQL and MongoDB.

PostgreSQL is the primary source of truth, while MongoDB stores data in a structure optimized for dashboard analytics.

The CDC service:

- Identifies PostgreSQL records that need synchronization.
- Processes synchronization jobs in the background.
- Uses BullMQ to manage and distribute jobs.
- Uses workers to process synchronization tasks.
- Writes or updates corresponding MongoDB documents.
- Tracks synchronization status to avoid repeatedly processing completed records.
- Uses database transactions to maintain consistency during synchronization.

**Why CDC?**

Without a separate synchronization process, the dashboard would need to query and process the primary PostgreSQL data directly.

As the amount of collected data grows, this can make analytical queries more expensive and affect the performance of the primary database.

CDC separates the operational data pipeline from the analytics workload. PostgreSQL continues to serve as the source of truth, while MongoDB provides a separate data store for dashboard queries.

### 3.3 Dashboard API

**Directory:** `dashboardApi/`

The Dashboard API acts as the communication layer between the backend databases and the frontend.

It is built using Hono and provides endpoints for retrieving dashboard analytics.

Its responsibilities include:

- Exposing dashboard API endpoints.
- Retrieving analytical data from MongoDB.
- Accessing PostgreSQL synchronization information where required.
- Caching frequently requested results using Redis.
- Providing structured API responses.
- Handling errors and logging API activity.

The dashboard provides information such as:

- Total posts and platform activity.
- Current and previous hour activity.
- Trending keywords.
- Trending hashtags.
- Top posts.
- MongoDB document counts.
- Unsynchronized PostgreSQL records.
- Last processed ingestion sequence.
- BullMQ queue and worker status.

## 4. Database Architecture

The project uses two databases because operational data storage and analytical querying have different requirements.

### PostgreSQL — Primary Database

PostgreSQL stores the collected source data and maintains the primary record of ingestion and synchronization state.

The relational data model includes:

| Table | Responsibility |
|---|---|
| `users` | Stores user-related information. |
| `posts` | Stores collected post records. |
| `interactions` | Stores likes and repost-related records. |
| `jetstream_events` | Stores ingestion event information. |
| `sync_state` | Tracks ingestion and synchronization state. |

PostgreSQL acts as the source of truth for the data pipeline.

### MongoDB — Analytics Database

MongoDB stores synchronized data in collections designed for dashboard queries.

| Collection | Responsibility |
|---|---|
| `dashboard_stats` | Stores aggregated dashboard statistics. |
| `trending_keywords` | Stores trending keywords. |
| `trending_hashtags` | Stores trending hashtags. |
| `posts` | Stores post documents for analytics and display. |
| `activity_per_minute` | Stores activity aggregated by minute. |

The MongoDB `posts` collection uses the post URI as its document identifier.

### Why Two Databases?

The databases serve different purposes:

| PostgreSQL | MongoDB |
|---|---|
| Primary source of truth | Analytics-oriented data store |
| Stores structured source records | Stores dashboard-ready documents |
| Maintains ingestion and sync state | Supports analytical queries |
| Used by ingestion and CDC | Used primarily by the Dashboard API |

This separation helps prevent analytical workloads from unnecessarily competing with the primary ingestion workload.

## 5. Redis and Background Processing

Redis supports two important parts of the backend:

**1. BullMQ Job Processing**

The CDC service uses BullMQ to manage background synchronization jobs.

- Queues synchronization tasks.
- Schedules recurring jobs.
- Distributes work to workers.
- Tracks job processing status.

**2. API Caching**

The Dashboard API uses Redis to cache frequently requested data.

This reduces repeated database queries and improves response times for commonly accessed dashboard information.

## 6. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Type-safe backend development |
| Bluesky Jetstream | Live social media event stream |
| PostgreSQL | Primary relational database |
| MongoDB | Analytics database |
| Redis | Caching and job infrastructure |
| BullMQ | Background job processing |
| Hono | Dashboard API framework |
| ioredis | Redis client |
| Docker | Local infrastructure and containerization |
| Railway | Backend service deployment |
| Pino | Structured logging |

## 7. Project Structure

```text
Bluesky-Dashboard-Backend/
│
├── injestionStream/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── cdc/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── dashboardApi/
│   ├── src/
│   ├── package.json
│   └── ...
│
└── README.md
```

Each service has its own dependencies, configuration, environment variables, and execution lifecycle.

This structure allows the three services to be developed, executed, and deployed independently.

## 8. Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- Docker Desktop
- PostgreSQL
- MongoDB configured as a replica set
- Redis

The local infrastructure uses PostgreSQL, MongoDB, and Redis through Docker. MongoDB requires replica-set configuration to support the project's transaction-based synchronization.

### Environment Variables

Configure the required environment variables for each service.

The backend uses connection settings such as:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `MONGODB_URI` | MongoDB connection string |
| `REDIS_URL` | Redis connection string |
| `MONGO_REPLICA_KEY` | MongoDB replica-set authentication key, where required |

Additional service-specific variables may be required. Keep credentials in environment files and never commit actual secrets.

### Install Dependencies

Install dependencies separately for each service:

```bash
cd injestionStream
npm install

cd ../cdc
npm install

cd ../dashboardApi
npm install
```

### Run the Services

Start the infrastructure and configure the environment variables before running the backend services.

Run each service in its own terminal:

**Ingestion Stream**

```bash
cd injestionStream
npm run dev
```

**CDC**

```bash
cd cdc
npm run dev
```

**Dashboard API**

```bash
cd dashboardApi
npm run dev
```

## 9. Deployment

The backend services are deployed independently on Railway.

Each service has its own deployment root:

| Service | Railway Root Directory |
|---|---|
| Ingestion Stream | `/injestionStream` |
| CDC | `/cdc` |
| Dashboard API | `/dashboardApi` |

This allows each service to be managed and deployed independently while remaining part of the same backend system.

## 10. Frontend

The frontend is maintained in a separate repository:

**Bluesky Dashboard Frontend**

It communicates with the Dashboard API to retrieve and display analytics.

The frontend is built using SvelteKit.

## 11. Key Design Decisions

- **Separation of responsibilities:** Data ingestion, synchronization, and API delivery are handled by three independent backend services.
- **PostgreSQL as the source of truth:** Original collected data remains in the primary relational database.
- **Separate analytics storage:** MongoDB provides a dedicated store for dashboard-oriented data.
- **Asynchronous synchronization:** BullMQ allows CDC work to run in the background instead of blocking ingestion.
- **Redis caching:** Frequently requested dashboard data can be served without repeatedly querying the databases.
- **Independent deployment:** Each backend service can be deployed and maintained separately.

---

## Project Goal

The goal of this project is to demonstrate how a real-time data-processing and analytics system can be designed using multiple backend services, separate databases, change data capture, background processing, and API-based data delivery.

Rather than treating the database as simply a place to store and retrieve records, this project explores how databases and backend services work together in a larger data-processing architecture.
