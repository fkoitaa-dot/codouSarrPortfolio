import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  FileText,
  Menu,
  X,
  Linkedin,
  Instagram,
  ArrowUpRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { messages } from "@/lib/localization";
import { cvUrl, cvFileName, logoUrl, navigation } from "@/lib/portfolio";
import { PreferencesControls } from "./preferences-controls";
import { usePreferences } from "./preferences-context";

export function CvButton({ compact = false }: { compact?: boolean }) {
  const { language } = usePreferences();
  const copy = messages[language].cv;
  if (!cvUrl)
    return (
      <Button variant="outline" disabled title={copy.unavailable}>
        <ArrowDownToLine />
        {compact ? copy.compactSoon : copy.soon}
      </Button>
    );

  const consultButton = (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label={copy.consult}>
          <FileText />
          {compact ? copy.title : copy.consult}
        </Button>
      </DialogTrigger>
      <DialogContent className="cv-dialog-content">
        <DialogHeader>
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>
        <CvPdfFrame url={cvUrl} />
      </DialogContent>
    </Dialog>
  );

  if (compact) return consultButton;

  return (
    <div className="cv-actions">
      {consultButton}
      <Button asChild variant="outline">
        <a href={cvUrl} download={cvFileName}>
          <ArrowDownToLine />
          {copy.download}
        </a>
      </Button>
    </div>
  );
}
function CvPdfFrame({ url }: { url: string }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const { language } = usePreferences();
  const copy = messages[language].cv;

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
          title={copy.title}
          loading="eager"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
export function Brand({ showCaption = true }: { showCaption?: boolean }) {
  return (
    <div>
      <img src={logoUrl} alt="COCO — Codou Sarr" className="brand-logo" />
      {showCaption && <span className="brand-caption">CODOU SARR</span>}
    </div>
  );
}
export function PortfolioLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("accueil");
  const location = useLocation();
  const { language } = usePreferences();
  const copy = messages[language];
  useEffect(() => {
    if (location.pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-15% 0px -60% 0px", threshold: 0 },
    );
    for (const item of navigation) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [location.pathname]);
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  return (
    <>
      <a href="#main" className="skip-link">
        {copy.skipToContent}
      </a>
      <header className="site-header">
        <div className="container-coco header-inner">
          <Link to="/" hash="accueil" aria-label={`COCO — ${copy.nav.accueil}`}>
            <Brand showCaption={false} />
          </Link>
          <nav
            className="desktop-nav"
            aria-label={language === "en" ? "Main navigation" : "Navigation principale"}
          >
            {navigation.map((item) => (
              <Link
                key={item.id}
                to="/"
                hash={item.id}
                className={`nav-link ${location.pathname === "/" && active === item.id ? "current-section" : ""}`}
                aria-current={
                  location.pathname === "/" && active === item.id ? "location" : undefined
                }
              >
                {copy.nav[item.id]}
              </Link>
            ))}
          </nav>
          <div className="header-preferences">
            <PreferencesControls />
          </div>
          <div className="header-cv">
            <CvButton compact />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="mobile-toggle"
            aria-label={
              open
                ? language === "en"
                  ? "Close menu"
                  : "Fermer le menu"
                : language === "en"
                  ? "Open menu"
                  : "Ouvrir le menu"
            }
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
        {open && (
          <nav
            id="mobile-navigation"
            className="container-coco mobile-nav"
            aria-label={language === "en" ? "Mobile navigation" : "Navigation mobile"}
          >
            {navigation.map((item) => (
              <Link key={item.id} to="/" hash={item.id} onClick={() => setOpen(false)}>
                {copy.nav[item.id]}
              </Link>
            ))}
            <div className="mobile-preferences">
              <PreferencesControls />
            </div>
            <CvButton />
          </nav>
        )}
      </header>
      {children}
      <footer className="site-footer">
        <div className="container-coco">
          <div className="footer-top">
            <div>
              <Brand />
              <p className="footer-description">{copy.footer.description}</p>
              <div className="social-row">
                <SocialLinks />
              </div>
            </div>
            <nav
              aria-label={language === "en" ? "Footer navigation" : "Navigation de pied de page"}
              className="footer-nav"
            >
              {navigation.slice(1).map((item) => (
                <Link key={item.id} to="/" hash={item.id}>
                  {copy.nav[item.id]}
                </Link>
              ))}
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© 2026 COCO — Codou Sarr. {copy.footer.rights}</span>
            <span>{copy.footer.signature}</span>
            <Link to="/" hash="accueil" aria-label={copy.footer.backToTop}>
              {copy.footer.backToTop} <ArrowUpRight className="inline size-3" />
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
export function SocialLinks() {
  return (
    <>
      <Button asChild variant="ghost" size="icon" className="social-link">
        <a
          href="https://www.linkedin.com/in/codousarr/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          title="LinkedIn"
        >
          <Linkedin />
        </a>
      </Button>
      <Button asChild variant="ghost" size="icon" className="social-link">
        <a
          href="https://www.instagram.com/cocoo_baeee?gwpx=MWdkbmpwZHZ0N2l3aA%3D%3D&utm_source=qr"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          title="Instagram"
        >
          <Instagram />
        </a>
      </Button>
    </>
  );
}
