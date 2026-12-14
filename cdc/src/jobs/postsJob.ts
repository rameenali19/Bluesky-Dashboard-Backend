import postsQueue from "../queues/postsQueue.js";
import { MAX_ATTEMPTS, RETRY_DELAY_MS } from "../constants/cdc.js";

async function postsJob() {

  const job = await postsQueue.add('postSignal',
    {
      type: "syncPosts"
    },
    {
      jobId: "post-syncing",
      attempts: MAX_ATTEMPTS,
      backoff: {
        type: "exponential",
        delay: RETRY_DELAY_MS
      },
      removeOnComplete: true,
      removeOnFail: true
    })
}

export default postsJob;