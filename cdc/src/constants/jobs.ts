export const SCHEDULER_IDS = {
  LIKES: "like-syncing",
  POSTS: "post-syncing",
  REPOSTS: "repost-syncing"
} as const

export const JOB_NAMES = {
  POSTS: "postSignal",
  LIKES: "likeSignal",
  REPOSTS: "repostSignal"
} as const;

export const JOB_TYPES = {
  POSTS: "syncPosts",
  LIKES: "syncLikes",
  REPOSTS: "syncReposts"
} as const 