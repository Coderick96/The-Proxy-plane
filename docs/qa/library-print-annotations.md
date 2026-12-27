# Library and print annotation release

Library filters now include any-of card types, an editable creature subtype with
Scryfall catalog suggestions, and literal Oracle-rules-text phrases. These combine
with the existing set/color/rarity filters and advanced query grouping. Card-name
suggestions use Scryfall's public name catalog cached for the session; bounded
edit/transposition matching runs locally after a debounce. Advanced queries are
left untouched. Failed suggestion loads do not disable normal search.

Library cards have an Add to Commander deck action that reuses the builder's
legality/color/singleton/100-card validation. Without a commander, the card is
held in a visible pending panel while the user chooses one; it is never silently
discarded. Account changes clear this pending state.

Print PDF is a standalone download. Cutting templates are separate per-sheet
DXF or SVG files, without artwork or a ZIP requirement. Both controls and Direct
print are duplicated above Your work. The private three-print archive remains
available, including the original packet for exact reopening.

Direct print now mounts physically sized PrintSheet components and calls
window.print within the original click, before any async preparation. Native
preview and PDF export share layout/marks/duplex positions; browser-native text
remains vector. Archive preparation waits until print media has ended and is
completed before closing the in-app preview. Rows/columns have editable drafts
and can be erased before typing a replacement.

Validation: 23 free-product release groups, targeted library/export browser test,
existing print browser tests, production build. Browser assertions cover combined
filters and typo options, advanced queries, pending Commander handoff and rejected
copies/colors, blank grid edits, both export rows, standalone PDF/SVG, a native
print call with userActivation.isActive=true, and 240 × 336 CSS-pixel trim under
print media (2.5 × 3.5 inches). A generated native PDF is 792 × 612 points with
one eight-card page; rendered output and the mobile layout were inspected.

Hardware printer/cutter operation and actual iOS system dialogs require a physical
device check; browser tests verify the request, physical layout and file contents.
