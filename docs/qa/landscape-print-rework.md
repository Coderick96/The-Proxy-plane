# Landscape print flow repair

The previous eight-card path depended on a setup action inside collapsed
Silhouette settings. Choosing Landscape and three-point marks normally could
reduce automatic capacity to six, or block a manually locked eight-card grid,
because it retained the larger default optical marks. A stale page-range value
also survived the setup action. Fronts-only preflight incorrectly checked unused
back-side offsets.

`planPrintLayout` now resolves compact 10 mm inset / 5 mm arms when they permit
more full-size cards or make the requested grid fit. The resulting geometry is
shared by preview, preflight, PDF, SVG, DXF, saved profiles and print history.
Automatic fitting is on by default for new work; manually edited mark controls
switch to fixed mode. Old profiles retain their exact settings unless automatic
fitting was explicitly saved. Bleed, gaps and card trim never change silently.

The eight-card action is now in the main layout bar and clears obsolete page
ranges. Active mark values remain visible above the preview. Preflight considers
only the output sides' offsets and guides. Full-outline guides no longer reserve
an extra corner-crop extension at the final export guard.

Regression browser reproduces the old flow without using the setup action, then
verifies eight full-size cards and matching compact values in a downloaded
PDF/SVG/DXF packet. It verifies fixed oversized marks still block manual grids,
unused back offsets do not block fronts, stale page ranges clear, Direct print
opens one landscape sheet, and Alpha/mobile layouts work. Existing free-product
browser and print grid/output/packet checks cover history, rotation, custom card
capture, exact trim and safety limits. Actual cutter accuracy requires a physical
plain-paper test with matching Studio settings.
