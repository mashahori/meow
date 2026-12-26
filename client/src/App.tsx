import { QueryClientProvider } from '@tanstack/react-query';
import Snowfall from 'react-snowfall';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '@/contexts/auth-context';
import { LanguageProvider } from '@/contexts/language-context';
import { queryClient } from '@/app/query-client';
import { router } from '@/app/router';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <AuthProvider>
          <Snowfall
            color="#eee"
            snowflakeCount={200}
            style={{ position: 'fixed', zIndex: 50, pointerEvents: 'none' }}
          />
          <RouterProvider router={router} />
        </AuthProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
