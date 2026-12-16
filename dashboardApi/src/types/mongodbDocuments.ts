export interface ActivityPerMinute {
  _id: Date,
  posts: number,
  likes: number,
  reposts: number,
  total_activity: number
}

export interface TrendingHashtags {
  hashtag: string,
  start: Date,
  end: Date,
  post_count: number
}

export interface Posts {
  _id: string,
  like_count: number,
  repost_count: number,
  post_text: string,
  created_at: Date,
  updated_at: Date
}

export interface TrendingKeywords {
  keyword: string,
  start: Date,
  end: Date,
  post_count: number
}

export interface DashboardStats {
  _id: number,
  posts: number,
  likes: number,
  reposts: number
}