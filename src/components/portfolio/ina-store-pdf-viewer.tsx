import { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, ChevronDown } from 'lucide-react';

const pdfUrl = '/Ina%20Store.pdf';

type InaStorePdfViewerProps = {
  variant: 'card' | 'detail';
};

export function InaStorePdfViewer({ variant }: InaStorePdfViewerProps) {
  const [available, setAvailable] = useState(false);
  const [checked, setChecked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    fetch(pdfUrl, { method: 'HEAD' })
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
    <section className={`ina-pdf-viewer ina-pdf-viewer--${variant}`} aria-label="Document PDF INA STORE">
      {variant === 'detail' && (
        <div className="ina-pdf-toolbar">
          <p>Document original — toutes les pages sont consultables ci-dessous.</p>
          <div className="ina-pdf-actions">
            <a className="ina-pdf-action" href={pdfUrl} target="_blank" rel="noopener noreferrer">
              Ouvrir le PDF <ArrowUpRight aria-hidden="true" />
            </a>
            <a className="ina-pdf-action" href={pdfUrl} download="Ina Store.pdf">
              Télécharger le PDF <ArrowDownToLine aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      <div className="ina-pdf-frame">
        {!checked || (available && !loaded && !failed) ? (
          <div className="ina-pdf-status" role="status">Chargement du document PDF…</div>
        ) : null}

        {isError ? (
          <div className="ina-pdf-error" role="alert">
            <p>Le document ne peut pas être affiché ici pour le moment.</p>
            <div className="ina-pdf-actions">
              <a className="ina-pdf-action" href={pdfUrl} target="_blank" rel="noopener noreferrer">Ouvrir le PDF</a>
              <a className="ina-pdf-action" href={pdfUrl} download="Ina Store.pdf">Télécharger le PDF</a>
            </div>
          </div>
        ) : available ? (
          <iframe
            className="ina-pdf-iframe"
            src={pdfUrl}
            title="Visionneuse du document original Ina Store.pdf"
            loading={variant === 'card' ? 'lazy' : 'eager'}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        ) : null}

        {variant === 'card' && !isError && (
          <span className="ina-pdf-scroll-hint">Faire défiler le PDF <ChevronDown aria-hidden="true" /></span>
        )}
      </div>
    </section>
  );
}
