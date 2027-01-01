export type RouteConfig =
  | {
    path: string,
    method: "GET" | "POST" | "DELETE" | "PUT" | "PATCH",
    controller: "StatsController",
    handler:
    | "getDashboardStats"
    | "getMostLikedPosts"
    | "getMostRepostedPosts"
    | "getActivityPerMinute"
    | "getKeywords"
    | "getHashtags"
  }
  | {
    path: string,
    method: "GET" | "POST" | "DELETE" | "PUT" | "PATCH",
    controller: "PipelineController";
    handler:
    | "getDocumentCount"
    | "getUnsyncedRows"
    | "getLastSeq"
    | "getPostgresRowsCount"
  };