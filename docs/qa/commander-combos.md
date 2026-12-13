# Commander combos

Deck Builder → Combos adds a focused, free library of 27 independently authored Oracle interactions. It is not a complete combo database, a battlefield game-state solver or a Commander bracket certification.

## Data and access

All card records (51 distinct cards) were fetched from Scryfall's collection endpoint. A dated bundled snapshot provides an offline fallback, and the tab refreshes the public records with a bounded one-hour cache. The request contains only the fixed library's public card names, not the user's private decklist. Missing or failed records do not replace a good snapshot. Card data, combo descriptions and this feature are not paywalled.

Commander Spellbook's terms welcome API integrations but also describe personal use and distinguish its MIT source-code license from the hosted service. No hosted Spellbook/EDHREC combo content is copied. The original combo descriptions here are based on Oracle interactions; links open Scryfall card references, official rules and Commander Spellbook for independent lookup.

Sources:
- https://scryfall.com/docs/api
- https://magic.wizards.com/en/rules
- https://commanderspellbook.com/terms/

## Matching and controls

- Uses the selected commander and partner's combined color identity and the supplied Commander legality records.
- Matches cards by Oracle identity or normalized English name across printings.
- Shows all named pieces present, one card away, commander-involved lines, or other color-legal options. Strategy matches are labeled; color legality alone is not called strategy synergy.
- Extra mana, additional creatures, tapping eligibility, timing, counters and battlefield requirements remain explicit. A commander in the deck's command zone counts as a named card but is not assumed to have been cast.
- One action adds all missing named pieces atomically, enforcing color/legality, copy limits, price limits and 100-card capacity. It does not create unnamed mana engines or claim setup is complete.
- Missing-piece price estimates expose unknown prices. Complete named-piece matches stay visible even when current card prices exceed the recommendation limit.
- Tainted Pact flags repeated names, including repeated basic lands. The actual library can change during a game, so the displayed warning is a deck-building diagnostic.

## Important reviewed distinctions

- Krenko + Thornbite Staff + Skirk Prospector: Staff must be equipped and Krenko must be able to tap.
- Ashaya + Quirion Ranger + Evolution Sage: Sage must be able to tap as a Forest, Ranger returns itself and is a new object when recast. Proliferate cannot place the first poison/counter.
- Dramatic Scepter needs more than two usable nonland mana per cycle to net mana.
- Heliod/Ballista starts with at least two counters and lifelink granted.
- Mikaeus/Triskelion reserves the final two counters for self-damage, accounting for Mikaeus's static toughness boost.
- Niv/Curiosity and Locust God/Sage are library-limited; they do not produce arbitrary damage/tokens without a library-recovery plan.
- Food Chain/Squee mana is restricted to creature spells.
- Resource loops and combat finishes are distinguished from immediate wins; interactions can stop any line.

## Verification

`node tests/commander-combos.mjs` covers all records and metadata, real Oracle prerequisites, commander/partner/color matching, complete/one-away detection, alternate printings, banned/missing records, budgets and unknown prices, atomic capacity rejection, library/mana caveats, Tainted Pact duplicate warnings and public-card refresh/cache/abort behavior.

`npm run test:commander-browser` covers the actual Combos tab, filters, requirements, one-away detection after removing a piece, adding missing pieces, persistence and transfer of the resulting three-card Krenko package to Print. The existing Commander engine, deck rules, UI checks and production build are also run. These are rule and integration checks, not physical playtesting of every line.
