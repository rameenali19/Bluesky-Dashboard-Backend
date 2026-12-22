import type { PostArr, UserArr, InteractionArr, DeleteArr } from '../types/jetstreamRecords.js';
import PostsRepository from '../repositories/postsRepository.js';
import UsersRepository from '../repositories/usersRepository.js';
import InteractionsRepository from '../repositories/interactionsRepository.js';
import IngestionStateRepository from '../repositories/ingestionStateRepository.js';
import pRetry from 'p-retry';
import { MAX_RETRIES, RETRY_DELAY_MS, RETRY_FACTOR } from '../constants/ingestion.js';
import logger from '../config/logger.js';
import type { AppContext } from '../types/appContext.js';
import type { Dependencies } from '../types/dependencies.js';

async function batchProcessor(event: any[], appContext: AppContext, dependencies: Dependencies) {

  const postArr: PostArr[] = [];
  const likeArr: InteractionArr[] = [];
  const repostArr: InteractionArr[] = [];
  const userArr: UserArr[] = [];
  const deletePostArr: DeleteArr[] = [];
  const deleteLikeArr: DeleteArr[] = [];
  const deleteRepostArr: DeleteArr[] = [];
  const extraPostArr: PostArr[] = [];

  const ingestionStateRepository = dependencies.ingestionStateRepository;
  const interactionsRepository = dependencies.interactionsRepository;
  const postsRepository = dependencies.postsRepository;
  const usersRepository = dependencies.usersRepository;

  for (const evt of event) {
    try {

      if (
        evt.commit.operation === 'create' ||
        evt.commit.operation === 'update'
      ) {

        const userData = {
          id: evt.did
        };

        userArr.push(userData);

        if (evt.commit.collection === 'app.bsky.feed.post') {

          const postData = {
            user_id: evt.did,
            post_uri: `at://${evt.did}/app.bsky.feed.post/${evt.commit.rkey}`,
            post_text: evt.commit.record.text,
            record_key: evt.commit.rkey,
            created_at: new Date(evt.commit.record.createdAt)
          };

          postArr.push(postData);
        }

        if (
          evt.commit.collection === 'app.bsky.feed.like' ||
          evt.commit.collection === 'app.bsky.feed.repost'
        ) {

          const subjectUri = evt.commit.record.subject?.uri;

          if (!subjectUri) continue;

          const postId = subjectUri.split('/')[2];
          const postRecordKey = subjectUri.split('/')[4];

          const userData = {
            id: postId
          };

          userArr.push(userData);

          const postData = {
            user_id: postId,
            post_uri: subjectUri,
            post_text: null,
            record_key: postRecordKey,
            created_at: null
          };

          extraPostArr.push(postData);

          if (evt.commit.collection === 'app.bsky.feed.repost') {

            const repostData = {
              user_id: evt.did,
              target_post_uri: subjectUri,
              record_key: evt.commit.rkey,
              created_at: new Date(evt.commit.record.createdAt)
            };

            repostArr.push(repostData);

          } else if (evt.commit.collection === 'app.bsky.feed.like') {

            const likeData = {
              user_id: evt.did,
              target_post_uri: subjectUri,
              record_key: evt.commit.rkey,
              created_at: new Date(evt.commit.record.createdAt)
            };

            likeArr.push(likeData);
          }
        }
      }

      if (evt.commit.operation === 'delete') {

        const userData = {
          id: evt.did
        };

        userArr.push(userData);

        const deleteData = {
          user_id: evt.did,
          record_key: evt.commit.rkey
        };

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

    } catch (error) {
      logger.error(
        { err: error },
        'Error processing Jetstream event'
      );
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
    );
  }

  const combinesArray = [...filteredArr, ...postArr];

  const uniquePost = new Map<string, PostArr>();

  for (const c of combinesArray) {
    const key = `${c.user_id}:${c.record_key}`;
    uniquePost.set(key, c);
  }

  const finalPostArr = [...uniquePost.values()];


  if (userArr.length !== 0) {
    await pRetry(() => usersRepository.insertUsers(userArr, appContext), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (finalPostArr.length !== 0) {
    await pRetry(() => postsRepository.insertPosts(finalPostArr, appContext), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (likeArr.length !== 0) {
    await pRetry(() => interactionsRepository.insertInteractions(likeArr, 'like', appContext), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (repostArr.length !== 0) {
    await pRetry(() => interactionsRepository.insertInteractions(repostArr, 'repost', appContext), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (deleteLikeArr.length !== 0) {
    await pRetry(() => interactionsRepository.deleteInteractions(deleteLikeArr, 'like', appContext), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (deleteRepostArr.length !== 0) {
    await pRetry(() => interactionsRepository.deleteInteractions(deleteRepostArr, 'repost', appContext), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (deletePostArr.length !== 0) {
    await pRetry(() => postsRepository.deletePosts(deletePostArr, appContext), {
      retries: MAX_RETRIES,
      minTimeout: RETRY_DELAY_MS,
      factor: RETRY_FACTOR
    });
  }

  if (event.length !== 0) {
    await pRetry(
      () => ingestionStateRepository.updateCursor(event[event.length - 1].seq, appContext),
      {
        retries: MAX_RETRIES,
        minTimeout: RETRY_DELAY_MS,
        factor: RETRY_FACTOR
      }
    );
  }

}

export default batchProcessor;
