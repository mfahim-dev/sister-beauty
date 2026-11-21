# DESIGN.md

The visual and UX direction for Sister Beauty Studio. Every UI change follows this file. If something here is wrong for a real case, change this file first and then the code.

## What we moved away from

The first version was built from the default patterns of AI-generated landing pages. Don't bring any of them back:

- the `Sparkles` icon as logo and decoration
- pill "eyebrow" badges with an icon above every heading
- pink gradient `rounded-3xl` cards with `backdrop-blur` and a shadow around every section
- auto-rotating hero carousels
- "icon in a circle + title + one line" feature tiles
- unverified trust claims ("5.0 Star Rating", "Medical-Grade Hygiene", "Rome's Premier")
- luxury filler words: sanctuary, effortless, elevate, flawless, bespoke
- AI-generated photos
- hover lift/scale on cards
- uppercase tracked labels
- a rose-gold + wine + gold + emerald + amber palette

The obvious replacement is also a template. Cream background, high-contrast serif, terracotta accent, hairline-ruled newspaper layout: that is today's most common AI look. We avoid it too.

## Direction: "Lash map"

Before every full set, a lash artist draws a **lash map**: the arc of the eyelid divided into zones, each labelled with a length in millimetres (8, 9, 10, 11…). It's the most characteristic object in this craft, and no other kind of business has it.

The lash map is the site's one signature element. It appears large in the home hero and small as the logo mark, and it shapes the booking flow ("map your appointment"). Everything around it stays quiet, precise and practical, like a well-run studio.

Three tests for every screen:
1. **Specific.** Could this only be a lash & brow studio, and only this one?
2. **Quiet.** Is the lash map (or the main action) the only loud thing? Remove one accessory.
3. **Fast to book.** On a phone, can a returning client get from the home page to a confirmed slot in under a minute?

## Tokens

Tokens are CSS variables in `client/src/styles/index.css`, mapped to Tailwind names in `tailwind.config.cjs`. Components use only the Tailwind names, never raw hex values or Tailwind's default palette. Because the tokens are variables, a different studio (multi-tenant) can re-theme the site by overriding them.

### Colour

| Tailwind name | Value | Role |
| --- | --- | --- |
| `porcelain` | `#F6F6F4` | page background, a neutral white (not cream) |
| `surface` | `#FFFFFF` | inputs, booking panels, modals |
| `sunken` | `#ECECE8` | alternating bands, disabled fills |
| `lash` | `#000000` | text, lash-map strokes, primary buttons. True black, because lashes are black. |
| `lash-soft` | `#55555A` | secondary text (≥ 7:1 on white, ≥ 6:1 on `sunken`) |
| `rule` | `#000` at 14% | borders and dividers |
| `patch` | `#CEC8F4` | lavender of under-eye gel pads: selected slot, highlighted lash-map zone, focus fill. A fill only, never text. |
| `patch-ink` | `#3D2E9C` | links, focus ring, small emphasis on light backgrounds |
| `ok` / `warn` / `error` | `#1F6B45` / `#8A5A00` / `#B3261E` | status text and borders only |

There's no pink, rose-gold or terracotta. Warmth comes from real photos once they exist.

### Type

- **Display: Gloock** (Google Fonts, 400). It's a sharp, high-contrast face with a slightly quirky cut. Use it for page titles, section titles, the wordmark and prices, and nowhere smaller than 22px.
- **Text: Albert Sans** (400/500/600/700). Use it for everything else, with `font-variant-numeric: tabular-nums` on prices, times and lash-map lengths.
- Scale (≈1.25): 13 / 15 / 17 / 21 / 27 / 34 / 43 / 54 / 68 px. Body 17px, line-height 1.55, measure ≤ 66ch. Headings use line-height 1.05–1.15 and tracking −0.01em.
- Use sentence case only. No all-caps labels, no single word in italics or colour inside a headline, no "eyebrow" labels above headings.

### Shape and depth

Radius follows hierarchy, not one value for everything:
- controls (buttons, inputs, slot buttons): `8px`
- booking step panels and modals: `16px`
- images: `0`

There are no shadows, except one on modals. There are no gradients, glass or blur. Separate things with space first, a `sunken` band second and a `rule` border last.

### Spacing and layout

- 4px base. Section padding is 96px desktop / 56px mobile. Gutter is 20px mobile / 40px desktop. Max width is 1200px.
- Text is left-aligned everywhere. Nothing is centred except single-line empty states.
- The home hero is asymmetric: copy on the left (5 of 12 columns), lash map on the right (7 of 12). On mobile the map goes above the headline at full width.

### Motion

- One orchestrated moment: on first load of the home page, the lash map draws its lashes from the inner to the outer corner (≈900ms). Nothing else animates on its own.
- Motion in response to actions is welcome: a step opening, a slot being selected, a modal appearing. Use 150–200ms `ease-out` fades or height changes.
- No scroll-triggered fade-ups, hover lifts or carousels. Respect `prefers-reduced-motion` (the lash map renders fully drawn).

### Icons

Use Lucide sparingly, only where a word wouldn't work as well: close, chevrons, phone, map pin, external link, check on a verified email. Never put an icon on a heading or feature. Don't add `→` to links or buttons.

## Logo

The logo is the **wordmark "Sister Beauty" in Gloock**, with no symbol. Earlier marks (sparkles, then two closed-eye lash lines) read as clip-art next to the type. The lash map already carries the visual identity, so the logo stays typographic.

- **Header and small spaces:** wordmark only.
- **Footer, receipt, emails and anywhere with room:** the wordmark with the descriptor "Lash & brow studio, Roma" underneath in Albert Sans at 0.4× the wordmark size.
- It's built in `components/ui/Logo.jsx` with `currentColor`, so it works in black on porcelain and white on black. Never set it in another font, add effects, or put an icon beside it.

## Imagery

- Real photos only: the studio's own work and room, taken from Instagram originals. 4:5 for work, 3:2 for the room, with descriptive `alt` text ("Classic lash set, 9–11 mm, C curl").
- Until real photos exist, **don't show image slots at all**. The lash map carries the hero, and the gallery section is hidden while `siteConfig.gallery` is empty. **Never use AI images, even as placeholders.**

## Voice

- First person plural, from the sisters: "We take one client at a time."
- Be specific and practical: durations, prices, what to do before coming, how long results last, when to book an infill.
- Name things by what people do: "Book", "Change time", "Cancel booking", not "Submit" or "Lookup".
- Errors say what happened and what to do next, with no apologising. Empty states invite the next action.
- Italian is written as Italian, not translated literally from English. A visitor whose browser is in Italian sees Italian first.

## Page patterns

**Navbar.** Logo on the left. Then Prices, Studio and Contact as text links, an EN/IT switch, and a black "Book" button. On mobile: logo, Book, menu; the menu is a full-width sheet with large links. Privacy is in the footer only.

**Home.** (1) Hero: headline, one sentence, "Book an appointment" and a "See prices" link, address and opening hours as plain text, and the large animated lash map. (2) Prices: lashes and brows side by side as two short menus. (3) "Before you come": three plain sentences of practical advice. (4) Visit: address, hours, phone and WhatsApp. (5) Gallery, only when real photos exist.

**Prices (`/services`).** One menu grouped by category (Lashes, Brows, Other) from the `Service.category` field. Each row has the name, a one-line description, duration, price and a "Book" link that opens booking with that treatment selected.

**Studio (`/about`).** The sisters' story in their own words, and a short list of facts the owners have confirmed. No pillars, ratings or icons.

**Contact.** Large tappable rows for address (opens maps), WhatsApp, phone, email and Instagram. Hours as a table.

**Booking (`/booking`).** A real sequence, so numbered steps are right here: **1 Treatment → 2 Day and time → 3 Your details → 4 Confirm.**
- A completed step collapses to a one-line summary with a "Change" button.
- Day picker: a strip of the next 14 days. Days with free slots are selectable and show how many times are free; the rest are disabled. A calendar for later dates sits behind "Later dates".
- Times are a grid of 8px-radius buttons. The selected time uses a `patch` fill.
- Email verification is inline under the email field.
- Desktop: a summary panel on the right. Mobile: a sticky bottom bar with the chosen treatment, price, time and step count.
- Choosing a treatment or a time moves straight to the next step. Only the details step has a Continue button.

**Manage booking (`/booking/manage`).** Enter the booking reference to see the appointment, then change the time, cancel or print the receipt. It reuses the booking flow's day and time pickers.

**Admin.** Keep it dense and functional. Admin pages use the same tokens through legacy aliases in `tailwind.config.cjs` (`rosegold-*`, `wine`, `warmgrey`, `gold`, `rose-*`, `amber-*`, `emerald-*`), so they re-colour without a rewrite. Replace the aliases with real token names when each admin component is split out of `AdminDashboard.jsx`.

## Components (`client/src/components/ui/`)

`Logo`, `LashMap`, `Button` (primary black / secondary outline / quiet text), `Field` (label, control, hint, error wired with `aria-describedby`), `Container`, `PriceList`, `Notice` (ok / warn / error, `role="status"` or `role="alert"`). Use these instead of copying class strings.

## Accessibility (non-negotiable)

- Contrast ≥ 4.5:1 for text. Never put text in `patch`.
- Tap targets ≥ 44×44px. Inputs are ≥ 16px (prevents iOS zoom).
- Focus ring: 2px `patch-ink`, offset 2px, on every interactive element.
- Form errors are announced and linked to their fields. Step changes move focus to the new step's heading.
- `<html lang>` follows the selected language. The lash map is decorative (`aria-hidden`) and its meaning is also given in text.
