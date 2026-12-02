import { getPublicPortfolio } from "./_lib/supabase/public-portfolio.server";
import { HomeContent } from "./_components/home-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const portfolio = await getPublicPortfolio();
  return <HomeContent {...portfolio} />;
}
