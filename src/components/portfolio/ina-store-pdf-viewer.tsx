import { useEffect, useState } from "react";
import { ArrowDownToLine, ArrowUpRight, ChevronDown } from "lucide-react";
import { messages, type Language } from "@/lib/localization";

const pdfUrl = "/Ina%20Store.pdf";

type InaStorePdfViewerProps = {
  variant: "card" | "detail";
  language?: Language;
};

export function InaStorePdfViewer({ variant, language = "fr" }: InaStorePdfViewerProps) {
  const [available, setAvailable] = useState(false);
  const [checked, setChecked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const copy = messages[language].viewer;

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
            title={copy.pdfLabel}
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
