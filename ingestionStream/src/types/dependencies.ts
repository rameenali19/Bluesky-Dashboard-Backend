import PostRepository from "../repositories/postsRepository.js";
import UsersRepository from "../repositories/usersRepository.js";
import IngestionStateRepository from "../repositories/ingestionStateRepository.js";
import InteractionsRepository from "../repositories/interactionsRepository.js";

export interface Dependencies {
  ingestionStateRepository: IngestionStateRepository;
  usersRepository: UsersRepository;
  interactionsRepository: InteractionsRepository;
  postsRepository: PostRepository;
}