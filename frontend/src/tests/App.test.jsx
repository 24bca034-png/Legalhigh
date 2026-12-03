import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, it, expect } from 'vitest';
import App from '../App';

describe('Legalhigh Frontend & WCAG 2.1 AA Accessibility', () => {
  it('renders HomePage with Legalhigh branding and navigation', () => {
    render(<App />);
    expect(screen.getByText('LEGALHIGH')).toBeInTheDocument();
    expect(screen.getByText(/Client & Admin Portal/i)).toBeInTheDocument();
  });

  it('has no critical WCAG 2.1 AA accessibility violations on HomePage', async () => {
    const { container } = render(<App />);
    const results = await axe.run(container);
    const critical = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
    expect(critical).toHaveLength(0);
  });
});
