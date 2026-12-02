import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SocialLinks } from '@/components/portfolio/layout';

describe('SocialLinks', () => {
  it('opens the supplied profiles in new tabs', () => {
    render(<SocialLinks />);

    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/codousarr/',
    );
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/cocoo_baeee?gwpx=MWdkbmpwZHZ0N2l3aA%3D%3D&utm_source=qr',
    );
    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
