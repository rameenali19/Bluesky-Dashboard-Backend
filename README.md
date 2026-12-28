# Bluesky Dashboard Backend

A real-time analytics backend that collects public activity from Bluesky, stores raw data in PostgreSQL, synchronizes analytical data into MongoDB through Change Data Capture (CDC), and provides dashboard statistics through a REST API.

## Project Overview

The project processes Bluesky activity using a multi-service backend architecture.

Instead of querying millions of raw records every time the dashboard needs statistics, the system separates data ingestion, synchronization, and analytical queries.

It uses:

- **PostgreSQL** as the primary database and source of truth.
- **MongoDB** to store processed analytical data.
- **Redis and BullMQ** to manage background synchronization jobs.
- **Hono** to expose dashboard data through REST APIs.

## System Architecture

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 15, 'rankSpacing': 20}, 'themeVariables': {'fontSize': '12px'}}}%%
flowchart TD
    A["Bluesky Platform"] --> B["Jetstream"]
    B --> C["Ingestion Stream"]
    C --> D[("PostgreSQL")]
    D --> E["Change Data Capture"]
    E --> F[("MongoDB")]
    F --> G["Dashboard API"]
    G --> H["Dashboard Frontend"]
    E <--> I["BullMQ"]
    G <--> J[("Redis")]
```

## Architecture Components

### 1. Ingestion Stream

The ingestion service connects to the Bluesky Jetstream firehose and consumes public events, including:

- Posts
- Likes
- Reposts

It processes incoming events and writes them into PostgreSQL in batches.

**Key responsibilities:**

- Connect to Bluesky Jetstream.
- Process incoming events.
- Buffer events before database insertion.
- Flush batches after reaching 500 events or a two-minute interval.
- Persist the Jetstream cursor only after a successful batch.
- Handle reconnections and retries.
- Gracefully flush pending events during shutdown.

### 2. PostgreSQL — Primary Database

PostgreSQL acts as the source of truth for the ingested data.

It stores the original records before they are synchronized into the analytical database.

**Main tables:**

| Table | Purpose |
|---|---|
| `users` | Stores user information. |
| `posts` | Stores post records. |
| `interactions` | Stores likes and reposts. |
| `jetstream_events` | Stores ingested Jetstream events. |
| `sync_state` | Tracks synchronization progress. |

### 3. Change Data Capture (CDC)

The CDC service synchronizes data from PostgreSQL into MongoDB.

Rather than making the dashboard query and aggregate large volumes of raw PostgreSQL records repeatedly, CDC processes the data and maintains analytical collections in MongoDB.

**Key responsibilities:**

- Identify records requiring synchronization.
- Process synchronization jobs.
- Transform relational data into analytical documents.
- Update MongoDB collections.
- Track synchronization status in PostgreSQL.
- Use database transactions to maintain consistency.

**BullMQ and Redis** manage background jobs and scheduling for the CDC process.

### 4. MongoDB — Analytics Database

MongoDB stores processed data in a structure optimized for dashboard queries.

**Main collections:**

| Collection | Purpose |
|---|---|
| `dashboard_stats` | Overall dashboard statistics. |
| `trending_keywords` | Trending keywords. |
| `trending_hashtags` | Trending hashtags. |
| `posts` | Post documents, identified by post URI. |
| `activity_per_minute` | Activity aggregated by minute. |

This separation reduces the need to repeatedly perform expensive analytical aggregations on the primary PostgreSQL database.

### 5. Dashboard API

The Dashboard API is built with Hono and exposes REST endpoints consumed by the frontend.

It retrieves analytical information from MongoDB and operational information from PostgreSQL where required.

**Key responsibilities:**

- Provide dashboard statistics.
- Retrieve trending keywords and hashtags.
- Fetch top posts.
- Return database synchronization information.
- Expose ingestion and CDC status.
- Cache frequently requested data using Redis.
- Handle errors and structured logging.

## Dashboard Features

The backend provides data for displaying:

- Total posts and interactions.
- Current and previous hour activity.
- Trending keywords and hashtags.
- Top posts.
- MongoDB document counts.
- Unsynchronized PostgreSQL records.
- Last processed Jetstream sequence.
- BullMQ job and queue status.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Type-safe development |
| Bluesky Jetstream | Real-time event stream |
| PostgreSQL | Primary relational database |
| MongoDB | Analytical database |
| Redis | Caching and job management |
| BullMQ | Background job processing |
| Hono | Dashboard REST API |
| ioredis | Redis client |
| Pino | Structured logging |
| Docker | Local database and service environment |

## Project Structure

The backend is organized into three independent services:

```text
backend/
├── injestionStream/
│   └── ...
│
├── cdc/
│   └── ...
│
└── dashboardApi/
    └── ...
```

| Service | Responsibility |
|---|---|
| `injestionStream` | Collects Bluesky events and stores them in PostgreSQL. |
| `cdc` | Synchronizes PostgreSQL data into MongoDB. |
| `dashboardApi` | Provides dashboard data through REST APIs. |

## Data Flow

1. Bluesky publishes public events through Jetstream.
2. The ingestion service consumes and stores these events in PostgreSQL.
3. The CDC service identifies data that needs synchronization.
4. BullMQ manages background synchronization jobs.
5. CDC processes the records and updates MongoDB analytical collections.
6. The Dashboard API retrieves the processed data.
7. The frontend displays the analytics through the dashboard.

## Frontend

The dashboard frontend is maintained in a separate repository and communicates with the Dashboard API.

**Frontend Repository:** [Bluesky Dashboard Frontend](https://github.com/rameenali19/Bluesky-Dashboard-Frontend)

## Project Goal

The goal of this project is to demonstrate how real-time data ingestion, relational storage, Change Data Capture, analytical databases, background processing, and caching can work together in a scalable backend architecture.
