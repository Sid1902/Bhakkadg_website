# BHAKKADG'S — Premium Popcorn Showcase Site

A premium, globally-inspired product showcase site for **BHAKKADG'S** popcorn — built with Next.js (App Router), Tailwind CSS v4, shadcn/ui and Framer Motion.

This is a **showcase site**, not an ecommerce store: there's no cart, checkout, or login. Its job is to introduce the brand, showcase the 5 flavours, and drive retailers/customers to get in touch.

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4** for styling, with a custom flavour-driven design system
- **shadcn/ui** for base primitives (button, etc.) — extendable with any [21st.dev](https://21st.dev/community/components) registry component via `npx shadcn@latest add "<21st.dev url>"`
- **Framer Motion** for scroll reveals, hover/magnetic interactions, and page transitions
- **lucide-react** for icons (note: this installed version dropped brand logos like Instagram/Facebook/X — hand-rolled outline glyphs live in `src/components/social-icons.tsx`)

## Project Structure

```
src/
  app/
    layout.tsx          Root layout — fonts, Navbar, Footer, Back-to-top
    page.tsx             Home
    about/page.tsx        About
    products/page.tsx      Products grid
    flavours/page.tsx      Per-flavour themed sections (chameleon theming)
    contact/page.tsx       Contact form, FAQ, newsletter
    globals.css           Design tokens, brand utilities, animations
  components/            Shared UI (Navbar, Footer, ProductCard, PackVisual, etc.)
  lib/
    flavours.ts          All flavour data — description, ingredients, spice/taste, colors
    site.ts               Site-wide constants — nav links, contact info, socials
public/                  Static assets (see Images section below)
```

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Images — Replacing Placeholders

**No product photography is wired in yet.** Every pack shown on the site (`PackVisual` component) is a stylised CSS/SVG stand-in generated from each flavour's real brand colours — it's a placeholder, not a template graphic.

To swap in your real pack photography:

1. Export each pack as a transparent PNG (packshot on transparent background works best).
2. Drop them into `public/images/products/` using these exact filenames:
   - `thai-chilli.png`
   - `classic-butter.png`
   - `portugal-peri-peri.png`
   - `italian-cheese.png`
   - `indian-masala.png`
3. In `src/components/pack-visual.tsx`, replace the placeholder markup with a Next.js `<Image src={\`/images/products/${flavour.slug}.png\`} .../>`.

Add your logo to `public/images/logo.svg` (or `.png`) and swap it into the "B" mark in `src/components/navbar.tsx`.

## Content — Replacing Placeholders

Some content was written to keep the build moving and is clearly placeholder:

- **Contact details** (`src/lib/site.ts`) — email, phone, address, social links are placeholders. Update with real details.
- **Testimonials** (`src/app/about/page.tsx`) — labeled "Placeholder Customer", swap for real reviews.
- **Google Map** — the Contact page has a placeholder map panel; swap for a real embed once you have a confirmed address.

## Contact Form & Newsletter (Resend)

Both forms email the business inbox through Resend (shared helper: `src/lib/email-server.ts`). Subjects are prefixed so they're easy to tell apart and filter:

- `[Enquiry] New enquiry from <name> – <trade name> (<type>)` — contact form (`src/app/api/contact/route.ts`)
- `[Newsletter] New subscriber: <email>` — "Let's Stay Connected" sign-up (`src/app/api/newsletter/route.ts`)

### Contact form details

The contact form posts to `src/app/api/contact/route.ts`, which validates the input and emails the enquiry via [Resend](https://resend.com). The email's Reply-To is the visitor's address, so replying in your inbox answers them directly.

Spam protection: a hidden honeypot field, a minimum fill time (3 s), field validation (shared in `src/lib/contact.ts`), and a light per-IP rate limit. If sending fails, the visitor sees an error instead of a false "Thanks".

Setup — see `.env.example`:

1. Create a Resend account (with the inbox that should receive enquiries) and an API key.
2. Locally: put `RESEND_API_KEY=...` in `.env.local`.
3. Production: add `RESEND_API_KEY` in Vercel → Project → Settings → Environment Variables, then redeploy.
4. Once your domain is verified in Resend, set `CONTACT_FROM_EMAIL` (e.g. `BHAKKADG'S <enquiries@yourdomain.com>`).

## Deploying

**Vercel (recommended, zero-config for Next.js):**

```bash
npm i -g vercel
vercel
```

**Static/other hosts:** run `npm run build` then `npm run start`, or use `next export`-compatible hosting if you convert to static export (note: the contact form's client-side interactivity still works either way; only a real backend endpoint requires a server).

## Future Improvements

- Wire the contact form and newsletter signup to a real backend/email service
- Swap all placeholder pack visuals and testimonials for real assets/content
- Add real Google Maps embed once address is confirmed
- Consider adding a blog/recipes section for SEO
- If/when ecommerce is introduced: flavour data in `src/lib/flavours.ts` is already structured per-product, making it straightforward to extend with pricing, variants and a cart later
