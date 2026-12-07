import { ArrowUpRight, ShieldCheck, Wind, Leaf } from "lucide-react";
import { flavours } from "@/lib/flavours";
import { MagneticButton } from "@/components/magnetic-button";
import { Reveal } from "@/components/reveal";
import { PackVisual } from "@/components/pack-visual";
import { GradientBlob } from "@/components/gradient-blob";
import { Newsletter } from "@/components/newsletter";
import Link from "next/link";
import { ComingSoonBadge } from "@/components/coming-soon-badge";
import type { Flavour } from "@/lib/flavours";
import Image from "next/image";
import type { Metadata } from "next";

const features = [
  { icon: Leaf, title: "Made with Rice Bran Oil", body: "Zero palm oil used" },
  { icon: ShieldCheck, title: "Premium Quality", body: "Finest ingredients, best taste" },
  { icon: Wind, title: "Air Popped", body: "Light, crunchy, never fried" },
];

// Official address of the home page for search engines (full URL comes from metadataBase in the layout).
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="overflow-hidden">
      {/* ---------- HERO ---------- */}
      <section className="navy-band relative isolate overflow-hidden">
        {/* Text: stacked above the image on mobile, overlaid on the left from sm+ */}
        <div className="relative z-10 px-6 pt-12 pb-6 text-center sm:absolute sm:inset-0 sm:flex sm:items-center sm:px-0 sm:py-0 sm:text-left">
          <div className="container-brand sm:py-20">
            <div className="sm:max-w-lg lg:max-w-xl">
              <HeroCopy />
            </div>
          </div>
        </div>

        {/* Banner image: sized to the artwork's own ~7:3 ratio above sm so wide
            screens don't reveal more of the image's width than its height and
            stretch the gap between the text and the bowl; a min-h floor keeps
            tablet widths from getting too short before the ratio takes over. */}
        <div className="relative aspect-[16/9] w-full sm:aspect-[7/3] sm:min-h-[480px]">
          <Image
            src="/images/products/hero-banner.png"
            alt="A bowl of BHAKKADG popcorn with a butter splash, surrounded by flight paths and world landmarks"
            fill
            sizes="100vw"
            priority
            className="object-cover object-right sm:object-center"
          />
          <div
            aria-hidden
            className="absolute inset-0 hidden sm:block"
            style={{ background: "linear-gradient(90deg, #021438CC 0%, #02143866 38%, transparent 62%)" }}
          />
        </div>
      </section>

      {/* ---------- FEATURE STRIP (slow scrolling marquee) ---------- */}
      <section aria-label="Why BHAKKADG'S" className="border-y border-border bg-white/60 py-5 sm:py-6">
        <div className="marquee-mask group overflow-hidden">
          {/* Two identical halves; the track slides by -50% so the loop is seamless. */}
          <div className="animate-marquee-slow flex w-max group-hover:[animation-play-state:paused]">
            {[0, 1].map((half) => (
              <ul key={half} aria-hidden={half === 1 ? true : undefined} className="flex shrink-0">
                {Array.from({ length: 3 }, () => features)
                  .flat()
                  .map((item, i) => (
                    <li key={`${item.title}-${i}`} className="flex shrink-0 items-center gap-3 pr-14 sm:gap-4 sm:pr-20">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary sm:h-12 sm:w-12">
                        <item.icon size={20} />
                      </span>
                      <span className="flex flex-col whitespace-nowrap">
                        <span className="font-heading text-sm font-bold text-brand-navy sm:text-base">{item.title}</span>
                        <span className="text-xs text-muted-foreground sm:text-sm">{item.body}</span>
                      </span>
                    </li>
                  ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FEATURED FLAVOURS ---------- */}
      <section className="relative pt-14 pb-24 sm:pt-16 sm:pb-28">
        <div className="container-brand">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <p className="font-heading text-sm font-semibold uppercase tracking-[0.25em] text-primary">
                Best Sellers
              </p>
              <h2 className="mt-4 font-heading text-4xl font-bold text-brand-navy sm:text-5xl">
                Featured Flavours
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <MagneticButton href="/flavours" variant="outline">
                Explore All Flavours <ArrowUpRight size={16} />
              </MagneticButton>
            </Reveal>
          </div>

          {/* One reveal for the whole row: per-card scroll animations made cards bounce
              up/down while swiping the horizontal carousel on phones. */}
          <Reveal className="mt-14">
          <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto overscroll-x-contain px-6 pb-2 [-webkit-overflow-scrolling:touch] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {flavours.map((f) => (
              <div key={f.slug} className="w-[62vw] max-w-[280px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                <FlavourCardLink flavour={f}>
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] shadow-sm">
                    <PackVisual
                      flavour={f}
                      rounded="rounded-[1.5rem]"
                      className="!aspect-[4/5]"
                      sizes="(max-width: 640px) 62vw, (max-width: 1024px) 30vw, 320px"
                    />
                  </div>
                  <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center font-heading text-base font-bold text-brand-navy">
                    {f.displayName}
                    {f.comingSoon && <ComingSoonBadge />}
                  </p>
                  <p className="text-center text-xs text-muted-foreground">{f.tasteTags.join(" · ")}</p>
                </FlavourCardLink>
              </div>
            ))}
          </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- LET'S STAY CONNECTED ---------- */}
      <section className="container-brand pb-24 sm:pb-28">
        <Reveal>
          <div className="navy-band noise-overlay relative overflow-hidden rounded-[2.5rem] px-8 py-14 text-center sm:px-16">
            <GradientBlob className="-left-20 -top-20 h-72 w-72" colors={["#E2AA4E", "#E2AA4E"]} />
            <GradientBlob className="-right-20 -bottom-20 h-72 w-72" colors={["#E2AA4E", "#E2AA4E"]} />
            <div className="relative">
              <h2 className="mx-auto max-w-lg font-heading text-3xl font-bold text-balance sm:text-4xl">
                Let&apos;s Stay Connected
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-brand-cream/70">
                Get updates on new flavours, offers, and where to find BHAKKADG'S near you.
              </p>
              <div className="mx-auto mt-8 max-w-md">
                <Newsletter />
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function HeroCopy() {
  return (
    <div className="text-center sm:text-left">
      <Reveal>
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/50 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          World Inspired Flavours - Crafted in India.
        </span>
      </Reveal>

      <Reveal delay={0.1}>
        <h1 className="mt-6 font-heading text-4xl leading-[1.05] font-extrabold tracking-tight text-balance text-brand-cream sm:text-5xl lg:text-6xl">
          Discover the <span className="text-primary">World's</span> Favourite Flavours.
        </h1>
      </Reveal>

      <Reveal delay={0.2}>
        <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-brand-cream/70 sm:mx-0">
          Inspired by global flavours. Small batch made with premium ingredients, zero
          shortcuts ever.
        </p>
      </Reveal>

      <Reveal delay={0.3}>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4 sm:justify-start">
          <MagneticButton href="/flavours">
            Explore Flavours <ArrowUpRight size={16} />
          </MagneticButton>
          <MagneticButton href="/contact" variant="outline-light">
            Become a Stockist/Distributor
          </MagneticButton>
        </div>
      </Reveal>
    </div>
  );
}

/** Launched flavours link to their page; "coming soon" ones are a plain, non-clickable card. */
function FlavourCardLink({ flavour, children }: { flavour: Flavour; children: React.ReactNode }) {
  if (flavour.comingSoon) {
    return (
      <div className="block cursor-default" aria-label={`${flavour.displayName} — coming soon`}>
        {children}
      </div>
    );
  }
  return (
    <Link href={`/flavours/${flavour.slug}`} className="group block">
      {children}
    </Link>
  );
}
