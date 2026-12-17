export const CACHE_KEYS = {
  DASHBOARD_STATS: "dashboard:stats",
  MOST_LIKED_POSTS: "dashboard:most-liked-posts",
  MOST_REPOSTED_POSTS: "dashboard:most-reposted-posts",
  ACTIVITY_PER_MINUTE: "dashboard:activity-per-minute",
  KEYWORDS: "dashboard:keywords",
  HASHTAGS: "dashboard:hashtags"
} as const;

export const CACHE_TTL = 60;