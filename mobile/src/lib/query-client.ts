import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { isUnauthorizedError } from './api-client';

export const currentUserKey = ['auth', 'current-user'] as const;

export function createQueryClient(): QueryClient {
  // An expired session returns the user to the login screen from anywhere in the app.
  const handleError = (error: unknown) => {
    if (isUnauthorizedError(error)) queryClient.setQueryData(currentUserKey, null);
  };

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: handleError }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (failureCount, error) => !isUnauthorizedError(error) && failureCount < 1,
      },
    },
  });

  return queryClient;
}
