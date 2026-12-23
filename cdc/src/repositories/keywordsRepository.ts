import type { ClientSession } from "mongodb";
import { extractKeywords } from "yake-ts";
import { franc } from "franc";
import logger from "../config/logger.js";
import type { AppContext } from "../types/appContext.js";

interface Keywords {
  keyword: string,
  start: Date,
  end: Date,
  post_count: number
}

export default class KeywordsRepository {

  async updateTrendingKeywords(posts: any[], session: ClientSession, AppContext: AppContext): Promise<void> {

    if (!posts.length) return;

    const mongodbConnection = AppContext.mongodb;
    const db = mongodbConnection.getDatabase();
    try {

      const keywordMap = new Map<string, {
        keyword: string,
        start: Date,
        end: Date,
        post_count: number
      }>();

      for (const p of posts) {

        if (!p.post_text || !p.created_at) continue;

        const result = extractKeywords(p.post_text);
        if (result.length === 0) continue;

        const trending = result[0]?.keyword;
        if (!trending) continue;

        if (franc(trending) !== "eng") continue;

        const start = new Date(p.created_at);
        start.setUTCMinutes(0, 0, 0);

        const end = new Date(start);
        end.setUTCHours(end.getUTCHours() + 1);

        const key = JSON.stringify([trending, start.getTime()]);

        const exists = keywordMap.get(key);
        if (exists) {
          exists.post_count++;
        }
        else {
          keywordMap.set(key, {
            keyword: trending,
            start: start,
            end: end,
            post_count: 1
          })
        }
      }

      const operations = [...keywordMap.values()].map((value) => ({

        updateOne: {
          filter: { keyword: value.keyword, start: value.start },
          update: {
            $setOnInsert: {
              end: value.end
            },
            $inc: {
              post_count: value.post_count
            }
          },
          upsert: true
        }
      }))

      if (operations.length === 0) return;

      await db.collection<Keywords>("trending_keywords").bulkWrite(operations, { session });

    }
    catch (error) {
      logger.error({ err: error }, "Failed to update trending keywords");
      throw error;
    }
  }


}