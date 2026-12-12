# aladdin-ui

The shared Aladdin design system for every site on aladdinpop.com: night-sky heroes, khaima (tent) cards, tent dividers, mashrabiya and girih patterns, gold diamond ornaments, the magic carpet, the cursor sparkle and the standard card motion. It was extracted from Aladdin Secure (wp-secure theme).

Demo and docs: https://ui.aladdinpop.com/

## Files (`v1/`)
| File | What |
|---|---|
| `tokens.css` | Colours, type, spacing scale (4/8), shapes, patterns, `@font-face` (self-hosted Cinzel + Inter, `font-display: optional`; preload the two you use) |
| `components.css` | Header, nav, mobile menu, carpet strip, buttons, ornaments, hero, sections + tent dividers, khaima cards, tags, forms, portrait, footer + "More from Aladdin", back-to-top, entrances, cursor |
| `motion.js` | Entrances (IntersectionObserver, once), card 3D tilt, lamp-rub buttons, sparkle trail, header shadow, back to top. ~3 KB, no dependencies |
| `sprite.svg` | Icons and ornaments as `<symbol>`s: lamp, carpet, lantern, crescent, shield, key, scan, code, cart, globe, gauge, wrench, sparkles, arrow, external, menu, github, linkedin |
| `lamp-shield.svg`, `cursor*.svg`, `fonts/` | Mark, cursors, fonts (OFL licences included) |

All classes are prefixed `au-` and all tokens `--au-`. Motion uses only transform/opacity/translate; at rest every element is `transform: none`. `prefers-reduced-motion` turns every loop and entrance off; touch devices get no tilt and no custom cursor.

## Versioning
Semver. `/v1/` is the major line, cached for 7 days (plus stale-while-revalidate), so v1 patches reach every site within a week. Sites that need an exact version vendor a tagged copy (see Next.js below). Fixes and additions inside v1 must stay backwards compatible; a breaking change ships as `/v2/` next to `/v1/`. Release notes in CHANGELOG.md; tag each release (`git tag v1.0.0`).

Deploy: `npm run deploy` (Cloudflare Pages project `aladdin-ui`, custom domain ui.aladdinpop.com).

## Use it

### Plain HTML
```html
<link rel="preload" href="https://ui.aladdinpop.com/v1/fonts/cinzel-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://ui.aladdinpop.com/v1/tokens.css">
<link rel="stylesheet" href="https://ui.aladdinpop.com/v1/components.css">
<script defer src="https://ui.aladdinpop.com/v1/motion.js"></script>
```

### WordPress (theme functions.php or an mu-plugin)
```php
add_action( 'wp_enqueue_scripts', function () {
	$base = 'https://ui.aladdinpop.com/v1/';
	wp_enqueue_style( 'aladdin-ui-tokens', $base . 'tokens.css', array(), null );
	wp_enqueue_style( 'aladdin-ui', $base . 'components.css', array( 'aladdin-ui-tokens' ), null );
	wp_enqueue_script( 'aladdin-ui-motion', $base . 'motion.js', array(), null, array( 'strategy' => 'defer', 'in_footer' => true ) );
} );
```
Site CSS then only adds page layout (enqueue it with `aladdin-ui` as a dependency).

### Next.js (App Router)
In `app/layout.tsx`:
```tsx
<head>
  <link rel="stylesheet" href="https://ui.aladdinpop.com/v1/tokens.css" />
  <link rel="stylesheet" href="https://ui.aladdinpop.com/v1/components.css" />
</head>
...
<Script src="https://ui.aladdinpop.com/v1/motion.js" strategy="afterInteractive" />
```
Or vendor a pinned copy (`npm i github:Ahmed-Aladdin-Khidr/aladdin-ui#v1.0.0`, then copy `node_modules/aladdin-ui/v1` to `public/aladdin-ui/v1` in a prebuild step) for same-origin fonts and no extra DNS lookup. The portfolio does this.

### Sprites
Browsers do not allow `<use href>` across origins. Inline `sprite.svg` once at the top of `<body>` (server-side include, or the vendored copy), then `<svg><use href="#carpet"/></svg>`.

## Building blocks (cheat sheet)
- Header: `.au-header > .au-wrap.au-header-in` with `.au-logo`, `.au-nav` (`aria-current="page"` = khaima pill), mobile `details.au-menu`, and `.au-carpet-band`.
- Hero: `.au-hero` + `.au-stars`, `.au-stars.s2`, `.au-moon`, `.au-tent-bottom`; text `.au-kicker`, `.au-gt`, `.au-lead`; `.au-glass`, `.au-chip`, `.au-gem.{ruby|amber|emerald|sapphire|gold}`, `.au-halo`, `.au-carpet-fly`, `.au-smoke` (SVG stroke).
- Sections: `.au-sec` (+ `--sand`, `--night`) with `.au-arch` for the tent divider; `.au-sec-title`, `.au-orn > i`, `.au-sep`.
- Cards: `.au-grid > .au-card` (+ `--dark`), `.au-ico`, `.au-media`, `.au-tags`, `.au-card-foot`. Add `data-qa-group`/`data-qa-card` for the design QA scan.
- Buttons: `.au-btn` (tent peak), `.au-btn--ghost` (+ `.is-light` on light backgrounds), `.au-btn--sm`.
- Forms: `.au-form > .au-field` (label + input/textarea), honeypot `.au-hp`, `.au-status.is-ok|is-err`.
- Footer: `.au-footer > .au-band`, `.au-foot-grid`, `.au-more` ("More from Aladdin"), `.au-built`.
- Carpet: `<div class="au-carpet-wrap"><i class="au-wind"></i><svg class="au-carpet au-carpet-wave" viewBox="0 0 200 60"><use href="#carpet"/></svg></div>` (wave float, glow, wind trail).
- Motion: add `data-m="smoke|carpet|summon"` to any element; cards, section titles and forms get it automatically. `window.auBurst(x, y, n, spread)` fires a sparkle burst.

## Migration notes (not done yet; steps only)
**wp-secure (Aladdin Secure theme)**
1. Enqueue tokens/components/motion as above; keep style.css only for page layout and scanner-specific parts.
2. Rename classes in templates, patterns and bin/seed.php: `wps-hero`→`au-hero`, `wps-card`→`au-card`, `wps-plans`→`au-grid`, `wps-orn`→`au-orn`, `wps-arch-top`→`au-arch`, `wps-kicker`/`wps-gt`/`wps-lead`/`wps-glass`/`wps-chip`/`wps-gem` → `au-*`, `wp-block-button__link` gets `au-btn`.
3. Delete the ported blocks from style.css (tokens, header, buttons, ornaments, hero, khaima, carpet, card motion, cursor) and assets/js/site.js + motion.js; keep the FAQ genie search.
4. Re-run the design QA scan + Lighthouse; compare screenshots.

**booking (BookWell / Bright Smile, WordPress Playground)**
1. Add the enqueue snippet to the demo mu-plugin in the blueprint.
2. Wrap the booking form in `.au-form`, cards in `.au-grid > .au-card`, buttons `.au-btn`; keep the site's own palette by overriding `--au-*` tokens in its CSS if it should not look like Secure.
3. QA scan + Lighthouse.

**bloom (Bloom & Root, InfinityFree)**
1. Enqueue from the theme (InfinityFree allows external CSS); FTP upload stays with Ahmed.
2. Override `--au-gold`/`--au-teal`/`--au-night` with the plant palette, then swap shop cards and buttons to `au-` classes.
3. QA scan + Lighthouse.

## License
Code MIT. Fonts: SIL Open Font License (see `v1/fonts/OFL-*.txt`).

## Shared contact/discovery dock (v1.2)

Load tokens.css, contact-dock.css and contact-dock.js. Use .au-contact-dock containing an aria-expanded .au-contact-toggle, hidden .au-contact-panel, .au-contact-close, and an optional .au-contact-form with name/email/message/website/site fields and .au-contact-status role=status. The panel is nonmodal: other site controls stay available. It floats on desktop and joins normal page flow on mobile; it does not cover booking forms or keyboards. Escape/close restores focus, touch targets are >=44px, and reduced motion is respected.

The browser sends real enquiries only to the existing contact.aladdinpop.com endpoint. Brevo credentials stay in that Worker. Leads are retained there without an expiry, with truthful queued-versus-notified wording. No email/name/message enters analytics; generate_lead denotes a real saved project enquiry. window.AladdinContact.send supports an explicitly opted-in enquiry from another form without coupling that form to contact delivery.

### Framework localization (v1.2.1)

An adapter may set `window.AladdinContactMessages` before loading the shared script. Supported plain-text keys are `validation`, `saving`, `savedQueued`, `savedNotified` and `failure`; omitted/invalid keys retain English defaults. Values render through textContent, with a500-character bound. WordPress adapters must obtain these messages through `wp.i18n` and generated JSON catalogs, not a second hand-written language switch. Other frameworks use their existing localization system. No WordPress dependency is added to the shared client.

Queued-versus-notified delivery remains truthful. Provider/network internals never become interface text. Failed delivery preserves the form; duplicate submits are ignored while pending. Optional analytics cannot reverse a saved enquiry. Analytics source labels are bounded owned-site categories, with unknown values recorded as `other`; entered contact details never become event fields. `npm test` uses synthetic local transport and sends no enquiries or notifications.
