import type { PostArr } from '../types/jetstreamRecords.js';
import type { UserArr } from '../types/jetstreamRecords.js';
import type { InteractionArr } from '../types/jetstreamRecords.js';
import type { HistoryArr } from '../types/jetstreamRecords.js';
import type { DeleteArr } from '../types/jetstreamRecords.js';
import postsHandler from '../postgresHandlers/postsHandler.js';
import userHandler from '../postgresHandlers/userHandler.js';
import syncStateHandler from '../postgresHandlers/syncStateHandler.js';
import jetstreamEventhandler from '../postgresHandlers/jetstream_eventsHandler.js';
import interactionsHandler from '../postgresHandlers/interactionsHandler.js';
import deleteEventHandler from '../postgresHandlers/deleteEventHandler.js';
import pRetry from 'p-retry';
import { MAX_RETRIES, RETRY_DELAY_MS, RETRY_FACTOR } from '../constants/ingestion.js';
import logger from '../config/logger.js';

async function batchProcessor(event: any[]) {

  const postArr: PostArr[] = [];
  const likeArr: InteractionArr[] = [];
  const repostArr: InteractionArr[] = [];
  const userArr: UserArr[] = [];
  const historyArr: HistoryArr[] = [];
  const deletePostArr: DeleteArr[] = [];
  const deleteLikeArr: DeleteArr[] = [];
  const deleteRepostArr: DeleteArr[] = [];
  const extraPostArr: PostArr[] = [];

  for (const evt of event) {
    try {

      if (evt.commit.operation === 'create' || evt.commit.operation === 'update') {

        const userData = {
          id: evt.did
        }
        userArr.push(userData);

        if (evt.commit.collection === 'app.bsky.feed.post') {
          const postData = {
            user_id: evt.did,
            post_uri: `at://${evt.did}/app.bsky.feed.post/${evt.commit.rkey}`,
            post_text: evt.commit.record.text,
            record_key: evt.commit.rkey,
            created_at: new Date(evt.commit.record.createdAt)
          }
          postArr.push(postData);
        }

        if (evt.commit.collection === 'app.bsky.feed.like' || evt.commit.collection === 'app.bsky.feed.repost') {
          const subjectUri = evt.commit.record.subject?.uri;
          if (!subjectUri) continue;
          const postId = evt.commit.record.subject.uri.split('/')[2];
          const postRecordKey = evt.commit.record.subject.uri.split('/')[4];
          const userData = {
            id: postId
          }
          userArr.push(userData);

          const postData = {
            user_id: postId,
            post_uri: evt.commit.record.subject.uri,
            post_text: null,
            record_key: postRecordKey,
            created_at: null
          }
          extraPostArr.push(postData);

          if (evt.commit.collection === 'app.bsky.feed.repost') {
            const repostData = {
              user_id: evt.did,
              target_post_uri: evt.commit.record.subject.uri,
              record_key: evt.commit.rkey,
              created_at: new Date(evt.commit.record.createdAt)
            }
            repostArr.push(repostData);
          }
          else if (evt.commit.collection === 'app.bsky.feed.like') {
            const likeData = {
              user_id: evt.did,
              target_post_uri: evt.commit.record.subject.uri,
              record_key: evt.commit.rkey,
              created_at: new Date(evt.commit.record.createdAt)
            }
            likeArr.push(likeData);
          }
        }
      }

      if (evt.commit.operation === 'delete') {

        const userData = {
          id: evt.did
        }
        userArr.push(userData);

        const deleteData = {
          user_id: evt.did,
          record_key: evt.commit.rkey
        }
        if (evt.commit.collection === 'app.bsky.feed.post') {
          deletePostArr.push(deleteData);
        }

        if (evt.commit.collection === 'app.bsky.feed.like') {
          deleteLikeArr.push(deleteData);
        }

        if (evt.commit.collection === 'app.bsky.feed.repost') {
          deleteRepostArr.push(deleteData);
        }
      }

      // const historyData = {
      //   user_id: evt.did,
      //   cursor: evt.seq,
      //   event_time: evt.time,
      //   event_type: 'commit',
      //   collection_name: evt.commit.collection,
      //   operation: evt.commit.operation,
      //   record_key: evt.commit.rkey,
      //   event_data: JSON.stringify(evt)
      // }
      // historyArr.push(historyData);
    }
    catch (error) {
      logger.error({ err: error }, "Error processing Jetstream event");
    }
  }


  const uniqueExtraPosts = new Map<string, PostArr>();

  for (const post of extraPostArr) {
    if (!uniqueExtraPosts.has(post.post_uri)) {
      uniqueExtraPosts.set(post.post_uri, post);
    }
  }

  let filteredArr = [...uniqueExtraPosts.values()];


  for (const post of postArr) {
    filteredArr = filteredArr.filter(
      (post1) => post1.post_uri !== post.post_uri
    )
  }

  const combinesArray = [...filteredArr, ...postArr];
  const uniquePost = new Map<string, PostArr>();

  for (const c of combinesArray) {
    const key = `${c.user_id}:${c.record_key}`
    uniquePost.set(key, c);
  }
  const finalPostArr = [...uniquePost.values()];


  if (userArr.length !== 0) {
    await pRetry(() => userHandler(userArr), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (finalPostArr.length !== 0) {
    await pRetry(() => postsHandler(finalPostArr), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (likeArr.length !== 0) {
    await pRetry(() => interactionsHandler(likeArr, 'like'), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (repostArr.length !== 0) {
    await pRetry(() => interactionsHandler(repostArr, 'repost'), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  // if (historyArr.length !== 0) {
  //   await pRetry(() => jetstreamEventhandler(historyArr), {
  //    retries: MAX_RETRIES,
  //    minTimeout: RETRY_DELAY_MS,
  //    factor: RETRY_FACTOR
  //   });
  // }

  if (deleteLikeArr.length !== 0) {
    await pRetry(() => deleteEventHandler(deleteLikeArr, 'like'), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (deleteRepostArr.length !== 0) {
    await pRetry(() => deleteEventHandler(deleteRepostArr, 'repost'), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (deletePostArr.length !== 0) {
    await pRetry(() => deleteEventHandler(deletePostArr, 'post'), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (event.length !== 0) {
    await pRetry(() => syncStateHandler(event[event.length - 1].seq), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

};

export default batchProcessor;