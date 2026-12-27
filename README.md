Public launch setup and backup limitations: [LAUNCH.md](LAUNCH.md). Support: manafiquetcg@yahoo.com.

# The Proxy Plane — free creative tools

Search and import cards, build Commander decks, customize cards and backs, save
styles and version history, and download full-size print packets. All tools are
free. AI generation, credit purchases, shops and monthly offers are currently
removed from the active app and blocked at the API. Existing artwork and saved
cards remain usable. A footer invites voluntary support; no donation checkout or
payment destination is configured.

## Run locally

Use Node.js 22 or 24. Run `npm ci`, then `npm start`. For frontend development use
`npm run dev`. Create a production build with `npm run build`.

Device saving, editing and printing work without signing in. Set Supabase variables
from `.env.example` for account/community features. Keep service keys server-side.
After the existing database setup, apply `supabase/free-product.sql` to make cloud
Studio tools free while retaining ownership, private-beta gates and storage limits.
Existing billing records are preserved; disabling purchases does not cancel any
subscription already held in Stripe.

## Print and test

Print → Bleed & alignment → Registration marks supports classic three-point and
Alpha four-point patterns. **8 cards · Letter landscape** above the preview creates a four-column,
two-row 8.5 × 11 inch sheet with compact marks and exact 2.5 × 3.5 inch cards.
Rows/columns, card rotation and spacing are editable. Use 300 DPI for reliability.
See [PRINTING.md](PRINTING.md) for matching Studio settings and hardware limitations.

Run `npm test` for active free-product checks (Chromium at `/usr/bin/chromium` for
the browser group). `npm run test:print-browser` also exercises high-resolution
memory limits and mobile printing. Retired paid/AI suites remain under
`npm run test:legacy`; they describe historical functionality and are not current
release acceptance tests. Historical configuration is in [legacy setup](docs/legacy-setup.md).

[Commander Deck Builder details](docs/qa/commander-builder.md). Fan-made tool;
not affiliated with Wizards of the Coast. Scryfall supplies card data and images.
