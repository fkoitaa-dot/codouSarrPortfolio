import type { ReactNode } from "react";

import { PortfolioFooter } from "./portfolio-footer";
import { PortfolioHeader } from "./portfolio-header";

export function PortfolioLayout({
  children,
  cvUrl = null,
}: {
  children: ReactNode;
  cvUrl?: string | null;
}) {
  return (
    <>
      <PortfolioHeader cvUrl={cvUrl} />
      {children}
      <PortfolioFooter />
    </>
  );
}
