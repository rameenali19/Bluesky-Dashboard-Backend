export const MAX_ATTEMPTS = 3 as const;
export const RETRY_DELAY_MS = 1_000 as const;

export const BATCH_SIZE = 1_000 as const;
export const QUEUE_TIMEOUT_MIN = 5 as const;

export const WORKER_CONCURRENCY = 1 as const;
export const SCHEDULE_CRON = "*/2 * * * *" as const;

export const BACKOFF_TYPE = "exponential" as const;