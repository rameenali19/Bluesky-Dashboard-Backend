import ActivityRepository from "../repositories/activityRepository.js";
import HashtagsRepository from "../repositories/hashtagsRepository.js";
import KeywordsRepository from "../repositories/keywordsRepository.js";
import StatsRepository from "../repositories/statsRepository.js";
import InteractionsRepository from "../repositories/interactionsRepository.js";
import PostsRepository from "../repositories/postsRepository.js";

export interface Dependencies {
  activityRepository: ActivityRepository;
  hashtagsRepository: HashtagsRepository;
  keywordsRepository: KeywordsRepository;
  statsRepository: StatsRepository;
  interactionsRepository: InteractionsRepository;
  postsRepository: PostsRepository;
}