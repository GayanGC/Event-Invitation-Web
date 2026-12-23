# EventFlow — Digital Event Invitation Platform

A Next.js App Router platform for creating, customizing, and sharing luxury digital event invitations with live card previews, multi-language support (`en`, `si`, `ta`), personalized guest links, QR check-in, and RSVP tracking — built for **KINSHIP 27** (`contactkinship27@gmail.com`).

## Tech Stack

- **Framework:** Next.js `16.2.12` (App Router, `next build --webpack`)
- **UI & Styling:** React `19.2.4`, Tailwind CSS v4, `lucide-react`, `recharts`
- **Database & Auth:** MongoDB (`mongoose`), NextAuth v5 (`next-auth`), `bcryptjs`
- **Utilities:** `zod`, `qrcode`, `resend`

## Template Catalog & Asset Mapping

Curated templates are defined in [`lib/templates.ts`](lib/templates.ts) and paired with WebP assets in `public/assets/templates/`:

| Template ID | Name | Category | Assets (`public/assets/templates/...`) |
| --- | --- | --- | --- |
| `royal-burgundy-kandyan` | Royal Burgundy Kandyan *(untouched)* | Wedding | `royal-burgundy/velvet-curtain.webp`, `royal-burgundy/floral-top-left.webp`, `royal-burgundy/floral-bottom-right.webp`, `royal-burgundy/kandyan-couple.webp` |
| `wedding-udarata-poruwa` | Udarata Royal Poruwa | Wedding | `udarata-poruwa/pahana-lamp.webp`, `udarata-poruwa/floral-bottom-right.webp` |
| `wedding-blush-garden` | Blush Rose Garden | Wedding | `blush-garden/floral-top-left.webp`, `blush-garden/floral-bottom-right.webp`, `blush-garden/botanical-oval-frame.webp`, `blush-garden/wax-seal.webp` |
| `wedding-emerald-noir` | Midnight Emerald Foil | Wedding | `emerald-noir/floral-top-left.webp`, `emerald-noir/floral-bottom-right.webp` |
| `party-neon-velvet` | Neon Velvet Afterparty | Party | `neon-velvet/bg-glow.webp`, `neon-velvet/champagne-crest.webp` |
| `party-midnight-gold` | Midnight Gold Soirée | Party | `midnight-gold/gold-border.webp`, `midnight-gold/wax-seal.webp` |
| `party-obsidian-toast` | Obsidian Champagne Toast | Party | `obsidian-toast/art-deco-frame.webp`, `obsidian-toast/charcoal-paper-bg.webp` |
| `reunion-botanical-garden` | Botanical Courtyard | Get-Together | `reunion-botanical-garden/floral-top-left.webp`, `reunion-botanical-garden/floral-bottom-right.webp`, `reunion-botanical-garden/crest-frame.webp` |
| `reunion-heritage-navy` | Heritage Batch Crest | Get-Together | `reunion-heritage-navy/navy-paper-bg.webp`, `reunion-heritage-navy/gold-crest-border.webp` |
| `reunion-champagne-brunch` | Golden Hour Reunion | Get-Together | `reunion-champagne-brunch/brunch-corners.webp` (frame), `reunion-champagne-brunch/wax-seal.webp` |

## Key Routes & Flows

- `/` & `/#templates`: Landing page and curated template showcase (`components/landing/TemplatesSection.tsx`).
- `/create`: Public live card studio with category tabs, visual template picker (`TemplatePickerGrid.tsx`), live watermarked preview (`DesignerInvitationCard.tsx`), sealed/opened envelope toggle, language switcher, and inline sign-up/login before saving.
- `/customize/[eventId]`: Authenticated card customization editor for saved events.
- `/invite/[token]`: Personalized guest invitation link with envelope reveal, event details, venue map, and RSVP/wish submission flow (`/api/invites/[token]`, `/api/invites/[token]/wish`, `/api/invites/[token]/checkin`).
- `/dashboard` & `/dashboard/[eventId]`: Host dashboard for guest list management, RSVP analytics, and package unlocking.
- `/admin`: Admin overview and order/plan management.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and configure your values:
   ```bash
   cp .env.local.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Type-check and build for production:
   ```bash
   npx tsc --noEmit
   npm run build
   npm start
   ```

### Environment Variables

See `.env.local.example` for the full template (never commit secrets):

- `MONGODB_URI`: MongoDB Atlas or local MongoDB connection string.
- `NEXTAUTH_SECRET` & `NEXTAUTH_URL`: NextAuth session secret and base URL.
- `NEXT_PUBLIC_APP_URL` & `NEXT_PUBLIC_APP_NAME`: Public app URL and display name.
- Optional integrations: `RESEND_API_KEY`, `EMAIL_FROM`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

### Asset Optimization (`sharp`)

Template overlays, corner florals, frames, and seals in `public/assets/templates/` are stored as optimized `.webp` files. Transparent overlay layers (such as `brunch-corners.webp` at `675x900`, `crest-frame.webp`, and `floral-*.webp`) must preserve their alpha channel (`hasAlpha: true` via `.ensureAlpha().webp(...)` in `sharp`) so they composite cleanly over card gradients without opaque boxes.

## Vercel Deployment Notes

- Build command: `npm run build` (runs `next build --webpack`).
- Configure all required environment variables (`MONGODB_URI`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_NAME`) in the Vercel project settings for Production and Preview environments.

## QA & Release Notes

- **Hydration Fix (`#418`):** Moved client-relative `new Date()` defaults and countdown calculations into `useEffect` (`app/create/page.tsx`, `DesignerInvitationCard.tsx`, `RoyalBurgundyCard.tsx`) and enforced `timeZone: "UTC"` for date formatting (`DesignerInvitationCard.tsx`, `VelvetCurtainReveal.tsx`, `RoyalBurgundyCard.tsx`) to eliminate SSR/client hydration mismatches.
- **Corner-Floral Spacing:** Adjusted `floral-top-left.webp` sizing, corner offsets, and container padding in `TemplatePickerGrid.tsx` and `DesignerInvitationCard.tsx` so `Midnight Emerald Foil` (`wedding-emerald-noir`) florals stay clear of `"LUXURY DARK"` and `"AN INVITATION FOR • HONORED GUEST"`.
- **Contrast Scrims:** Added frosted pill backdrops (`backdrop-blur-sm`) on sealed envelope header labels in `DesignerInvitationCard.tsx` so `"AN INVITATION FOR • HONORED GUEST"` and `"GET-TOGETHER INVITATION"` maintain clear contrast over upper floral clusters in `Botanical Courtyard` (`reunion-botanical-garden`).
- **Golden Hour Reunion (`reunion-champagne-brunch`):** Added and wired optimized `brunch-corners.webp` (`675x900`, `hasAlpha: true`) as `frame` in `lib/templates.ts`.
