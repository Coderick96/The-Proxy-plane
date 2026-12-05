# Release candidate: free backs, reliable printing and catalog alignment

## Deployed application changes

- 300 DPI remains the default and is labeled recommended. Higher resolutions are experimental, reflecting the owner's physical iPhone/Epson testing. The existing memory guards, PDF/SVG size guarantees, page ranges and cancellation remain active.
- Backing uploads and all six built-in backing designs are free for guests and signed-in users. Designs are served as public static assets; custom uploads keep the existing private-account storage rules and quotas. Studio remains a separate paid add-on for templates, version history and other tools.
- Backing-pack purchases are retired from new checkout/catalog requests. Legacy receipt/refund fulfillment remains supported.
- Monthly credit plans support the owner's existing 20/50/100-credit products. Checkout retries use a stable integration identifier and a shared monthly-credit checkout key. Existing monthly-credit subscriptions block duplicate tier purchases.
- One-time credit prices can be configured to match the owner's live catalog; both catalog availability and checkout validate them. AI-credit purchases remain gated until actual device/image-quality acceptance.

## Existing live catalog verified

Account: `acct_1UbA53CMtRnNtsVS`. Seven active products and no inactive products were returned.

| Offer | USD | Interval | Price |
| --- | ---: | --- | --- |
| Studio (`sudio.ai`, described as studio and cloud upgrade) | 10.00 | One time | `price_1UbVxICMtRnNtsVSGBqQNMis` |
| 10 credits | 2.99 | One time | `price_1UbVqWCMtRnNtsVSGRgDzNfQ` |
| 30 credits | 9.99 | One time | `price_1UbVrSCMtRnNtsVSPegPDL5c` |
| 80 credits | 20.99 | One time | `price_1UbVt2CMtRnNtsVSE3J7NZ23` |
| 20 credits | 6.99 | Monthly | `price_1UbVuLCMtRnNtsVS6fY9pFrt` |
| 50 credits | 17.99 | Monthly | `price_1UbVviCMtRnNtsVSCPTtvgFV` |
| 100 credits | 25.00 | Monthly | `price_1UbVwfCMtRnNtsVSwa8jkUYY` |

These nonsecret price/account mappings and amount checks were saved to Production. No product was created, no tax behavior was changed, and no customer was charged. A card-storage subscription price/allowance was not identifiable in this catalog; the Studio product's storage description requires owner clarification before promising additional capacity.

## Test evidence

- `npm test`: PASS, 50 groups, including real local SQL idempotency/quotas, tier fulfillment, stable checkout retries, duplicate subscriptions, configured prices, AI-sales gating, signed webhook/mode/ownership tests and application account switching. Stripe/provider calls are mocked in these tests.
- `npm run build`: PASS.
- `PRINT_BROWSER_EXECUTABLE=/usr/bin/chromium node tests/run-print-browser.mjs`: PASS at a 390px iPhone viewport. Verifies exact-size PDF and SVG exports, embedded SVG pixels, duplex ZIP/page ranges, print history, in-place printing replacement, and guest custom/built-in backing export with no Studio purchase. This is Chromium emulation, not physical iPhone Safari.
- Device runtime browser probe: PASS, including reproduction of the old initializer failure and actual ONNX Add=3.5 on software WebGPU. This is not diffusion quality or physical GPU acceptance.
- All five pinned model download URLs returned HTTP 200 with browser-compatible CORS and expected content lengths. Full model generation on the owner's phone remains unverified.

## Hosting changes and unresolved release gates

The owner selected the no-additional-cost isolation option. Preview environment settings now explicitly disable billing, AI, cloud AI and developer credit top-offs. They take effect in a fresh Preview deployment; old immutable Preview deployments still require retirement before declaring live/test isolation complete. No paid Supabase branch was created. Its quoted compute cost was USD 0.01344/hour; the owner selected the zero-cost alternative.

The attempted broad configuration batch was rejected by automatic approval review. No production payment state was changed by that attempt. The owner subsequently explicitly approved disabling Preview tools, and that narrower Preview change succeeded. Production price mapping succeeded separately.

`supabase/shop.sql` is locally tested but is not yet applied to `esndctzrbpoiljwenevp`. Supabase confirmation expired on the first attempt; the second attempt was interrupted by a tool-runtime replacement. A fresh read still returned no shop subscription/invoice tables. Do not enable `SHOP_MONTHLY_ENABLED` until migration and service-only privileges are verified.

The Stripe webhook creation attempt did not complete. A fresh list returned zero live webhook endpoints, and Production still had no webhook signing secret. Do not call real fulfillment verified until the endpoint, secret, signed delivery and purchase/renewal/refund flow are checked.

Billing remains disabled by the existing configuration. `BILLING_LIVE_DATA_ISOLATED` must not be asserted while legacy Preview runtimes can write the production ledger. AI-credit sales remain paused pending real-device image acceptance. Automatic tax was not enabled; tax collection policy/registrations require owner confirmation before enabling it.

## Post-deployment checks

The initial free-backing release (`0c58de4414e3696eaffc025b64c4898bfe29e3d3`) reached READY in both Production and Preview. The public beta served all six free backing SVGs with HTTP 200 and the recommended/experimental DPI labels. Production health reported accounts configured, device AI enabled, cloud AI disabled and billing disabled. Authenticated hosting access to the fresh Preview health reported device AI, cloud AI and billing disabled. The immediate Production runtime error/fatal scan was empty. These checks do not retire older immutable Preview runtimes.

A follow-up upload safety fix cancels obsolete FileReaders when the user changes selection/card/account or unmounts the backing control. The new UI regression verifies that an older or cross-account upload completion cannot replace the current backing. Existing cloud storage ownership/quota rules are unchanged.
