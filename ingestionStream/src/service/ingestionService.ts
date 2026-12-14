import { Jetstream, type CursorStore } from '@bsky/jetstream'
import batchProcessor from '../batchProcessor/batchProcessor.js';
import cursorHandler from '../postgresHandlers/cursorHandler.js';
import { FLUSH_INTERVAL, BATCH_SIZE } from '../constants/ingestion.js';

const eventArr: any[] = [];

export async function ingestionService() {

  const jetstreamURL = process.env.JETSTREAM_URL;

  const jetstream = new Jetstream(jetstreamURL);

  let isInserting = false;
  let sequence: number | undefined;
  sequence = await cursorHandler();

  const cursor: CursorStore = {
    load: async () => sequence,   // number | undefined
    save: async (seq: number) => { sequence = seq },
  }

  async function insert(max: number) {
    if (isInserting || eventArr.length === 0) return;
    isInserting = true;
    const batch = eventArr.splice(0, Math.min(max, eventArr.length));

    batchProcessor(batch)
      .catch((error) => {
        console.log("Insertion failed: ", error);
        eventArr.unshift(...batch);
      })
      .finally(() => {
        isInserting = false;
      })
  }

  setInterval(() => {
    insert(BATCH_SIZE);
  }, FLUSH_INTERVAL);

  for await (const evt of jetstream.live({
    collections: ['app.bsky.feed.post', 'app.bsky.feed.like', 'app.bsky.feed.repost'],
    kinds: ['commit'], cursor,
  })) {

    if (evt.kind !== 'commit') continue;

    eventArr.push(evt);

    const length = eventArr.length;

    if (length >= BATCH_SIZE) {
      insert(BATCH_SIZE);
    }
  }
}