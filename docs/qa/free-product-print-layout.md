# Free product / print layout release

The active app has no AI, credits, shop, membership or paid deck-store entry points.
All Studio editing, templates, batch styling, history and profile tools are free.
Server middleware returns 410 for AI, credit charging/top-offs, billing and paid deck
routes before authentication/provider/customer calls. Environment keys cannot
reactivate them. Existing artwork, vault records, purchases and Stripe subscriptions
are preserved. No subscription cancellation or donation checkout was performed.

The footer contains voluntary-support copy; no payment URL was supplied.
`supabase/free-product.sql` was applied to Proxy plane and verified: an account
without grants has Studio access, not Premium or private deck access. The original
beta assertion and ownership RLS remain. Advisor counts before/after are identical
(5 info / 7 anonymous definer / 10 authenticated definer / 1 password-protection
finding); this release adds no new exposed function or policy.

Print changes: editable columns/rows, auto fit and 90-degree card orientation;
front-only default guides; numeric mm bleed and spacing; requested layout/spacing
presets, tool-spacing advice, driver paragraph and Free print tools heading removed.
Both classic three-point and Alpha four-L patterns share geometry across previews,
PDF, print SVG and DXF/SVG cut paths. Profiles/history preserve grid and rotation.
Corner scan regions replace the old uniform reserved border.

Eight Letter-landscape cards are 4 columns × 2 rows with 2.5 × 3.5 inch trim,
zero bleed/gap, 10 mm inset and 5 mm compact arms. A button applies these values.
Both the full grid and outside crop guides clear the modelled corner regions.
Regular 20 mm arms do not fit the same eight-card layout and export is blocked.
Physical cutter and Silhouette Studio interoperability remain unverified; the
packet's setup file requires matching the complete pattern and testing plain paper.

Validation: production build; 20 active free-product groups (one source-PPI mock
compatibility failure fixed and rerun); existing mobile/600-DPI/capture-fallback
browser suite; real app export/direct print/profile/archive/mobile tests. Browser
checks verify eight cut paths, exact Letter PDF size, black optical marks, no
payment/AI/model requests, and rotated 1050×750 lossless card pixels with correct
stripe orientation. Custom card DOM rotation is separately exported and checked
for nonblank pixels. Saved PDFs/screenshots are in /tmp/free-print-qa on this task.

Legacy AI/paid integration tests remain available under test:legacy for possible
future reintroduction. npm test covers the current product contract.
