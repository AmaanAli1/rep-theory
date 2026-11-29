<div align="center">

# REP THEORY

### Gear and training programs built for the last rep.

[![Live site](https://img.shields.io/badge/live-rep--theory.vercel.app-ff5a1f?style=for-the-badge&logo=vercel&logoColor=white)](https://rep-theory.vercel.app)
[![A2 report](https://img.shields.io/badge/A2_report-PDF-0e0e0e?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](docs/Rep-Theory-A2-Report-Portfolio.pdf)
[![A3 report](https://img.shields.io/badge/A3_report-PDF-0e0e0e?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](docs/Rep-Theory-A3-Report-Portfolio.pdf)
[![Security headers](https://img.shields.io/badge/security_headers-A-0e0e0e?style=for-the-badge)](https://securityheaders.com/?q=https%3A%2F%2Frep-theory.vercel.app)
[![CI](https://img.shields.io/github/actions/workflow/status/AmaanAli1/rep-theory/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI)](https://github.com/AmaanAli1/rep-theory/actions/workflows/ci.yml)
[![Tests](https://img.shields.io/badge/tests-108_passing-2ea44f?style=for-the-badge&logo=vitest&logoColor=white)](#-testing)

![Next.js](https://img.shields.io/badge/Next.js_16-0e0e0e?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-0e0e0e?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-0e0e0e?style=flat-square&logo=typescript&logoColor=3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-0e0e0e?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Stripe](https://img.shields.io/badge/Stripe_(test_mode)-0e0e0e?style=flat-square&logo=stripe&logoColor=635BFF)
![Vercel](https://img.shields.io/badge/Vercel-0e0e0e?style=flat-square&logo=vercel&logoColor=white)
![Upstash Redis](https://img.shields.io/badge/Upstash_Redis-0e0e0e?style=flat-square&logo=redis&logoColor=FF4438)
![Vitest](https://img.shields.io/badge/Vitest-0e0e0e?style=flat-square&logo=vitest&logoColor=6E9F18)
![Playwright](https://img.shields.io/badge/Playwright-0e0e0e?style=flat-square&logo=playwright&logoColor=2EAD33)

**CP340-B · E-commerce · Wilfrid Laurier University · Fall 2026**

[Live site](https://rep-theory.vercel.app) · [Assignment 2](#-assignment-2-checklist) · [Features](#-features) · [Architecture](#-architecture) · [Getting started](#-getting-started) · [Roadmap](#-roadmap)

![Rep Theory homepage](docs/screenshot.png)

</div>

---

## 📌 About

Rep Theory is a concept e-commerce store for **lifting gear** (straps, wraps, cable attachments, clips) and **12-week training programs**. Anyone can do the first rep; we make gear and plans for the one after you want to quit.

Built for CP340-B: **Assignment 1** launched the storefront; **Assignment 2** added a working cart, Stripe checkout (one-time purchases and a monthly coaching subscription), content marketing, social media and SEO. Assignment 3 (analytics and engagement) is next.

> [!NOTE]
> **Rep Theory is not a real brand.** Products, prices, programs and the coach are made up for the course. Checkout runs in **Stripe test mode**: no real money moves and nothing ships. Pay with `4242 4242 4242 4242`, any future date, any CVC.

---

## 👥 Team

| | Name | Role |
|:-:|---|---|
| 01 | **Amaan Ali** | **Lead developer · Full stack.** Designed and built the site end to end: storefront, cart and mini cart, Stripe checkout with subscriptions, journal, SEO, design system and Vercel deployment |
| 02 | **Ronnie Abed** | Payment testing and SEO evidence |
| 03 | **Harsh Koli** | Content marketing plan, social media strategy and report editing |

All three of us are BSc Computer Science students at Wilfrid Laurier University.

---

## ✅ Assignment 1 checklist

| Requirement | Where it lives | Status |
|---|---|:-:|
| Home page | [`/`](https://rep-theory.vercel.app/) | ✅ |
| Blog page | [`/blog`](https://rep-theory.vercel.app/blog) | ✅ |
| Introductory post on the site's purpose | [`/blog/welcome`](https://rep-theory.vercel.app/blog/welcome) | ✅ |
| About page | [`/about`](https://rep-theory.vercel.app/about) | ✅ |
| Product page, 5+ products/services | [`/equipment`](https://rep-theory.vercel.app/equipment) (6) + [`/programs`](https://rep-theory.vercel.app/programs) (4) | ✅ 10 |
| Privacy settings | [`/privacy`](https://rep-theory.vercel.app/privacy) · [cookie settings](https://rep-theory.vercel.app/privacy#cookie-settings) · security headers | ✅ |

---

## ✅ Assignment 2 checklist

| Requirement | Where it lives | Status |
|---|---|:-:|
| Shopping cart: add, remove, update, persists across pages, details + totals | [`/cart`](https://rep-theory.vercel.app/cart) · mini cart from **CART** in the header | ✅ |
| Payment gateway: secure checkout + order confirmation | Stripe Checkout (test mode) → `/checkout/success` · `/checkout/cancelled` | ✅ |
| SEO: keywords, meta titles/descriptions, alt text | Every page's metadata · [`/sitemap.xml`](https://rep-theory.vercel.app/sitemap.xml) · [`/robots.txt`](https://rep-theory.vercel.app/robots.txt) · JSON-LD | ✅ |
| Content marketing: 3 original blog posts | [`/blog`](https://rep-theory.vercel.app/blog) (3 × ~560 words + intro post) | ✅ |
| Social media: icons/feed | Footer icons · "Follow the build" section on [`/`](https://rep-theory.vercel.app/) and [`/blog`](https://rep-theory.vercel.app/blog) | ✅ |
| Plans, strategy, evidence + report | Group report (PDF) | 📝 |

---

## ✅ Assignment 3 checklist

| Requirement | Where it lives | Status |
|---|---|:-:|
| Live chat / contact form with instant auto-reply | **Ask us** button on every page · [`/contact`](https://rep-theory.vercel.app/contact) | ✅ |
| Customer reviews, visible and functional | Reviews section on every product and program page | ✅ |
| Recommended / popular items | "Recommended for you" on [`/`](https://rep-theory.vercel.app/), product pages and the cart | ✅ |
| Analytics | Vercel Web Analytics + Google Analytics 4 (after cookie consent) | ✅ |
| Security (2+ measures) | SSL/HSTS, Vercel Firewall, rate limits, CSRF checks, honeypots, 2FA on admin accounts | ✅ |
| Sustainability section + eco vendors | [`/sustainability`](https://rep-theory.vercel.app/sustainability) | ✅ |
| Trends analysis, analytics results + report | [Project report (PDF)](docs/Rep-Theory-A3-Report-Portfolio.pdf) | ✅ |

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

**🏋️ Storefront**
- Animated "past the failure line" hero, built in code instead of stock video
- Blueprint SVG drawing for every product
- Gear pages where the drawing updates live with **colour, size, grip, length and custom text**
- Category accordion and a sticky, scroll-aware Equipment nav

</td>
<td width="50%" valign="top">

**📋 Programs**
- 12-week block overview with deloads and a diet break
- Sample weeks whose gear tags link to products
- Sample day of eating, FAQs, and a plan comparison table
- 1:1 coaching page, plus a free assessment marked as coming soon

</td>
</tr>
<tr>
<td width="50%" valign="top">

**📝 Journal**
- 4 posts: setting up lifting straps, deload weeks, cutting without losing strength, and the intro post
- Topic filters (kept in the URL, e.g. `/blog?topic=training`) that highlight matching posts
- **Scroll-spy** contents, diagrams, "gear in this post" cards and share links (X, Facebook, LinkedIn, copy)

</td>
<td width="50%" valign="top">

**🔒 Privacy & security**
- First-visit **cookie banner**: optional cookies off by default
- **Cookie settings** saved in `localStorage`, synced across tabs
- PIPEDA-based privacy policy
- CSP, HSTS, X-Frame-Options and 3 more headers, rated **A**

</td>
</tr>
<tr>
<td width="50%" valign="top">

**🛒 Cart & checkout**
- Cart saved in the browser and re-validated on every read
- Slide-in **mini cart**, quantity steppers with a floor of 1, remove with an **Undo**
- Free-shipping progress bar ($75 of gear), 13% Ontario HST, shipping as its own line
- **Stripe Checkout** in test mode: one-time items and a **monthly coaching subscription** in one cart
- Order confirmed page built from Stripe's own record (order number, email, ship-to, card ending)
- Guest checkout, plus a "Read before you pay" panel of Stripe test cards (approved, declined, 3D Secure)

</td>
<td width="50%" valign="top">

**📣 SEO & social**
- Unique title, description, keywords and canonical URL on every page
- Open Graph + Twitter cards with a generated share image
- `sitemap.xml`, `robots.txt`, JSON-LD for Organization, Product and BlogPosting
- Alt text on every product drawing and diagram
- Instagram-style "Follow the build" profile with 6 planned posts and 4 content pillars; footer icons

</td>
</tr>
</table>

**♿ Accessibility:** keyboard-friendly drawers (Esc to close, focus stays inside), `aria` states on toggles and accordions, skip link, and `prefers-reduced-motion` respected everywhere.

---

## 🏗 Architecture

### How it's built and served

```mermaid
flowchart LR
    Dev["💻 Developer<br/>git push"] --> GH["GitHub<br/>main branch"]
    GH -->|webhook| Build["Vercel build<br/>next build"]
    Build -->|"pre-renders every page<br/>(static + SSG)"| CDN["Vercel Edge CDN<br/>+ security headers"]
    CDN -->|HTML, CSS, JS| Browser["🌐 Visitor's browser"]
    Browser -->|hydrates| Client["Client components<br/>cart · drawer · gear customizer<br/>cookie banner · scroll spy"]
    Client <-->|cart + consent| LS[("localStorage")]
    Client -->|"POST /api/checkout"| API["Serverless function<br/>re-prices the cart"]
    API -->|Checkout Session| Stripe["Stripe (test mode)"]
```

Almost every page is **pre-rendered at build time** and served as static HTML from Vercel's CDN. Only two routes run server code: `/api/checkout` (creates the Stripe session) and `/checkout/success` (reads the paid session back from Stripe). There's no database: the cart lives in the browser and Stripe is the record of payment.

### Checkout flow

```mermaid
sequenceDiagram
    actor C as Customer
    participant Cart as Cart / mini cart
    participant API as /api/checkout
    participant S as Stripe Checkout
    participant OK as /checkout/success

    C->>Cart: Checkout
    Cart->>API: cart lines (slug, qty, options)
    API->>API: validate + re-price from catalog.ts<br/>(never trusts browser prices)
    API->>S: create session (items, shipping, HST,<br/>subscription if coaching)
    S-->>Cart: hosted checkout URL
    C->>S: email, address, test card
    S-->>OK: redirect with session_id
    OK->>S: retrieve session (paid?)
    OK-->>C: order number, receipt, next steps
```

The secret key only exists on the server (`STRIPE_SECRET_KEY`, test keys only). Card details are typed on Stripe's page, never ours.

### One data source, every page

```mermaid
flowchart TD
    Catalog[("data/catalog.ts<br/>6 gear · 4 programs")]
    Journal[("data/journal.ts<br/>posts")]

    Catalog --> Home["/ Home<br/>accordion + program picker"]
    Catalog --> Equip["/equipment"]
    Catalog --> Gear["/equipment/[slug]<br/>generateStaticParams → 6 pages"]
    Catalog --> Progs["/programs"]
    Catalog --> Prog["/programs/[slug]<br/>generateStaticParams → 4 pages"]
    Journal --> Blog["/blog"]
    Journal --> Post["/blog/[slug]<br/>3 posts + /blog/welcome"]
    Catalog --> Pricing["lib/pricing.ts<br/>cart + Stripe totals"]
```

To add a product, add one entry to `src/data/catalog.ts`. Its card, detail page, related links and sample-week tags are all generated from that entry.

### Page shell

```mermaid
flowchart TB
    subgraph Layout["app/layout.tsx (every page)"]
        direction TB
        Header["SiteHeader<br/>hides on scroll"] --> Main["&lt;main&gt; page content"]
        Main --> Footer["SiteFooter"]
        Header --> Drawer["CartDrawer + AddedPopup"]
        Floating["BackToTop · ProjectNote · CookieBanner · ScrollReset"]
    end
```

### Cookie consent flow

```mermaid
sequenceDiagram
    actor V as Visitor
    participant B as CookieBanner
    participant S as lib/consent.ts
    participant L as localStorage
    participant P as CookieSettings (/privacy)

    V->>B: First visit
    B->>S: useConsent()
    S->>L: read "rt-cookie-consent"
    L-->>S: null (no choice yet)
    S-->>B: show banner
    V->>B: Reject all / Accept all / Customize
    B->>S: saveConsent(choice)
    S->>L: write choice + timestamp
    S-->>P: change event (same tab + other tabs)
    Note over B,P: Banner hides everywhere, settings show "Saved"
```

---

## 🗂 Project structure

```
cp340/
├── next.config.ts              # Security headers (CSP, HSTS, X-Frame-Options…)
└── src/
    ├── app/                    # Routes (Next.js App Router)
    │   ├── layout.tsx          # Shell: header, footer, banner, project note + SEO defaults
    │   ├── template.tsx        # Fade-up page transition on every navigation
    │   ├── page.tsx            # /
    │   ├── equipment/          # /equipment, /equipment/[slug]
    │   ├── programs/           # /programs, /programs/[slug]
    │   ├── blog/               # /blog, /blog/[slug], /blog/welcome
    │   ├── about/              # /about
    │   ├── privacy/            # /privacy (+ #cookie-settings)
    │   ├── cart/               # /cart
    │   ├── api/checkout/       # POST: validate, re-price, create Stripe session
    │   ├── checkout/           # /checkout/success, /checkout/cancelled
    │   ├── sitemap.ts · robots.ts · opengraph-image.tsx
    │   └── globals.css         # Design tokens, shared animations
    ├── components/             # CartView, CartDrawer, TestCards, QtyStepper, GearCustomizer,
    │                           # JournalList, ShareBar, SocialBand, ScrollSpyToc, CookieBanner…
    ├── data/
    │   ├── catalog.ts          # Products + programs (single source of truth)
    │   └── journal.ts          # Blog posts + contact emails
    └── lib/
        ├── cart.ts             # Cart store (localStorage + useSyncExternalStore)
        ├── pricing.ts          # Validation, shipping, HST: shared by browser and server
        ├── stripe.ts           # Server-only Stripe client (refuses live keys)
        ├── useCartActions.ts   # Shared checkout + remove/undo logic
        ├── site.ts             # Site URL + social profiles
        └── consent.ts          # Cookie consent store
```

### Design tokens

| Token | Hex | Used for |
|---|---|---|
| `ink` | `#0e0e0e` | Text, dark bands |
| `chalk` | `#eceae4` | Page background |
| `accent` | `#ff5a1f` | Highlights, hover shadows |
| `ember` | `#b8400f` | Links on hover, numbering |
| `caution` | `#f2c94c` | Project note tab, test-mode notes |

Type: **Big Shoulders Display** (headlines) · **IBM Plex Sans / Mono** (body, labels) · **Instrument Serif** (pull quotes)

---

## 🚀 Getting started

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/AmaanAli1/rep-theory.git
cd rep-theory
cd cp340
npm install
npm run dev
# or: yarn dev · pnpm dev · bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser. The page auto-updates as you edit files in `src/`.

**Checkout needs a Stripe test key.** Create `.env.local` in the project root (it's git-ignored, never commit it):

```bash
STRIPE_SECRET_KEY=sk_test_...        # Stripe Dashboard → Developers → API keys (test mode)
# NEXT_PUBLIC_SITE_URL=http://localhost:3000   # optional; defaults to the live URL
KV_REST_API_URL=...                  # reviews + contact messages (Vercel → Storage → Upstash Redis)
KV_REST_API_TOKEN=...
NEXT_PUBLIC_GA_ID=G-...              # optional; Google Analytics loads only after cookie consent
```

See [`.env.example`](.env.example). Without Redis the site still runs; reviews and messages just say they're offline.

On Vercel, add the same `STRIPE_SECRET_KEY` under **Settings → Environment Variables** for Production and Preview. The app refuses to start checkout with anything other than an `sk_test_` key.

| Test card | Result |
|---|---|
| `4242 4242 4242 4242` | Payment succeeds |
| `4000 0000 0000 0002` | Declined |
| `4000 0000 0000 9995` | Insufficient funds |
| `4000 0025 0000 3155` | 3D Secure check |

Any future expiry, any CVC, any postal code.

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Production build (also type-checks) |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate route types and run TypeScript |
| `npm test` | Unit + API tests (Vitest) |
| `npm run test:e2e` | Build, start and run the Playwright browser tests |
| `npm run test:all` | Everything CI runs: lint → types → unit → e2e |

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and self-host its Google Fonts.

---

## 🧪 Testing

**108 automated tests**, run on every push and pull request by [GitHub Actions](https://github.com/AmaanAli1/rep-theory/actions/workflows/ci.yml): lint → type check → unit → end-to-end.

| Suite | Count | What it checks |
|---|---|---|
| Unit + API ([Vitest](https://vitest.dev)) | 69 tests · 6 files | Pricing, tax and free shipping; server-side cart validation (tampered prices, fake options); input cleaning and link spam; rate limiting; the reviews and contact endpoints against an in-memory Redis (CSRF 403, validation 422, rate limit 429, offline 503); recommendations; chat answer routing |
| End-to-end ([Playwright](https://playwright.dev)) | 39 runs · 28 scenarios | Every page loads with no errors or sideways scroll (desktop + mobile); cart totals; recommendations; chat, reviews and contact flows; security headers; cookie consent gates Google Analytics; cross-site posts rejected |

The e2e suite runs against a production build and mocks the reviews/contact APIs in the browser, so it needs no Stripe or Redis keys.

```bash
npx playwright install chromium   # first time only
npm run test:all
```

---

## 🛣 Roadmap

- [x] **Assignment 1:** home, product pages, blog + intro post, about, privacy settings
- [x] **Assignment 2:** cart + mini cart, Stripe checkout with subscriptions, order confirmation, 3 blog posts, social section, SEO
- [x] **Assignment 3** (group): live chat + auto-reply, reviews, recommendations, analytics with cookie consent, security hardening, sustainability commitments
- [ ] Live social accounts linked from the site

### 🌱 To be continued: my own learning and development

- [x] **Automated testing:** Playwright end-to-end tests running in GitHub Actions on every push
- [x] **Unit tests** for pricing, tax and shipping logic (plus API routes, recommendations and chat)
- [ ] **Accounts + Stripe customer portal** so coaching subscribers can manage their plan
- [ ] **Performance and accessibility:** push the Lighthouse scores to 100 across the board

---

## 🤖 How I built this

I built Rep Theory with **Claude** (Anthropic) as a design partner and coding assistant, and used the project to level up my own skills.

- **Design:** explored layouts and visual directions on Claude's design canvas, gave feedback through comments, and turned the mockups I picked into real components.
- **Agentic workflow:** worked mockup first, then confirmed the plan, built and tested. Claude helped plan features, write and refactor code, run browser tests at multiple screen sizes, and catch bugs before they reached users.
- **Learning:** I treated it like pair programming with a mentor: asking *why* as well as *how*, from Stripe Checkout sessions and server-side re-pricing to SEO metadata and accessible animations.

I made the product and design decisions, reviewed every change, and tested everything on the live site. Honestly, I had a blast building it.

---

## 📚 Learn more

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs): learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn): an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js). Your feedback and contributions are welcome!

## ▲ Deploy on Vercel

The easiest way to deploy a Next.js app is the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js. This repo is connected to Vercel, so **every push to `main` deploys** to https://rep-theory.vercel.app.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

<div align="center">
<sub>© 2026 Rep Theory · CP340-B group project · Not a real brand</sub>
</div>
