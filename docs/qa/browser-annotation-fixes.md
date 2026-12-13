# Browser annotation fixes

- Removed homepage creator credit and redundant spacing schematic/card-size explainer.
- Replaced separate PDF/SVG export buttons with a ZIP packet containing both formats from one raster pass.
- Direct print uses a validated in-app SVG print document, physical paper sizing, image readiness and a manual retry button. No asynchronous PDF popup handoff.
- The last three print jobs retain original packet/PDF Blobs in workspace-scoped IndexedDB. Open, download, restore or delete them. Legacy entries remain restorable.
- Renamed Card backing; explained reusable styles and earlier-save restoration in plain language. Existing Studio access rules remain.
- Added one-commander deck drafting, color/legality/singleton checks, basic-land quantities, Scryfall suggestions, decklist export and sending cards to Print. Drafts persist per workspace.
- EDHREC terms (https://edhrec.com/terms) restrict automated/commercial use. Recommendations are explicitly Scryfall-based; EDHREC is a user-opened commander link. No EDHREC data scraping/integration is deployed.

Validation: automated packet/archive/deck tests, full suite, production build and real Chromium browser print workflow. Browser coverage includes 390px viewport, print CSS, 300-DPI packet pixel checks, 600-DPI capture, mobile 1200-DPI rejection, archived byte equality after reload, retention, free backings and deck draft/export/print. Physical iPhone/Epson printing still requires a device test. No billing, AI-provider, database-schema or paid-infrastructure changes.
