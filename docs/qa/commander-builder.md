# Commander Deck Builder

The dedicated **Deck Builder** navigation page replaces the small Card Library widget. The existing draft is kept in the same workspace-scoped IndexedDB key; Library links to the new page. The builder and card data stay free.

## Strategy and recommendation method

Commander strategies come from explicit Oracle-text tests, not a universal menu. Direct ability matches, named creature-type plans and related proliferate build-arounds are distinguished. Each plan has a suggested game plan and a closing condition. Changing commanders recalculates the options; changing strategy changes the Scryfall candidate query and local ranking while retaining the user's cards.

The engine supports more than 30 strategy rules plus creature-type plans. Scryfall supplies current card records, Commander legality, full color identity, images, mana values, prices and general popularity. Queries retrieve a bounded set of candidates for the chosen theme and eight functional roles. Local ranking explains strategy matches, missing roles and early curve fit; general popularity is a small tie-breaker. Added cards leave the recommendation pool. Price limits exclude unknown-price cards; manual card search is independent of the limit.

Sources:
- https://scryfall.com/docs/api (data access remains free; no implied endorsement)
- https://magic.wizards.com/en/formats/commander
- https://mtgcommander.net/index.php/rules/
- EDHREC and Commander Spellbook are user-opened reference links. Their proprietary data is not ingested.

This is an independent recommendation engine. No EDHREC inclusion percentages, match win rates, Commander bracket certification or exhaustive combo detection are fabricated. It has not been shown to equal EDHREC's community deck analytics. New/ambiguous card mechanics and conditional effects need human review.

## Features and constraints

- Commander-specific strategy selection, explanatory card recommendations, role/name/budget filters and sorting.
- Singleton, 100-card size, current supplied Commander legality and combined color-identity checks. Supports Partner, Partner with, Friends forever, Choose a Background and Doctor's companion; unusual construction exceptions/companions need manual review.
- Mutable basic-land quantities and automatic text-based copy-limit exceptions, including Seven Dwarves, Nazgûl and Dragon's Approach.
- Mana curve, role targets (editable), known/unknown nonfoil USD prices, land sources versus cost-symbol demand, modal land accounting and an exact hypergeometric first-seven land check for complete decks. No mulligan simulation; no claim of guaranteed castability.
- Auto-fill preserves existing cards, prioritizes missing functional roles, then strategy fit, and balances basic lands by detected color demand. It produces a starting shell, not a playtested list. Insufficient candidate pools can leave a partial deck; no fake cards are created.
- Atomic list import, unmatched-card rejection, decklist export, undo for bulk actions, explicit full-deck legality/price refresh, persistence across reloads, account isolation inherited from App, and transfer to the unchanged Print pipeline.
- Rate-paced requests, timeouts, cancellation, bounded public-data cache, explicit refresh and partial-category failure recovery. No credentials, new database schema, paid AI or paid data provider required.

## Validation

Real Scryfall Oracle fixtures cover Atraxa, Meren, Krenko, Yuriko, Isshin, Anje, Sram, Omnath, Urza and Niv-Mizzet, plus real partner/background/Doctor cards. Negative tests ensure opponent planeswalker removal is not a superfriends strategy, generic card rewards do not imply wheels, granted opponent Treasure abilities are not personal ramp, and own-permanent removal is not opposing interaction.

Live Scryfall probes for Atraxa poison and Krenko Goblins each returned a valid, budget-filtered 100-card starting shell with 37 lands. See commander-live-checks.json for candidates and role counts; this is integration evidence, not playtest evidence.

Additional checks cover scoring changes after strategy selection, color/bans/copy limits, basic quantities, role classification, price nulls, mana math, immutable fill, cache/refresh/cancellation, atomic import and full-record refresh. Chromium verifies the actual page's mobile/desktop layout, commander-specific options, strategy filtering, quantities/targets, import/export/undo, saved draft reload and Print transfer. Run npm test, npm run build and npm run test:commander-browser.
