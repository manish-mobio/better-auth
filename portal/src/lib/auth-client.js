import { createAuthClient } from 'better-auth/react';
import { getAuthBaseURL } from './auth-base-url';

export const authClient = createAuthClient({
  baseURL: getAuthBaseURL(),
  fetchOptions: {
    credentials: 'include',
  },
});
