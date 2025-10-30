import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from './App';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('./hooks/useWebsocket', () => ({ useWebsocket: () => {} }));
vi.mock('./api/client', () => ({
  apiClient: {
    get: vi.fn().mockImplementation(async (path: string) => {
      if (path === '/audit') {
        return { data: { logs: [] } };
      }
      if (path === '/templates') {
        return { data: { templates: [] } };
      }
      if (path === '/users') {
        return { data: { entities: [] } };
      }
      if (path === '/org/settings') {
        return { data: {} };
      }
      if (path === '/org/signup') {
        return { data: {} };
      }
      if (path === '/clients') {
        return { data: { clients: [], metadata: [] } };
      }
      if (path === '/roles/permissions') {
        return { data: [] };
      }
      return { data: {} };
    }),
    post: vi.fn().mockResolvedValue({ data: {} })
  }
}));

async function renderApp() {
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <App />
      </MemoryRouter>
    </QueryClientProvider>
  );
  await screen.findByText(/Genesys Ops Control Center/i);
}

describe('App', () => {
  it('renders layout', async () => {
    await renderApp();
    expect(screen.getByText(/Genesys Ops Control Center/i)).toBeInTheDocument();
  });
});
