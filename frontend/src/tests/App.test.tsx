import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from '../App';

describe('App scaffold', () => {
  it('renders the application brand header', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: /StagePass/i })).toBeInTheDocument();
  });
});
