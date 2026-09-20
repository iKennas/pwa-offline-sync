import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders offline notes heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /offline notes/i })).toBeInTheDocument();
  });

  it('saves a note to IndexedDB', async () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText(/note title/i), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText(/note body/i), { target: { value: 'Body' } });
    fireEvent.click(screen.getByRole('button', { name: /save offline/i }));
    await waitFor(() => {
      expect(screen.getByText('Test')).toBeInTheDocument();
      expect(screen.getByText('Pending sync')).toBeInTheDocument();
    });
  });
});
