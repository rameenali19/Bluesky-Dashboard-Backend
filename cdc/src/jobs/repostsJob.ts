import repostsQueue from "../queues/repostsQueue.js";
import { MAX_ATTEMPTS, RETRY_DELAY_MS } from "../constants/cdc.js";

async function repostsJob() {

  const job = await repostsQueue.add('repostSignal',
    {
      type: "syncReposts"
    },
    {
      jobId: "repost-syncing",
      attempts: MAX_ATTEMPTS,
      backoff: {
        type: "exponential",
        delay: RETRY_DELAY_MS
      },
      removeOnComplete: true,
      removeOnFail: true
    })

}

export default repostsJob;