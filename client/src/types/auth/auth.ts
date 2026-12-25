

import type { User } from './user';

export interface LoginResponse {
  user: Pick<User, '_id' | 'username'>;
  accessToken: string;
  refreshToken: string;
}

export interface MeResponse {
  user: User ;
}