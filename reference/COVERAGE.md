# Homepage coverage — November 2, 2026

## Subsequent branding pass

Visible branding, shared wordmarks, metadata, filler titles, podcast artwork and favicon now use NJYR & Co. The reference footer notice has been removed. The user explicitly requested retaining all figures until the following pass; all 24 numeric values in the homepage text were checked against the prior commit and remain unchanged. The figures and remaining reference content are not verified NJYR facts. The original capture coverage below describes the source of this design; its branding and footer-notice descriptions have been superseded by this pass.

## Scope

The user narrowed this phase to getting the homepage live with filler links. This is not a complete Blackstone website clone. The article archive, biography archive, interior pages, external affiliated sites and authenticated systems are not implemented or published.

## Included

- Live source homepage inspected through the supported connected Chrome browser.
- Original homepage content, layout, desktop/mobile breakpoints, branding, original CSS, Guardian/Sanomat fonts, images and inline SVGs.
- Two-slide hero, controls, timed rotation and swipe support; moving ticker and local reveal transitions.
- Desktop dropdowns, mobile navigation/submenus, Escape/outside dismissal, local search, footer navigation and filler destinations.
- All 78 captured link destinations point to local filler views. Three static routes are built: homepage, filler page, and 404.
- 25 local source assets, with a source-to-file manifest.
- Blackstone facts retain Blackstone attribution. An additional reference notice appears below the footer.

## Adaptations and remaining work

- Interior links intentionally show a named placeholder. Search covers those page names, not Blackstone's full index.
- Original production scripts were removed. Carousel timing, reveal transitions, menus and dialogs are local recreations; exact animation parity is not claimed. The original scroll-dependent sticky header behavior is not reproduced.
- The form country selector uses a styled native select. Subscription delivery, CRM integration, CAPTCHA and authentication require separate NJYR backends and are disabled.
- Cookie preferences display a local explanation because this copy runs no advertising or analytics scripts.
- No video element was present in the captured homepage. Podcast/webcast links are filler destinations; no player/backend was copied.
- International/geolocated variations, every possible browser/device, and exhaustive accessibility conformance have not been verified. Fonts used on other source pages and unused source assets are not included.

## Validation

- Original scaffold: `npm run verify` passed (types, six tests, production/draft builds, links/assets and publishing rules).
- Original scaffold: six desktop/mobile browser tests passed.
- Reference: build passed; automated audit passed for three routes, 344 local link/asset references and 25 captured assets; rejects external active URLs and production form/embedding connections.
- Formatting check passed.
- Connected Chrome checks: desktop 1536px and mobile 390px layouts, dropdown and mobile submenu, named filler navigation, search result, carousel change and local form submission. No horizontal overflow or broken loaded images observed.
- Observed browser asset inventory contained only locally served assets.

Runtime policy disallows outbound connections, form submission and embedded frames. No Blackstone production scripts are shipped. Launch/deployment instructions are in `README.md` beside this report.
