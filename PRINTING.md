# Printing in The Proxy Plane 2.5

Use the app's Print page and Direct print or Download print packet. Both prepare the same
color card images at your selected 300 / 600 / 1200 DPI and use the selected paper's physical dimensions.
Card trim remains 2.5 × 3.5 inches. Bleed adds space outside trim and reduces
sheet capacity. Back offsets are applied only to back pages. Cut guides and
registration marks are drawn separately, rather than captured from the preview.

## First test

1. Add one card and choose paper size, orientation and margin to match the paper.
2. Click Direct Print and wait while artwork/fonts finish loading. Missing images
   stop the job with an error instead of silently printing an incomplete card.
3. In the browser/printer dialog select **Color**, matching paper and orientation,
   **Actual size / 100%**, one page per sheet, and turn off headers/footers.
   Do not use Fit to page or a second printer-driver scaling setting.
4. Print one test sheet and measure a card before printing a deck. For paired
   fronts/backs, select the same duplex edge in the app and printer settings.
   Test alignment and back direction with ordinary paper first.

If Direct print does not open a dialog, use the Print sheets button in the printable view. You can also download the PDF from that view or My Vault → Previous prints and print it at Actual size.
Direct Print uses an isolated document containing the card images, so app menus,
background preferences and old editor layout CSS cannot enter that job. The
print document stays available while the dialog is open; it is not removed on
a two-second timer. Color is embedded in the output. A grayscale/black-ink-only
printer-driver setting can still override it and must be changed in the dialog.
Paper/media selections in the app are advice; select the physical paper type
and quality in your printer driver too.

## Repairs and checks

Previous native print CSS accumulated fixed Letter and 3-by-3 rules alongside
variable paper/grid rules, and color rules covered an older card renderer.
These rules are now consolidated. Direct Print and PDF share capture, placement,
bleed, duplex offsets and marks. Both wait for fonts and image decoding.

Automated checks cover supported paper sizes, both orientations, three bleed
values, partial sheets, paired pages, trim dimensions, 300-DPI capture settings,
RGB PDF content, isolated print HTML and missing-image failures. The app's DOM
and production build also pass. This environment could not verify the native
print dialog or a physical printer. Test a single sheet on your machine.


## Print Studio controls

The settings column expands by category. The preview has its own scroll area,
page selector, Previous/Next navigation and 50–150% zoom. Zoom only changes the
screen; print dimensions stay fixed. All source sheets remain available while
viewing calibration sheets so a calibration preview cannot replace actual cards
in an export.

Starting presets choose centered Letter/A4 or Letter with cutting space. They
reset bleed and alignment offsets; they retain your queue, backs and artwork.
Spacing accepts 0–12.7 mm of blank space between cells. Bleed remains a separate
free print setting that duplicates expanded artwork behind the trim-size card.
Both reduce sheet capacity when necessary. A smaller custom paper with no full
card capacity blocks export.

Guides can be short corner marks or full trim outlines, in your chosen color,
on fronts, backs or both. The Cutting guidelines switch enables/disables them.
PDF and Direct Print use the selected quality. Higher DPI improves rendering
of editable text; it does not add detail to low-resolution source art. 1200 DPI
uses much more memory and produces larger files. Use small page ranges for
large decks at high quality. Progress identifies the page/card; Cancel stops
between capture operations. Leaving Print or switching accounts cancels pending
preparation.

Leave Export page range blank for all pages, or use 1, 3-5. Numbers are one-based,
duplicates are removed and order remains ascending. Invalid/out-of-range entries
block normal export. A range can split a duplex pair, so include both front and
back page numbers. Test first sheet ignores the range and includes that
sheet's paired back when enabled. It keeps empty back slots to preserve placement.

Calibration preview / Calibration PDF / Print calibration use the current paper,
spacing, bleed, duplex edge and allowed offsets without using your card artwork.
Front/back numbers correspond through the paper when flipped on the selected
edge. Measure a trim rectangle (2.5 × 3.5 inches) and its one-inch ruler. Check
color swatches and front/back alignment before a real deck. It can run with an
empty queue. Alignment profiles now also remember front offsets, spacing, quality,
guide mode/color/sides and the guide toggle; old profiles use sensible defaults.

Reference workflows inspected: https://www.mtgproxy.net/printing-guide and
https://proxxied.com/app/ . Our implementation retains The Proxy Plane's theme
and existing card-size, backing and access choices.


## 2.5.8 spacing shortcuts

Card spacing offers Close together (0 mm), Medium spaced (3 mm), and Spaced
for a die cutter (6 mm), plus Custom. These set the same gap used by preview,
PDF, Direct Print and calibration. More spacing can reduce sheet capacity.
Check your die/cutter dimensions; the die-cutter preset is not a universal
hardware calibration. Use the millimeter input for an exact custom gap.

Select a Cutting tool to see advice and its suggested starting gap: scissors /
craft knife 0 mm, rotary cutter 2 mm, guillotine/trimmer 3 mm, die cutter 6 mm,
or Other / my own preference. Selecting a tool retains your chosen gap; use
“Use tool’s suggested spacing” to apply a suggestion. The numeric spacing input
always lets you set your own value, in 0.1 mm steps up to 12.7 mm. Studio profiles
retain both the gap and cutting-tool choice. Cutter suggestions do not control
hardware or guarantee that a particular die fits.

## Download packet and previous prints

Use **Print → Download print packet**. The ZIP automatically includes the PDF,
one self-contained SVG per selected front/back sheet, and print instructions.
Extract it before opening the files. There is no separate SVG export step.
Both formats use the same captured artwork and physical layout. Embedded PNG
artwork stays raster; cutting guides stay vector. Artwork is not traced into
editable vector shapes. Mobile quality and memory guards still apply.

**Direct print** opens an in-app printable view, waits for embedded images to
load, and requests the browser print dialog. The Print sheets button retries
with a direct tap. On iPhone, Share → Print is another option. App controls are
hidden in the printed document. Constrained devices allow up to four pages per
direct-print job; use smaller page ranges or the saved PDF for larger jobs.

**My Vault → Previous prints** retains the last three successful jobs on this
device, within the current workspace. Open a saved print, download its original
packet/PDF, or restore its cards and settings to edit and re-export. Opening or
downloading an archived job does not consume a history slot. A fourth new job
replaces the oldest. Older layout-only entries can be restored and re-exported
to save actual files. Storage failures do not block downloading, and show an
explicit warning. Saved vault cards are never removed by print-history expiry.

## Recommended production setting

Use 300 DPI for reliable printing, especially on phones. Higher resolutions remain experimental despite passing automated export checks. Custom backing uploads and every built-in backing design are now free; choose them in Print → Card backs & duplex. A card-specific None setting still overrides the sheet-wide backing.


## Layout and Silhouette Print & Cut

All creative tools are free. Set Columns and Rows directly above the preview;
Auto fit restores automatic capacity. Card orientation can rotate every card by
90 degrees. Neither setting resizes card trim. Bleed and card spacing are in mm.
Cut guides default to fronts only. Oversized or overlapping grids cannot export.

For **eight cards on 8.5 × 11 inch paper in landscape**, choose
**8 cards · Letter landscape** above the preview. You can also select Landscape
and three-point registration normally: automatic mark fitting enables the same
eight-card grid without a separate setup step. This sets four columns and two
rows of full-size portrait cards, no bleed or gap, 10 mm insets and compact 5 mm
arms. It also clears alignment offsets. The regular 20 mm arms will not fit this
same layout. Match these compact values in your cutter software and test one
plain-paper sheet; hardware compatibility is not certified. If your Studio version
cannot reproduce the printed pattern, use matching supported settings and a
smaller grid. Check all hatched scan areas in Studio before cutting.

Both **classic three-point / Type 1** and **Alpha four-point corner** patterns are
available. Alpha uses four L marks, including the top-left; classic uses a square
and two L marks. Corner keep-out regions replace the old uniform reserved border;
card spacing is never increased automatically. Editable mark dimensions, grid,
rotation, bleed and offsets are retained in alignment profiles and Previous prints.
Older profiles with on/off values still restore alignment crosshairs.

Packets include PDF and matching print SVG sheets, trim-only SVG/DXF cut paths,
and **SILHOUETTE-SETUP.txt** with exact placement. DXF supports Studio Basic; SVG
requires a supporting edition. Imported paths must measure 2.5 × 3.5 inches
(3.5 × 2.5 when rotated). Do not allow Studio to scale or auto-center them; use
the supplied top-left coordinates. Paired duplex jobs include a front cut file
only, so each physical sheet is cut once.

Print at Actual size / 100%, matching paper and orientation. Disable Fit/Shrink,
borderless expansion and headers/footers. Verify Studio's mark shapes/positions,
scan zones and machine/mat settings against the printed sheet. Glossy glare may
impair sensing. Always test plain paper before valuable card stock.

References: [Silhouette registration overview](https://blog.silhouetteamerica.com/archives/how-to-print-cut),
[mark controls](https://silhouette-secrets.com/2020/01/21/lets-explore-registration-marks-v4-3/),
[compact mark/layout specification](https://github.com/Alan-Cha/silhouette-card-maker/blob/main/SPECIFICATION.md),
and [Silhouette software release notes](https://www.silhouetteamerica.com/software/release-notes/id/3).

## Standalone files and native Direct print

**Export print PDF** downloads a PDF directly. **Export cutting template** offers a
sheet selector and DXF (Silhouette Studio Basic) or SVG (compatible software).
Each is a standalone file: no ZIP extraction is needed. Paired duplex sheets
should be cut once from the front. Matching controls also appear above Your work.

**Direct print** renders the selected sheets at their physical dimensions and
calls the browser print command synchronously from the click. It does not wait
for raster/PDF/ZIP preparation before requesting print preview/settings. Choose
Color, matching paper/orientation and Actual size / 100% in that dialog. Browser
and device policies can still limit printing; the preview has an Open print
settings button as a fallback. The last-three-print archive is prepared after
returning from the print dialog, without delaying the initial print request.

Rows and Columns accept a blank editing state. A valid whole number updates the
layout; leaving an empty or invalid value restores the last valid count. Card
size and fit checks remain unchanged.
