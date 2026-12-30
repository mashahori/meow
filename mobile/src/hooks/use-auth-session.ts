import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { AuthContextValue } from '../contexts/auth-context-value';
import { isUnauthorizedError } from '../lib/api-client';
import {
  getCurrentUser,
  login,
  logout,
  register,
  type AuthUser,
  type Credentials,
} from '../lib/auth-api';
import { currentUserKey } from '../lib/query-client';

async function loadCurrentUser(signal: AbortSignal): Promise<AuthUser | null> {
  try {
    return await getCurrentUser(signal);
  } catch (error) {
    if (isUnauthorizedError(error)) return null;
    throw error;
  }
}

export function useAuthSession(): AuthContextValue {
  const queryClient = useQueryClient();
  const {
    data: user,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: currentUserKey,
    queryFn: ({ signal }) => loadCurrentUser(signal),
    retry: false,
    staleTime: 60_000,
  });

  const startSession = async (nextUser: AuthUser) => {
    await queryClient.cancelQueries({ queryKey: currentUserKey });
    // Data cached for the previous account must not be shown to the next one.
    queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== currentUserKey[0] });
    queryClient.setQueryData(currentUserKey, nextUser);
  };

  const { mutateAsync: signIn } = useMutation({
    mutationFn: (credentials: Credentials) => login(credentials),
    onSuccess: startSession,
  });
  const { mutateAsync: signUp } = useMutation({
    mutationFn: async (credentials: Credentials) => {
      await register(credentials);
      return login(credentials);
    },
    onSuccess: startSession,
  });
  const { mutateAsync: signOut } = useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      await queryClient.cancelQueries({ queryKey: currentUserKey });
      queryClient.setQueryData(currentUserKey, null);
    },
  });

  return useMemo<AuthContextValue>(
    () => ({
      user: user ?? null,
      isLoading: isPending,
      isUnavailable: isError && user === undefined,
      isRetrying: isFetching,
      retry: async () => {
        await refetch();
      },
      signIn: async (credentials) => {
        await signIn(credentials);
      },
      signUp: async (credentials) => {
        await signUp(credentials);
      },
      signOut: async () => {
        await signOut();
      },
    }),
    [user, isPending, isError, isFetching, refetch, signIn, signUp, signOut],
  );
}
