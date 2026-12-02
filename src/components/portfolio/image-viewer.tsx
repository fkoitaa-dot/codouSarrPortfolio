import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUpRight, Minus, Plus, RotateCcw } from 'lucide-react';

type ImageViewerProps = {
  src: string;
  alt: string;
  label: string;
  variant: 'card' | 'detail' | 'gallery';
};

type DragOrigin = {
  x: number;
  y: number;
  scrollLeft: number;
  scrollTop: number;
};

const minZoom = 1;
const maxZoom = 3;
const zoomStep = 0.25;

export function ImageViewer({ src, alt, label, variant }: ImageViewerProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef<DragOrigin | null>(null);
  const [zoom, setZoom] = useState(minZoom);
  const [dragging, setDragging] = useState(false);
  const [failed, setFailed] = useState(false);

  const changeZoom = (amount: number) => {
    setZoom((current) => Math.min(maxZoom, Math.max(minZoom, current + amount)));
  };

  const resetZoom = () => {
    setZoom(minZoom);
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ left: 0, top: 0 });
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !viewportRef.current) return;
    dragOrigin.current = {
      x: event.clientX,
      y: event.clientY,
      scrollLeft: viewportRef.current.scrollLeft,
      scrollTop: viewportRef.current.scrollTop,
    };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = dragOrigin.current;
    const viewport = viewportRef.current;
    if (!origin || !viewport) return;
    viewport.scrollLeft = origin.scrollLeft - (event.clientX - origin.x);
    viewport.scrollTop = origin.scrollTop - (event.clientY - origin.y);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    dragOrigin.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className={`image-viewer image-viewer--${variant}`}>
      <div className={`image-viewer-toolbar image-viewer-toolbar--${variant}`} role="group" aria-label={`Commandes pour ${label}`}>
        <button type="button" onClick={() => changeZoom(-zoomStep)} disabled={zoom <= minZoom} aria-label="Dézoomer" title="Dézoomer">
          <Minus aria-hidden="true" />
        </button>
        <span aria-live="polite">{Math.round(zoom * 100)} %</span>
        <button type="button" onClick={() => changeZoom(zoomStep)} disabled={zoom >= maxZoom} aria-label="Zoomer" title="Zoomer">
          <Plus aria-hidden="true" />
        </button>
        <button type="button" onClick={resetZoom} disabled={zoom === minZoom} aria-label="Réinitialiser le zoom" title="Réinitialiser le zoom">
          <RotateCcw aria-hidden="true" />
        </button>
        {variant !== 'card' && (
          <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir l’image originale : ${label}`} title="Ouvrir l’image originale">
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>

      <div
        className={`image-viewer-viewport${dragging ? ' image-viewer-viewport--dragging' : ''}`}
        ref={viewportRef}
        role="region"
        aria-label={`Zone défilable pour explorer ${label}`}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        {failed ? (
          <p className="image-viewer-error" role="alert">Cette image ne peut pas être affichée.</p>
        ) : (
          <div className="image-viewer-surface" style={{ width: `${zoom * 100}%` }}>
            <img
              src={src}
              alt={alt}
              loading={variant === 'detail' ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
            />
          </div>
        )}
      </div>
      <p className="image-viewer-hint">Faites glisser ou utilisez la molette; zoom avec les commandes.</p>
    </div>
  );
}
