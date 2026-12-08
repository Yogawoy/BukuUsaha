import { localRepository } from './localRepository';
import type { AppRepository } from './types';

export const repository: AppRepository = localRepository;

export { RepositoryError } from './localRepository';
export type { AppRepository } from './types';
