"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowDownToLine, ArrowUpRight, ChevronDown, Minus, Plus, RotateCcw } from "lucide-react";

import { messages } from "../_lib/localization";
import { usePreferences } from "./preferences-provider";

type ImageViewerProps = {
  src: string;
  alt: string;
  label: string;
  variant: "card" | "detail" | "gallery";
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
const pdfUrl = "/Ina%20Store.pdf";

export function LocalizedImageViewer({ src, alt, label, variant }: ImageViewerProps) {
  const { language } = usePreferences();
  const copy = messages[language].viewer;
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
    if (event.pointerType !== "mouse" || event.button !== 0 || !viewportRef.current) return;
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

  const controlsLabel = language === "en" ? `Controls for ${label}` : `Commandes pour ${label}`;
  const regionLabel = `${copy.scrollArea} ${label}`;

  return (
    <div className={`image-viewer image-viewer--${variant}`}>
      <div
        className={`image-viewer-toolbar image-viewer-toolbar--${variant}`}
        role="group"
        aria-label={controlsLabel}
      >
        <button
          type="button"
          onClick={() => changeZoom(-zoomStep)}
          disabled={zoom <= minZoom}
          aria-label={copy.zoomOut}
          title={copy.zoomOut}
        >
          <Minus aria-hidden="true" />
        </button>
        <span aria-live="polite">{Math.round(zoom * 100)} %</span>
        <button
          type="button"
          onClick={() => changeZoom(zoomStep)}
          disabled={zoom >= maxZoom}
          aria-label={copy.zoomIn}
          title={copy.zoomIn}
        >
          <Plus aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={resetZoom}
          disabled={zoom === minZoom}
          aria-label={copy.resetZoom}
          title={copy.resetZoom}
        >
          <RotateCcw aria-hidden="true" />
        </button>
        {variant !== "card" && (
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${copy.openImage}: ${label}`}
            title={copy.openImage}
          >
            <ArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>

      <div
        className={`image-viewer-viewport${dragging ? " image-viewer-viewport--dragging" : ""}`}
        ref={viewportRef}
        role="region"
        aria-label={regionLabel}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        {failed ? (
          <p className="image-viewer-error" role="alert">
            {copy.imageError}
          </p>
        ) : (
          <div className="image-viewer-surface" style={{ width: `${zoom * 100}%` }}>
            <img
              src={src}
              alt={alt}
              loading={variant === "detail" ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
            />
          </div>
        )}
      </div>
      <p className="image-viewer-hint">{copy.hint}</p>
    </div>
  );
}

export function LocalizedInaStorePdfViewer({ variant }: { variant: "card" | "detail" }) {
  const { language } = usePreferences();
  const copy = messages[language].viewer;
  const [available, setAvailable] = useState(false);
  const [checked, setChecked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    fetch(pdfUrl, { method: "HEAD" })
      .then((response) => {
        if (!response.ok) throw new Error(`PDF request failed with status ${response.status}`);
        if (active) setAvailable(true);
      })
      .catch(() => {
        if (active) setAvailable(false);
      })
      .finally(() => {
        if (active) setChecked(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const isError = checked && (!available || failed);

  return (
    <section className={`ina-pdf-viewer ina-pdf-viewer--${variant}`} aria-label={copy.pdfLabel}>
      {variant === "detail" && (
        <div className="ina-pdf-toolbar">
          <p>{copy.originalDocument}</p>
          <div className="ina-pdf-actions">
            <a className="ina-pdf-action" href={pdfUrl} target="_blank" rel="noopener noreferrer">
              {copy.openPdf} <ArrowUpRight aria-hidden="true" />
            </a>
            <a className="ina-pdf-action" href={pdfUrl} download="Ina Store.pdf">
              {copy.downloadPdf} <ArrowDownToLine aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      <div className="ina-pdf-frame">
        {!checked || (available && !loaded && !failed) ? (
          <div className="ina-pdf-status" role="status">
            {copy.loadingPdf}
          </div>
        ) : null}

        {isError ? (
          <div className="ina-pdf-error" role="alert">
            <p>{copy.pdfError}</p>
            <div className="ina-pdf-actions">
              <a className="ina-pdf-action" href={pdfUrl} target="_blank" rel="noopener noreferrer">
                {copy.openPdf}
              </a>
              <a className="ina-pdf-action" href={pdfUrl} download="Ina Store.pdf">
                {copy.downloadPdf}
              </a>
            </div>
          </div>
        ) : available ? (
          <iframe
            className="ina-pdf-iframe"
            src={pdfUrl}
            title={
              language === "en"
                ? "Viewer for the original Ina Store.pdf"
                : "Visionneuse du document original Ina Store.pdf"
            }
            loading={variant === "card" ? "lazy" : "eager"}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        ) : null}

        {variant === "card" && !isError && (
          <span className="ina-pdf-scroll-hint">
            {copy.scrollPdf} <ChevronDown aria-hidden="true" />
          </span>
        )}
      </div>
    </section>
  );
}
