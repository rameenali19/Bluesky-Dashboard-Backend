import { Jetstream, type CursorStore, websocketTransport } from '@bsky/jetstream';
import batchProcessor from '../batchProcessor/batchProcessor.js';
import IngestionStateRepository from '../repositories/ingestionStateRepository.js';
import { FLUSH_INTERVAL, BATCH_SIZE } from '../constants/ingestion.js';
import logger from '../config/logger.js';
import type { AppContext } from '../types/appContext.js';
import type { Dependencies } from '../types/dependencies.js';

const eventArr: any[] = [];
const ingestionStateRepository = new IngestionStateRepository();

export async function IngestionService(appContext: AppContext, dependencies: Dependencies) {

  const jetstreamURL = process.env.JETSTREAM_URL;

  if (!jetstreamURL) {
    throw new Error('JETSTREAM_URL is not configured');
  }

  const jetstream = new Jetstream(jetstreamURL);
  const abortController = new AbortController();

  let sequence: number | undefined = await ingestionStateRepository.getCursor(appContext);
  let insertionPromise: Promise<boolean> | null = null;
  let stopping = false;
  let stopPromise: Promise<void> | null = null;

  const cursor: CursorStore = {
    load: async () => sequence,
    save: async (seq: number) => {
      sequence = seq;
    },
  };

  async function insert(max: number): Promise<boolean> {

    if (insertionPromise) {
      return insertionPromise;
    }

    if (eventArr.length === 0) {
      return true;
    }

    const batch = eventArr.splice(0, Math.min(max, eventArr.length));

    let currentPromise: Promise<boolean>;

    currentPromise = batchProcessor(batch, appContext, dependencies)
      .then(() => true)
      .catch((error) => {
        logger.error(
          { err: error, batchSize: batch.length },
          'Batch insertion failed'
        );

        eventArr.unshift(...batch);
        return false;
      })
      .finally(() => {
        if (insertionPromise === currentPromise) {
          insertionPromise = null;
        }
      });

    insertionPromise = currentPromise;
    return currentPromise;
  }

  const flushInterval = setInterval(() => {
    void insert(BATCH_SIZE);
  }, FLUSH_INTERVAL);

  const stream = (async () => {

    for await (const evt of jetstream.live({

      collections: [
        'app.bsky.feed.post',
        'app.bsky.feed.like',
        'app.bsky.feed.repost'
      ],

      kinds: ['commit'],
      cursor,
      signal: abortController.signal,

      liveTransport: websocketTransport({
        idleTimeoutMs: 60_000,

        onReconnect: (err: Error, { attempt }: { attempt: number }) => {
          logger.warn(
            { err, attempt },
            'Jetstream reconnecting'
          );
        },

        shouldReconnect: (err: Error, { attempt }: { attempt: number }) =>
          attempt < 20,
      }),

    })) {

      if (stopping) break;

      if (evt.kind !== 'commit') continue;

      eventArr.push(evt);

      if (eventArr.length >= BATCH_SIZE) {
        void insert(BATCH_SIZE);
      }
    }

  })();

  async function stop(): Promise<void> {

    if (stopPromise) {
      return stopPromise;
    }

    stopPromise = (async () => {

      stopping = true;
      clearInterval(flushInterval);
      abortController.abort();

      let streamError: unknown;

      try {
        await stream;
      }
      catch (error) {
        streamError = error;
      }

      if (insertionPromise) {
        await insertionPromise;
      }

      while (eventArr.length > 0) {
        const successful = await insert(BATCH_SIZE);

        if (!successful) {
          throw new Error('Could not flush remaining ingestion events');
        }
      }

      if (streamError) {
        throw streamError;
      }

    })();

    return stopPromise;
  }

  return {
    stop,
    done: stream
  };
}
