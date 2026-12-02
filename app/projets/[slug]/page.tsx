import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPublicPortfolio } from "../../_lib/supabase/public-portfolio.server";
import { PortfolioLayout } from "../../_components/portfolio-layout";
import { ProjectDetailContent } from "../../_components/project-detail-content";
import { localizeProject, messages } from "../../_lib/localization";
import { getServerPreferences } from "../../_lib/preferences";
import { loadPublicSiteSettings } from "../../_lib/supabase/site-settings.server";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const [{ slug }, siteSettings, portfolio] = await Promise.all([
    params,
    loadPublicSiteSettings(),
    getPublicPortfolio(),
  ]);
  const { language } = await getServerPreferences(siteSettings.settings);
  const project = portfolio.projects.find((item) => item.slug === slug);
  const copy = messages[language].notFound;

  if (!project || portfolio.projectError) {
    return {
      title: `${copy.title} | COCO`,
      description: copy.description,
      robots: { index: false },
    };
  }

  const localizedProject = localizeProject(project, language);
  const metadataImage = localizedProject.image.startsWith("/api/project-images/")
    ? process.env["VERCEL_URL"]
      ? new URL(localizedProject.image, `https://${process.env["VERCEL_URL"]}`).toString()
      : undefined
    : localizedProject.image || undefined;
  return {
    title: `${localizedProject.title} | COCO`,
    description: localizedProject.description,
    openGraph: {
      title: `${localizedProject.title} | COCO`,
      description: localizedProject.description,
      type: "website",
      images: metadataImage ? [metadataImage] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      images: metadataImage ? [metadataImage] : undefined,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const [{ slug }, portfolio] = await Promise.all([params, getPublicPortfolio()]);
  if (portfolio.projectError) {
    const siteSettings = await loadPublicSiteSettings();
    const { language } = await getServerPreferences(siteSettings.settings);
    return (
      <PortfolioLayout>
        <main id="main" className="container-coco case-study">
          <p role="alert">{messages[language].dataStatus.error}</p>
        </main>
      </PortfolioLayout>
    );
  }

  const project = portfolio.projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const publicCvUrl = portfolio.profile?.cv_url ?? null;

  return (
    <PortfolioLayout cvUrl={publicCvUrl}>
      <ProjectDetailContent sourceProject={project} />
    </PortfolioLayout>
  );
}
