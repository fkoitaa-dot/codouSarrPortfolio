"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { messages } from "./_lib/localization";
import { usePreferences } from "./_components/preferences-provider";
import { PortfolioLayout } from "./_components/portfolio-layout";

export default function NotFound() {
  const { language } = usePreferences();
  const copy = messages[language].notFound;

  return (
    <PortfolioLayout>
      <main id="main" className="container-coco section">
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
        <Button asChild variant="outline">
          <Link href="/#projets">
            <ArrowLeft />
            {copy.back}
          </Link>
        </Button>
      </main>
    </PortfolioLayout>
  );
}
