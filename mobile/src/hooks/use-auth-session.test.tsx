import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { ApiError } from '../lib/api-client';
import { createQueryClient } from '../lib/query-client';
import { useAuthSession } from './use-auth-session';

const user = { id: 'user-1', email: 'user@example.com' };
const fetchMock = jest.fn();
let queryClient: QueryClient;

function respond(status: number, body?: unknown) {
  return {
    ok: status < 400,
    status,
    json: async () => body,
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
  };
}

const unauthorized = () =>
  respond(401, { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });

function renderSession() {
  return renderHook(() => useAuthSession(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
  queryClient = createQueryClient();
});

afterEach(() => queryClient.clear());

test('treats a missing session as signed out', async () => {
  fetchMock.mockResolvedValue(unauthorized());
  const { result } = await renderSession();

  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(result.current.user).toBeNull();
  expect(result.current.isUnavailable).toBe(false);
});

test('does not sign the user out when the server cannot be reached at launch', async () => {
  fetchMock.mockRejectedValueOnce(new Error('fetch failed: offline'));
  const { result } = await renderSession();
  await waitFor(() => expect(result.current.isUnavailable).toBe(true));

  fetchMock.mockResolvedValueOnce(respond(200, { user }));
  await act(() => result.current.retry());

  await waitFor(() => expect(result.current.user).toEqual(user));
  expect(result.current.isUnavailable).toBe(false);
});

test('drops data cached for the previous account on sign in', async () => {
  fetchMock.mockResolvedValueOnce(unauthorized());
  const { result } = await renderSession();
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  queryClient.setQueryData(['recent-expenses', 5], ['someone else']);

  fetchMock.mockResolvedValueOnce(respond(200, { user }));
  await act(() => result.current.signIn({ email: user.email, password: 'password' }));

  await waitFor(() => expect(result.current.user).toEqual(user));
  expect(queryClient.getQueryData(['recent-expenses', 5])).toBeUndefined();
});

test('signs the user out when any request reports an expired session', async () => {
  fetchMock.mockResolvedValueOnce(respond(200, { user }));
  const { result } = await renderSession();
  await waitFor(() => expect(result.current.user).toEqual(user));

  await act(() =>
    queryClient
      .fetchQuery({
        queryKey: ['budgets'],
        queryFn: () => Promise.reject(new ApiError('Authentication required', 401)),
      })
      .catch(() => undefined),
  );

  await waitFor(() => expect(result.current.user).toBeNull());
});
