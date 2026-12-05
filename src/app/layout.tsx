import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { BackToTop } from "@/components/back-to-top";
import { ScrollToTop } from "@/components/scroll-to-top";
import { CartProvider } from "@/lib/cart-context";
import { SiteAnalytics } from "@/components/site-analytics";
import { site } from "@/lib/site";
import { LaunchReveal } from "@/components/launch-reveal";
import { coverScript } from "@/lib/launch-reveal-shared";
import { LaunchIntro } from "@/components/launch-intro";
import { getLaunchAt } from "@/lib/launch";

// Fonts are self-hosted (src/app/fonts) so builds never depend on downloading from Google Fonts.
// Variable fonts: one file per family covers every weight used on the site.
const heading = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-heading",
  weight: "200 800",
  display: "swap",
});

const body = localFont({
  src: "./fonts/Manrope-Variable.woff2",
  variable: "--font-body",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "BHAKKADG'S — Pop the World",
  description:
    "BHAKKADG'S is a premium, globally-inspired popcorn brand. Thai Chilli, Classic Butter Flavour, Portugal Peri-Peri, Italian Cheese and Indian Masala — small-batch, bold-flavoured popcorn made for bhakkads everywhere.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${heading.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {/* Covers the page before first paint right after the launch countdown, so the curtain reveal is seamless. */}
        <script dangerouslySetInnerHTML={{ __html: coverScript(getLaunchAt()) }} />
        <CartProvider>
          <ScrollToTop />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BackToTop />
          <LaunchIntro />
          <LaunchReveal />
        </CartProvider>
        {/* Vercel Web Analytics: cookie-free page views, see the Analytics tab in Vercel. */}
        <SiteAnalytics />
      </body>
    </html>
  );
}
