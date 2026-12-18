# Changelog

## 1.0.0 (2026-12-09)
- First release, extracted from Aladdin Secure (wp-secure theme): tokens, components, motion module, sprite, self-hosted Cinzel + Inter.

## 1.0.1 (2026-12-09)
- motion.js: reveal entrances that a fast scroll or jump passed without an IntersectionObserver callback.

## 1.0.2 (2026-12-09)
- Smooth scrolling only for in-page navigation (html:focus-within), so scripted scrolls and test tools jump instantly.
- _headers: /v1/ cached 7 days + stale-while-revalidate (patches reach sites within a week).

## 1.0.3 (2026-12-09)
- Fonts use font-display: optional (CLS 0 with the preloads).
- .au-halo: no blur filter (big main-thread paint cost; the radial gradient is soft already).

## 1.0.4 (2026-12-09)
- Footer links inside text are underlined (Lighthouse link-in-text-block).

## 1.1.0 (2026-12-09)
- Magic carpet component from Aladdin Secure: .au-carpet-wrap > svg.au-carpet.au-carpet-wave (use #carpet) + .au-wind trail.

## 1.1.1 (2026-12-09)
- Carpet: glow/shadow as a gradient layer instead of filters (paint cost, Lighthouse TBT).

##1.2.1 —12December2026

Optional framework message adapter for contact delivery, with English fallback. Localized bounded feedback replaces raw provider/network errors. Contact transport omits cookies/referrers and rejects redirects; endpoint/retention/Brevo configuration is unchanged. Pending duplicate submits are ignored and tracker failures cannot reverse saved delivery. Adds synthetic delivery/privacy/localization regression checks to CI.

## 1.2.2 (2026-12-18)
- Carpet: motifs are 30% smaller and centred in the inner gold border, so no star touches or crosses the outline.
