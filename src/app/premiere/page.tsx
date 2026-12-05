import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { MAX_DEMO_SECONDS, currentTime, formatLaunchTime, getLaunchAt } from "@/lib/launch";
import { PremiereScreen } from "@/components/premiere/premiere-screen";

export async function generateMetadata(): Promise<Metadata> {
  const launchAt = getLaunchAt();
  const when = launchAt ? `Premiering ${formatLaunchTime(launchAt)} IST` : "Premiering soon";
  return {
    title: `BHAKKADG'S — ${when}`,
    description: "Something poppin' is on its way. Grab your seat — BHAKKADG'S premieres soon.",
    robots: { index: false, follow: false },
    openGraph: {
      title: `BHAKKADG'S — ${when}`,
      description: "Grab your popcorn. The BHAKKADG'S premiere is about to begin.",
      images: ["/images/products/hero-banner.png"],
    },
  };
}

export default async function PremierePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection(); // always render at request time — the countdown depends on "now"
  const now = currentTime();
  const sp = await searchParams;
  const demoSeconds = Number(Array.isArray(sp.demo) ? sp.demo[0] : sp.demo);
  const isDemo = Number.isFinite(demoSeconds) && demoSeconds > 0 && demoSeconds <= MAX_DEMO_SECONDS;

  const launchAt = isDemo ? now + demoSeconds * 1000 : getLaunchAt();
  if (!launchAt || launchAt <= now) redirect("/");

  return <PremiereScreen launchAt={launchAt} serverNow={now} demo={isDemo} launchLabel={formatLaunchTime(launchAt)} />;
}
