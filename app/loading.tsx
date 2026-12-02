"use client";

import { messages } from "./_lib/localization";
import { usePreferences } from "./_components/preferences-provider";
import { PortfolioLayout } from "./_components/portfolio-layout";

export default function Loading() {
  const { language } = usePreferences();

  return (
    <PortfolioLayout>
      <main id="main" className="container-coco section">
        <p role="status">{messages[language].dataStatus.loading}</p>
      </main>
    </PortfolioLayout>
  );
}
