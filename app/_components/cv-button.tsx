"use client";

import { ArrowDownToLine, FileText } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cvFileName } from "@/lib/portfolio";
import { messages } from "../_lib/localization";
import { usePreferences } from "./preferences-provider";

export function CvButton({
  compact = false,
  url = null,
}: {
  compact?: boolean;
  url?: string | null;
}) {
  const { language } = usePreferences();
  const copy = messages[language].cv;

  if (!url) {
    return (
      <Button variant="outline" disabled title={copy.unavailable}>
        <ArrowDownToLine />
        {compact ? copy.compactSoon : copy.soon}
      </Button>
    );
  }

  const consultButton = (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={copy.consult}>
          <FileText />
          {compact ? (language === "en" ? "My CV" : "Mon CV") : copy.consult}
        </Button>
      </DialogTrigger>
      <DialogContent className="cv-dialog-content">
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>
        <CvPdfFrame url={url} />
      </DialogContent>
    </Dialog>
  );

  if (compact) return consultButton;

  return (
    <div className="cv-actions">
      {consultButton}
      <Button asChild variant="outline">
        <a href={url} download={cvFileName}>
          <ArrowDownToLine />
          {copy.download}
        </a>
      </Button>
    </div>
  );
}

function CvPdfFrame({ url }: { url: string }) {
  const { language } = usePreferences();
  const copy = messages[language].cv;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="cv-pdf-frame">
      {!loaded && !failed && (
        <p className="cv-pdf-status" role="status">
          {copy.loading}
        </p>
      )}
      {failed ? (
        <div className="cv-pdf-error" role="alert">
          <p>{copy.error}</p>
          <a href={url} target="_blank" rel="noopener noreferrer">
            {copy.open}
          </a>
          <a href={url} download={cvFileName}>
            {copy.download}
          </a>
        </div>
      ) : (
        <iframe
          src={url}
          title={language === "en" ? "Codou Sarr's CV" : "CV de Codou Sarr"}
          loading="eager"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
