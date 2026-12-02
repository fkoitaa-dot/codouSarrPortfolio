import { Link, useLocation } from '@tanstack/react-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDownToLine, FileText, Menu, X, Linkedin, Instagram, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cvUrl, cvFileName, logoUrl, navigation } from '@/lib/portfolio';

export function CvButton({ compact = false }: { compact?: boolean }) {
  if (!cvUrl) return <Button variant="outline" disabled title="Le CV sera disponible après l’ajout du fichier PDF"><ArrowDownToLine />{compact ? 'Mon CV · bientôt' : 'CV bientôt disponible'}</Button>;

  const consultButton = (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" aria-label="Consulter mon CV"><FileText />{compact ? 'Mon CV' : 'Consulter mon CV'}</Button>
      </DialogTrigger>
      <DialogContent className="cv-dialog-content">
        <DialogHeader>
          <DialogTitle>Mon CV</DialogTitle>
          <DialogDescription>Consultez le document directement dans cette fenêtre.</DialogDescription>
        </DialogHeader>
        <CvPdfFrame url={cvUrl} />
      </DialogContent>
    </Dialog>
  );

  if (compact) return consultButton;

  return <div className="cv-actions">
    {consultButton}
    <Button asChild variant="outline"><a href={cvUrl} download={cvFileName}><ArrowDownToLine />Télécharger mon CV</a></Button>
  </div>;
}
function CvPdfFrame({ url }: { url: string }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return <div className="cv-pdf-frame">
    {!loaded && !failed && <p className="cv-pdf-status" role="status">Chargement du CV…</p>}
    {failed ? (
      <div className="cv-pdf-error" role="alert">
        <p>Le CV ne peut pas être affiché dans cette fenêtre.</p>
        <a href={url} target="_blank" rel="noopener noreferrer">Ouvrir le PDF</a>
        <a href={url} download={cvFileName}>Télécharger le PDF</a>
      </div>
    ) : (
      <iframe src={url} title="CV de Codou Sarr" loading="eager" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
    )}
  </div>;
}
export function Brand({ showCaption = true }: { showCaption?: boolean }) {
  return <div><img src={logoUrl} alt="COCO — Codou Sarr" className="brand-logo" />{showCaption && <span className="brand-caption">CODOU SARR</span>}</div>;
}
export function PortfolioLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('accueil');
  const location = useLocation();
  useEffect(() => {
    if (location.pathname !== '/') return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
    for (const item of navigation) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [location.pathname]);
  useEffect(() => { setOpen(false); }, [location.pathname]);
  return <>
    <a href="#main" className="skip-link">Aller au contenu</a>
    <header className="site-header"><div className="container-coco header-inner">
      <Link to="/" hash="accueil" aria-label="COCO — Accueil"><Brand showCaption={false} /></Link>
      <nav className="desktop-nav" aria-label="Navigation principale">{navigation.map(item => <Link key={item.id} to="/" hash={item.id} className={`nav-link ${location.pathname === '/' && active === item.id ? 'current-section' : ''}`} aria-current={location.pathname === '/' && active === item.id ? 'location' : undefined}>{item.label}</Link>)}</nav>
      <div className="header-cv"><CvButton compact /></div>
      <Button variant="ghost" size="icon" className="mobile-toggle" aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button>
    </div>{open && <nav id="mobile-navigation" className="container-coco mobile-nav" aria-label="Navigation mobile">{navigation.map(item => <Link key={item.id} to="/" hash={item.id} onClick={() => setOpen(false)}>{item.label}</Link>)}<CvButton /></nav>}</header>
    {children}
    <footer className="site-footer"><div className="container-coco"><div className="footer-top"><div><Brand /><p className="footer-description">Communication digitale, Design, Audiovisuel et Innovation numérique.</p><div className="social-row"><SocialLinks /></div></div><nav aria-label="Navigation de pied de page" className="footer-nav">{navigation.slice(1).map(item => <Link key={item.id} to="/" hash={item.id}>{item.label}</Link>)}</nav></div><div className="footer-bottom"><span>© 2026 COCO — Codou Sarr. Tous droits réservés.</span><span>Créativité, sens et simplicité.</span><Link to="/" hash="accueil" aria-label="Retour en haut">Retour en haut <ArrowUpRight className="inline size-3" /></Link></div></div></footer>
  </>;
}
export function SocialLinks() {
  return <>
    <Button asChild variant="ghost" size="icon" className="social-link">
      <a href="https://www.linkedin.com/in/codousarr/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
        <Linkedin />
      </a>
    </Button>
    <Button asChild variant="ghost" size="icon" className="social-link">
      <a href="https://www.instagram.com/cocoo_baeee?gwpx=MWdkbmpwZHZ0N2l3aA%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">
        <Instagram />
      </a>
    </Button>
  </>;
}
