import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ImageViewer } from '@/components/portfolio/image-viewer';

describe('ImageViewer', () => {
  it('zooms the full-size image and restores the fitted view', () => {
    const { container } = render(
      <ImageViewer src="/images/poster.png" alt="Affiche du projet" label="Affiche" variant="detail" />,
    );
    const surface = container.querySelector('.image-viewer-surface');

    expect(surface).toHaveStyle({ width: '100%' });
    fireEvent.click(screen.getByRole('button', { name: 'Zoomer' }));
    expect(surface).toHaveStyle({ width: '125%' });
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser le zoom' }));
    expect(surface).toHaveStyle({ width: '100%' });
  });

  it('shows an explicit message when an image fails to load', () => {
    render(
      <ImageViewer src="/images/missing.png" alt="Visuel du projet" label="Visuel" variant="gallery" />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Visuel du projet' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Cette image ne peut pas être affichée.');
  });
});
