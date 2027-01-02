# What the website returned

All 512 scenarios, run on 2027-01-01 against the staging site (`optiplank-staging`, same code as commit 2f8bb62). Every row is the website's own answer. When it offered several options they are separated by " · ".

- **Correct:** 242
- **Plan correct, but the display or the options are wrong:** 115
- **Incorrect:** 155

The last column names the bug group, described in [bugs.md](bugs.md). Full answers, including what the page showed, are in `results.jsonl`.

How it was run: pieces and settings went through the page. Stock was loaded into the browser's storage, because the stock form has no field for a limited quantity. Scenarios with bad stock values were run again through the stock form, and that answer is given under the row.

A stricter checker, added after this run, finds one more display fault in ten scenarios listed as correct here (SC-027, 051, 055, 089, 190, 265, 289, 375, 376) or as incorrect (SC-377): when two parts have the same cut size, all their cuts carry the first part's name. CW26 fixes it.

| Scenario | Expected | Website returned | Result | Group |
|---|---|---|---|---|
| SC-001 One shelf from one board, width exactly used | $8, 1 board | $8, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-002 Short board is cheaper than long board | $5, 1 board | $5, 1 board | correct |  |
| SC-003 Mix of long and short boards beats either alone | $13, 2 boards | $13, 2 boards | plan correct, display or options wrong | option-list |
| SC-004 Same board from two sellers at different prices | $6.5, 1 board | $6.5, 1 board | correct |  |
| SC-005 Narrow direct piece is not limited by the glue strip minimum | $3, 1 board | $3, 1 board | correct |  |
| SC-006 Fifteen edging strips: narrow boards tie with a sheet | $45 | $45, 1 board | correct |  |
| SC-007 Piece 0.01 too wide for the board, gluing allowed | $12, 2 boards | $12, 2 boards | correct |  |
| SC-008 Piece 0.01 too wide, gluing off | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-009 Piece slightly too long is never made by joining ends | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-010 Long board costs less than the short one | $5, 1 board | $5, 1 board | correct |  |
| SC-011 One long board beats two short ones | $10, 1 board | $10, 1 board | correct |  |
| SC-012 Two short boards just beat one long board | $9.98, 2 boards | $9.98, 2 boards | correct |  |
| SC-013 Short shelf: two strips from one 1x4 beat a 1x8 | $5.5, 1 board | $5.5, 1 board · $11, 1 board | correct |  |
| SC-014 A 3.5 wide part comes from a 1x4 as it is | $5.5, 1 board | $8, 1 board | incorrect | board-size |
| SC-015 A full-length 8 ft part uses the board as it is | $5.5, 1 board | $0, 0 boards, 1 not made | incorrect | kerf-at-end, board-size |
| SC-016 2x4 stud lengths | $32, 8 boards | $32, 8 boards | correct |  |
| SC-017 Box of six different tiny parts from one scrap | $5.5, 1 board | $5.5, 1 board | plan correct, display or options wrong | option-list, extra-pieces |
| SC-018 Two boards each cut 40+28+28 | $16, 2 boards | $16, 2 boards | correct |  |
| SC-019 The same 40+28+28 mix inside one ripped wide board | $18, 1 board | $36, 2 boards | incorrect | missed-layouts, extra-pieces |
| SC-020 Six different lengths that longest-first cannot pack in two boards | $16, 2 boards | $24, 3 boards | incorrect | missed-layouts, extra-pieces |
| SC-021 Three different full-length widths side by side on one sheet | $45, 1 board | $90, 2 boards | incorrect | missed-layouts, extra-pieces |
| SC-022 Two columns of one width plus two of another | $45, 1 board | $90, 2 boards | incorrect | missed-layouts, extra-pieces |
| SC-023 Two rows ripped differently | $45, 1 board | $90, 2 boards | incorrect | missed-layouts, extra-pieces |
| SC-024 Wide piece first, then the rest ripped in two | $18, 1 board | $18, 1 board | correct |  |
| SC-025 Two different wide pieces plus two narrow ones on one board | $18, 1 board | $36, 2 boards | incorrect | missed-layouts, extra-pieces |
| SC-026 Long board replaces two standard boards | $11, 1 board | $11, 1 board | correct |  |
| SC-027 Trim cut from the side offcut of a wide board | $18, 1 board | $18, 1 board | correct |  |
| SC-028 Four panels that fit only as a pinwheel | $60, 2 boards | $60, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-029 Small piece fits in the end offcut of another | $11, 1 board | $11, 1 board | correct |  |
| SC-030 Narrow rip inside the offcut beside a shorter wide piece | $18, 1 board | $18, 1 board | correct |  |
| SC-031 Largest-first packing wastes a board | $16, 2 boards | $16, 2 boards | correct |  |
| SC-032 Narrow pieces nest side by side and end to end | $10, 2 boards | $10, 2 boards | correct |  |
| SC-033 Short pieces beside a long one | $9, 1 board | $9, 1 board | correct |  |
| SC-034 Same job, strip beside the long piece just too narrow | $18, 2 boards | $18, 2 boards | correct |  |
| SC-035 Middle length has the best price per inch but wastes a third | $12.5, 1 board | $12.5, 1 board | correct |  |
| SC-036 Full-width end piece must be crosscut before ripping | $20, 1 board | $20, 1 board | correct |  |
| SC-037 Perfect pairs on the small board beat bigger boards | $14, 2 boards | $18, 2 boards | incorrect | kerf-at-end |
| SC-038 Price per foot is equal, yield is not | $8, 1 board | $8, 1 board | correct |  |
| SC-039 Three thirds exactly with repeating decimal | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-040 Three thirds 0.001 over | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-041 Four quarters exact | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-042 Five pieces exact with float unfriendly 19.1 | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-043 Complementary lengths must be paired | $16.5, 3 boards | $16.5, 3 boards | correct |  |
| SC-044 Lengths add to exactly two boards before kerf | $16.5, 3 boards | $16.5, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-045 Three rips just miss a 1x8 | $22, 2 boards | $22, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-046 Three rips fit a 1x10 | $14, 1 board | $14, 1 board | correct |  |
| SC-047 Four quarter panels with real kerf need a second sheet | $90, 2 boards | $90, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-048 Seventeen small blocks on one board | $5.5, 1 board | $5.5, 1 board | correct |  |
| SC-049 One block too many for a board | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-050 Widest parts placed across, many narrow parts fill | $18, 1 board | $18, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-051 Three-stage guillotine needed | $30, 1 board | $30, 1 board | correct |  |
| SC-052 3x3 grid of squares exact with kerf | $10, 1 board | $20, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-053 3x3 grid a hair small panel | $30, 3 boards | $30, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-054 Largest part dictates a second board, small parts fill first board | $90, 2 boards | $90, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-055 Three lengths of the same board | $9.5, 2 boards | $9.5, 2 boards | correct |  |
| SC-056 Two 92 studs from one 16 foot board | $11, 2 boards | $11, 2 boards | correct |  |
| SC-057 Oversized piece exactly as long as the board | $8, 1 board | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-058 Two pieces and one kerf fill the board exactly | $8, 1 board | $16, 2 boards | incorrect | kerf-at-end |
| SC-059 Two half-length pieces lose the board to one kerf | $16, 2 boards | $16, 2 boards | correct |  |
| SC-060 Zero kerf lets two halves share a board | $8, 1 board | $8, 1 board | correct |  |
| SC-061 Two rips fill the board width exactly | $18, 1 board | $18, 1 board | correct |  |
| SC-062 Two rips are an eighth too wide | $36, 2 boards | $36, 2 boards | correct |  |
| SC-063 Four two-foot shelves do not come from one eight-foot board | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-064 No cut margin, four pieces end flush | $8, 1 board | $16, 2 boards | incorrect | kerf-at-end, option-list |
| SC-065 Five pieces fit with a 1/8 blade | $8, 1 board | $8, 1 board | correct |  |
| SC-066 The same five pieces fail with a 3/8 blade | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-067 The same five pieces end flush with a 1/4 blade | $8, 1 board | $16, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-068 Piece as wide as the board with cut margin off | $8, 1 board | $8, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-069 Piece as wide as the board with cut margin on | $8, 1 board | $8, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-070 Cut margin of one inch costs a board | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | option-list |
| SC-071 Cut margin is added once per glued panel, not per strip | $8, 2 boards | $12, 3 boards | incorrect | glue-joint-kerf |
| SC-072 Zero cut margin but real kerf: 4 x 24 from 96 | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-073 Zero kerf and zero cut margin: perfect 4 x 24 | $8, 1 board | $8, 1 board | correct |  |
| SC-074 Kerf between strips of one panel cut from one wide board | $4, 1 board | $4, 1 board | correct |  |
| SC-075 Two strips along one board, exact length | $7, 1 board | $21, 3 boards | incorrect | kerf-at-end, glue-joint-kerf |
| SC-076 Two strips along one board, short by 0.1 | $14, 2 boards | $21, 3 boards | incorrect | glue-joint-kerf |
| SC-077 Full sheet as a part with zero cut margin | $45, 1 board | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-078 A full sheet as a part uses the sheet as it is | $45, 1 board | $0, 0 boards, 1 not made | incorrect | kerf-at-end, board-size |
| SC-079 Cut margin 1/8 boundary | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end |
| SC-080 Huge kerf bigger than parts | $5.5, 1 board | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-081 Cut margin larger than tiny piece | $1, 1 board | $1, 1 board | correct |  |
| SC-082 Same pegs, one too many | $2, 2 boards | $2, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-083 Table saw thin kerf preset 3/32 | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-476 Full-width rule does not apply to parts ripped from a wider board | $22, 2 boards | $22, 2 boards | correct |  |
| SC-477 A full-width part still needs the margin in length | $11, 2 boards | $0, 0 boards, 2 not made | incorrect | board-size |
| SC-478 A part slightly narrower than the board | $8, 1 board | $8, 1 board | correct |  |
| SC-481 Four parts with no cut margin share one board | $5.5, 1 board | $5.5, 1 board | correct |  |
| SC-482 Largest cut margin that still fits four parts | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-483 Cut margin 1/32 larger needs a second board | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-484 Margin is added to every part, not once per board | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-485 Margin is added once per part, not at both ends | $5.5, 1 board | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-486 Three rips fit with a quarter-inch margin | $11, 1 board | $11, 1 board | correct |  |
| SC-487 Three rips miss with a 3/8 margin | $22, 2 boards | $22, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-488 One-inch margin on a glued panel, exact fit | $8, 2 boards | $12, 3 boards | incorrect | glue-joint-kerf |
| SC-489 Slightly larger margin adds a strip to the panel | $12, 3 boards | $12, 3 boards | correct |  |
| SC-490 Larger margin makes the wide board better than gluing | $9, 1 board | $9, 1 board | correct |  |
| SC-491 Still larger margin rules the wide board out too | $12, 3 boards | $12, 3 boards | correct |  |
| SC-492 Margin pushes the panel past the joint limit | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-493 Full-width part ignores even a large margin | $5.5, 1 board | $8, 1 board | incorrect | board-size |
| SC-494 Smaller margin lets a slightly narrow part use the board | $5.5, 1 board | $5.5, 1 board | correct |  |
| SC-495 Hardwood board matched exactly with the margin | $13.5, 1 board | $16.88, 1 board | incorrect | kerf-at-end, hardwood-price |
| SC-496 Larger margin forces the longer hardwood board | $16.88, 1 board | $16.88, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-497 Eight squares fill a sheet at the largest margin | $45, 1 board | $90, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-498 Eight squares need three sheets at the default margin | $135, 3 boards | $135, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-499 Very small margin is used exactly | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end |
| SC-500 Owned board is long enough at the default margin | $0, 1 board | $0, 1 board | correct |  |
| SC-501 Larger margin makes the owned board too short | $8, 1 board | $8, 1 board | correct |  |
| SC-502 Three of four parts can be made at the default margin | $5.5, 1 board, part of the job | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-503 A one-inch margin leaves two parts unmade | $5.5, 1 board, part of the job | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-504 Margin stops a part from being turned | $18, 3 boards | $18, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-505 Margin is not added to thickness | $8, 1 board | $8, 1 board | correct |  |
| SC-506 Margin smaller than the kerf | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end |
| SC-507 Two different lengths fill the board exactly | $5.5, 1 board | $11, 2 boards | incorrect | kerf-at-end |
| SC-508 Offcut is exactly a legal strip with the margin | $15, 2 boards | $20, 2 boards | incorrect | glue-offcuts, option-list |
| SC-509 Larger margin makes the offcut too narrow to glue | $20, 2 boards | $20, 2 boards | plan correct, display or options wrong | option-list |
| SC-510 Blank cut margin uses the default | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-511 Cut margin typed as a fraction | refused with a message | $0, 0 boards, 1 not made | incorrect | bad-input |
| SC-512 Cut margin larger than every board | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-084 Piece entered with length and width swapped | $8, 1 board | $8, 1 board | correct |  |
| SC-085 Same piece, grain locked | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-086 Rotating three doors saves a sheet | $45, 1 board | $45, 1 board | correct |  |
| SC-087 Three grain-locked doors need a second sheet | $90, 2 boards | $90, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-088 Five panels need both directions on one sheet | $45, 1 board | $45, 1 board | correct |  |
| SC-089 Grain-locked piece shares a footprint with a rotated one | $12, 1 board | $12, 1 board | correct |  |
| SC-090 Grain-locked panel may still be glued | $8, 1 board | $8, 1 board | correct |  |
| SC-091 Short very wide panel cannot be glued across | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-092 Grain locked but glue allowed: short strips side by side | $9, 1 board | $9, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-093 Turned fit misses by 0.1 | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-094 Rotation allowed for one piece only | $100, 2 boards | $100, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-095 Square piece with grain locked | $3, 1 board | $3, 1 board | correct |  |
| SC-096 Free piece is turned to save a board | $6, 1 board | $6, 1 board | correct |  |
| SC-097 Same blocks with grain locked | $18, 3 boards | $18, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-098 Grain locked panel cannot rotate | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-099 Mix of rotated and unrotated on one sheet | $45, 1 board | $45, 1 board | correct |  |
| SC-100 Same grain part with joint cap 8 | $54, 3 boards | $54, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-480 A turned part as long as the board is wide | $5.5, 1 board | $0, 0 boards, 1 not made | incorrect | board-size |
| SC-101 Three strips spill onto a second board | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-102 Widest panel five strips allow | $8, 1 board | $8, 1 board | correct |  |
| SC-103 Panel needing a sixth strip | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-104 Two panels share boards evenly | $16, 2 boards | $16, 2 boards | correct |  |
| SC-105 Panel glued only from rail offcuts | $24, 3 boards | $24, 3 boards | correct |  |
| SC-106 Short panel from one short wide board | $10, 1 board | $10, 1 board | correct |  |
| SC-107 Same two panels, shared board just fails | $20, 4 boards | $20, 4 boards | correct |  |
| SC-108 Two panels share the third board exactly | $15, 3 boards | $20, 4 boards | incorrect | glue-offcuts |
| SC-109 Three panels from four boards with chained offcuts | $20, 4 boards | $30, 6 boards | incorrect | glue-offcuts |
| SC-110 Three panels, chained offcuts short by 0.05 | $25, 5 boards | $30, 6 boards | incorrect | glue-offcuts |
| SC-111 Third strip would be a sliver | $12, 3 boards | $12, 3 boards | correct |  |
| SC-112 Five strips, exactly the joint limit | $15, 5 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-113 Whole panel from one long board | $8, 1 board | $16, 2 boards | incorrect | glue-joint-kerf, extra-pieces |
| SC-114 Panel wider by a hair needs a fourth strip and a second board | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-115 Panel glued although a single board is as long and wide enough | $9, 1 board | $9, 1 board | correct |  |
| SC-116 Panels of two lengths fill boards together | $16, 2 boards | $24, 3 boards | incorrect | glue-joint-kerf, extra-pieces |
| SC-117 Panels of two lengths, longer strips need a third board | $24, 3 boards | $32, 4 boards | incorrect | glue-joint-kerf, extra-pieces |
| SC-118 Tabletop from identical boards | $32, 4 boards | $32, 4 boards | correct |  |
| SC-119 Two glue strips plus a solid piece just exceed one board | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-120 Four short shelves glued, strips pooled | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-479 A glued panel still needs cut margin when its strips are full boards | $12, 3 boards | $12, 3 boards | correct |  |
| SC-121 A 1x4 and a 1x6 beat every single width | $13.5, 2 boards | $13.5, 2 boards · $14, 1 board | correct |  |
| SC-122 Three different widths in one panel | $24.5, 3 boards | $24.5, 3 boards | correct |  |
| SC-123 Two panels share one ripped board | $36, 3 boards | $48, 4 boards | incorrect | glue-offcuts |
| SC-124 Two 60 inch wide tops from one sheet | $45, 1 board | $90, 2 boards | incorrect | glue-offcuts, extra-pieces |
| SC-125 Third piece glued from two offcuts | $19, 2 boards | $28.5, 3 boards | incorrect | glue-offcuts |
| SC-126 Two panels from three boards with strips trimmed to stay legal | $24, 3 boards | $32, 4 boards | incorrect | glue-offcuts |
| SC-127 Offcut of a direct board completes another panel | $23, 2 boards | $30, 2 boards | incorrect | glue-offcuts, option-list |
| SC-128 Three narrow boards beat wide plus narrow | $24, 3 boards | $32, 4 boards · $36, 2 boards | incorrect | glue-offcuts |
| SC-129 Strips from an 8ft and a 4ft board | $13, 2 boards | $13, 2 boards | correct |  |
| SC-130 Mixed widths miss by 0.05 | $12, 4 boards | $12, 4 boards | correct |  |
| SC-131 Wide strip must be trimmed so the narrow one is legal | $14, 2 boards | $14, 2 boards | correct |  |
| SC-132 Mixing beats both pure plans across two panels | $22, 6 boards | $24, 8 boards | incorrect | glue-joint-kerf |
| SC-133 Strips from different lengths of board | $11, 2 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-134 Sheet offcut glued to solid lumber | $10, 2 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-135 Two wood species in one panel | $17.75, 2 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-136 Two panels of different width swap offcuts | $20.8, 4 boards | $22.6, 4 boards | incorrect | glue-offcuts |
| SC-137 Offcut pair misses by 0.05: buy one narrow board | $23, 3 boards | $23, 3 boards | correct |  |
| SC-138 End offcut and side offcut in one panel | $19, 2 boards | $0, 0 boards, 3 not made | incorrect | glue-offcuts |
| SC-139 1x12 takes over when 2x1x6 is 0.01 short | $18, 1 board | $18, 1 board · $18, 3 boards | plan correct, display or options wrong | option-list |
| SC-140 Four 1x4 beat a 1x12 plus 1x4 | $22, 4 boards | $22, 4 boards | correct |  |
| SC-141 Scraps of unequal width glued | $0, 3 boards | $18, 1 board · $18, 4 boards | incorrect | glue-joint-kerf, option-list, extra-pieces |
| SC-142 Five distinct scrap widths | $0, 5 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-143 Six scraps would be needed | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-144 Scrap cannot be used twice in one panel | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-145 Two identical scraps as separate rows | $0, 2 boards, part of the job | $0, 0 boards, 2 not made | incorrect | no-partial-plan, name-mixups |
| SC-146 Three narrow strips per panel beat using the one wider board | $16.5, 3 boards | $16.5, 3 boards | correct |  |
| SC-147 Two narrow boards just cheaper than a wide one | $16, 2 boards | $16, 2 boards · $18, 1 board | correct |  |
| SC-148 Wide board one cent cheaper than gluing | $15.99, 1 board | $15.99, 1 board | plan correct, display or options wrong | option-list |
| SC-149 One wide board ripped replaces two narrow boards | $15, 1 board | $15, 1 board | correct |  |
| SC-150 Glue forbidden, so the expensive board is right | $18, 1 board | $18, 1 board | correct |  |
| SC-151 Identical pieces made by different methods | $26, 2 boards | $26, 2 boards · $36, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-152 Cheap narrow board: glue wins by reusing length | $8, 1 board | $8, 1 board · $18, 1 board | correct |  |
| SC-153 Extra shelf makes the wide board the better buy | $18, 1 board | $18, 1 board | plan correct, display or options wrong | option-list |
| SC-154 Same pair, slightly smaller panel flips to all narrow | $15, 3 boards | $20, 4 boards · $24, 2 boards | incorrect | glue-offcuts |
| SC-155 Same pair, first part may not be glued | $17, 2 boards | $22, 3 boards · $24, 2 boards | incorrect | glue-offcuts |
| SC-156 Ripping a wide board into rails beats narrow boards | $9, 1 board | $9, 1 board | correct |  |
| SC-157 Fourth rail: add a narrow board, not a second wide one | $13, 2 boards | $13, 2 boards | correct |  |
| SC-158 Rails: wide price at the tipping point | $12, 3 boards | $12, 3 boards | correct |  |
| SC-159 Lumber glue-up, wide board and sheet compared; lumber wins | $20, 5 boards | $20, 5 boards · $30, 1 board | correct |  |
| SC-160 Same top, cheaper sheet wins | $19.5, 1 board | $19.5, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-161 Top needs six narrow strips, so joint limit pushes to a mix | $27, 5 boards | $27, 5 boards | correct |  |
| SC-162 Same top with five joints allowed | $24, 6 boards | $24, 6 boards | correct |  |
| SC-163 Length offcut of a long board becomes a glue strip | $12, 2 boards | $16, 2 boards | incorrect | glue-joint-kerf |
| SC-164 Two long narrow boards versus one wide, by yield | $19, 1 board | $19, 1 board | correct |  |
| SC-165 Same yields, fourth panel changes the winner | $29, 2 boards | $29, 2 boards · $38, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-166 Cost of gluing is not priced | $8.98, 2 boards | $8.98, 2 boards · $9, 1 board | correct |  |
| SC-167 Free-grain version fits solid by turning | $8, 1 board | $8, 1 board | plan correct, display or options wrong | option-list |
| SC-168 Panel from two lengths of one wide board, offcut makes a second part | $15, 1 board | $23, 2 boards | incorrect | glue-offcuts |
| SC-169 Side strip and end piece of one board build the panel | $20, 1 board | $25, 2 boards | incorrect | glue-offcuts |
| SC-170 Side strip and end piece just too small | $25, 2 boards | $25, 2 boards | correct |  |
| SC-171 Best for one piece is not best for project | $24, 3 boards | $24, 3 boards · $26, 2 boards | correct |  |
| SC-172 Two 1x6 beat ripping one 1x12 for two narrow parts | $16, 2 boards | $16, 2 boards | correct |  |
| SC-173 A 1x2 is too narrow to be a strip | $16, 2 boards | $16, 2 boards | correct |  |
| SC-174 Lower minimum makes the 1x2 legal | $11, 2 boards | $11, 2 boards | correct |  |
| SC-175 Strip exactly at the minimum width | $6, 3 boards | $6, 3 boards | correct |  |
| SC-176 Zero joints means no glue-ups | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-177 One joint forces wider boards | $28, 2 boards | $28, 2 boards | correct |  |
| SC-178 More joints allowed make a six-strip panel possible | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-179 Cheapest recipe hidden behind many two-board recipes | $8, 4 boards | $29, 2 boards | incorrect | missed-layouts |
| SC-180 Strip minimum above every narrow board | $18, 1 board | $18, 1 board | correct |  |
| SC-181 One strip more than allowed | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-182 Same panel with one more joint allowed | $18, 6 boards | $18, 6 boards | correct |  |
| SC-183 Zero joints means no gluing | $9, 1 board | $9, 1 board | correct |  |
| SC-184 Offcut exactly at the minimum strip width | $15, 2 boards | $20, 2 boards | incorrect | glue-offcuts, option-list |
| SC-185 Offcut just under the minimum strip width | $20 | $20, 2 boards | plan correct, display or options wrong | option-list |
| SC-186 Narrow panel whose two legal strips are wider than needed | $4, 2 boards | $4, 2 boards | correct |  |
| SC-187 Large minimum strip rules out the cheap mix | $14, 2 boards | $14, 2 boards | correct |  |
| SC-188 Joint limit counts per panel, not per job | $45, 15 boards | $0, 0 boards, 3 not made | incorrect | glue-joint-kerf |
| SC-189 Max joints 1 allows only two strips | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-190 Min strip width 4 must not block narrow solid parts | $5.5, 1 board | $5.5, 1 board | correct |  |
| SC-191 Strip exactly min width | $7, 2 boards | $18, 1 board | incorrect | glue-joint-kerf |
| SC-192 Strip just under min width | $18, 1 board | $18, 1 board | correct |  |
| SC-193 Min strip zero | $6, 2 boards | $7, 3 boards | incorrect | glue-joint-kerf |
| SC-194 Min strip larger than every board | $8, 1 board, part of the job | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-195 Max joints 2 turns four narrow boards into two wide | $23.5, 2 boards | $23.5, 2 boards | correct |  |
| SC-196 Hardwood is charged by the board-foot | $32, 1 board | $32, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-197 Higher board-foot price but cheaper board | $27, 1 board | $27, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-198 Fractional board-feet on three boards | $22.31, 3 boards | $22.31, 3 boards | plan correct, display or options wrong | hardwood-price |
| SC-199 Hardwood board against a fixed-price board | $14, 1 board | $14, 1 board | correct |  |
| SC-200 Random-width boards joined into one panel | $60, 3 boards | $60, 3 boards | plan correct, display or options wrong | hardwood-price |
| SC-201 Thick stock doubles the board-feet | $40, 1 board | $40, 1 board | plan correct, display or options wrong | extra-pieces, hardwood-price |
| SC-202 Long and short hardwood boards mixed | $52, 2 boards | $52, 2 boards | plan correct, display or options wrong | hardwood-price |
| SC-203 Three-quarter stock uses 0.75 in the formula | $24, 1 board | $24, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-204 Same board-foot price: wide board has less waste | $17.5, 1 board | $17.5, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-205 Narrow hardwood discount tips to gluing | $16.5, 2 boards | $16.5, 2 boards · $17.5, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-206 Random-width boards, limited to one each | $28.13, 2 boards | $31.25, 2 boards | incorrect | glue-joint-kerf, hardwood-price |
| SC-207 Random widths, one hair wider | $31.25, 2 boards | $31.25, 2 boards | plan correct, display or options wrong | hardwood-price |
| SC-208 Hardwood against plywood for a cabinet side | $39.38, 3 boards | $39.38, 3 boards · $42, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-209 Wide hardwood carries a premium | $40, 4 boards | $40, 4 boards | plan correct, display or options wrong | hardwood-price |
| SC-210 Short hardwood strips from a long board cost less than a wide short board | $11.46, 1 board | $12.46, 1 board | incorrect | glue-joint-kerf, hardwood-price |
| SC-211 Hardwood bought by piece size instead of whole board | $60, 1 board | $60, 1 board | plan correct, display or options wrong | extra-pieces, hardwood-price |
| SC-212 Large board cheaper than several small | $60, 1 board | $60, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-213 Fractional price times fraction | $55.91, 7 boards | $55.91, 7 boards | plan correct, display or options wrong | hardwood-price |
| SC-214 Hardwood cheaper than dimensional after bf math | $6, 1 board | $6, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-215 Glued top: fewer joints vs cheapest | $64, 2 boards | $64, 2 boards · $64, 4 boards | plan correct, display or options wrong | option-list, hardwood-price |
| SC-216 Board quoted in feet-sized lengths with random widths | $69.1, 1 board | $69.1, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-217 Wide 8/4 slab vs narrow boards by bf | $85.33, 2 boards | $85.33, 2 boards · $106.67, 1 board | plan correct, display or options wrong | hardwood-price |
| SC-218 Two 24 inch rips do not come out of a 48 inch sheet | $90, 2 boards | $90, 2 boards | correct |  |
| SC-219 One panel: half sheet is cheaper | $28, 1 board | $28, 1 board | correct |  |
| SC-220 Two panels: full sheet is cheaper | $45, 1 board | $45, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-221 Sheet entered 48 long and 96 wide with grain-locked part | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-222 Only a 5x5 sheet is big enough | $60, 1 board | $60, 1 board | correct |  |
| SC-223 Ten drawer bottoms, only the rotated layout fits them | $25, 1 board | $25, 1 board | correct |  |
| SC-224 Nine 12x24 shelves from one sheet | $50, 1 board | $50, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-225 Sixteen 12x24 shelves do not fit one sheet | $100, 2 boards | $100, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-226 L-shaped leftover used by two different parts | $30, 1 board | $30, 1 board | correct |  |
| SC-227 Three parts: one full and one half sheet | $65, 2 boards | $65, 2 boards | correct |  |
| SC-228 Sheet part of 47.5 uses the full width | $50, 1 board | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-229 Oversize panel from two sheets by edge gluing | $100, 2 boards | $100, 2 boards | correct |  |
| SC-230 Sheet with one long thin part | $50, 1 board | $50, 1 board | correct |  |
| SC-231 One thin strip too many | $100, 2 boards | $100, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-232 Sheet offcut replaces a lumber purchase | $50, 1 board | $50, 1 board | correct |  |
| SC-233 Square sheet entered width first | $50, 1 board | $50, 1 board | correct |  |
| SC-234 Plywood ripped into strips to undercut lumber | $50, 1 board | $50, 1 board | correct |  |
| SC-235 One rail fewer and lumber wins | $48, 12 boards | $48, 12 boards | correct |  |
| SC-236 Two half sheets beat one full when priced lower | $50, 2 boards | $50, 2 boards | correct |  |
| SC-237 Four drawer fronts on 60x60 | $40, 1 board | $40, 1 board | correct |  |
| SC-238 Guillotine strip plan for 12in cabinet sides | see checks | $90, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-239 Four 23.4375 strips fit exactly two sheets | $90, 2 boards | $90, 2 boards | correct |  |
| SC-240 Panel wider than a sheet with grain fixed | $45, 1 board | $45, 1 board | correct |  |
| SC-241 Cheaper MDF vs plywood same thickness | $38, 1 board | $38, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-242 Offcut half sheet on hand used first | $45 | $45, 1 board · $45, 2 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-243 Owned half sheet plus a bought half | $25, 2 boards | $25, 2 boards | correct |  |
| SC-244 Many drawer bottoms nest on one 1/4 sheet | $25, 1 board | $25, 1 board | correct |  |
| SC-245 One more bottom than a sheet holds | see checks | $50, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-246 Narrow ripped sheet stock from shop | $12, 1 board | $12, 1 board | correct |  |
| SC-247 Priced per sheet not per square foot | $45, 1 board | $45, 1 board | correct |  |
| SC-248 Dimensional priced per board even if thick | $12, 1 board | $12, 1 board | correct |  |
| SC-249 Many cabinet parts force three sheets | $90, 2 boards | $90, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-250 No stock of the right thickness | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-251 Two thicknesses in one project | $12, 2 boards | $12, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-252 Two thin boards are not stacked | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-253 18 mm plywood is not 3/4 inch | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-254 Thickness with floating-point noise | $6, 1 board | $6, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-255 Panel strips of the wrong thickness | $8, 1 board | $8, 1 board | correct |  |
| SC-256 Thicker stock is not planed down | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-257 Glue strips of different thickness | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-258 Tiny decimal difference in thickness | $4, 1 board, part of the job | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-259 Nominal one inch entered for a 0.75 board | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-260 1/3 typed with different precision | $5, 1 board | $5, 1 board | correct |  |
| SC-261 Same cross section, thickness and width swapped | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-262 Sale boards run out | $34, 5 boards | $34, 5 boards | correct |  |
| SC-263 Too few boards for all pieces | $24, 3 boards, part of the job | $0, 0 boards, 5 not made | incorrect | no-partial-plan |
| SC-264 Sold-out stock listed with quantity 0 | $8, 1 board | $8, 1 board | correct |  |
| SC-265 The single wide board must go to the piece that cannot be glued | $26, 3 boards | $26, 3 boards | correct |  |
| SC-266 Same-size pieces but only one can be solved | $16, 2 boards, part of the job | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-267 Limited stock supplies strips for one panel only | $34, 3 boards | $34, 3 boards · $36, 2 boards | correct |  |
| SC-268 The only long board is reserved for the long piece | $7, 2 boards | $7, 2 boards | correct |  |
| SC-269 Limited narrow stock forces a mixed panel | $14, 2 boards | $14, 2 boards | correct |  |
| SC-270 Panel quantity limited by strips, not by boards | $16, 4 boards, part of the job | $0, 0 boards, 3 not made | incorrect | glue-joint-kerf, no-partial-plan |
| SC-271 Which piece to drop when stock runs out | $6, 1 board, part of the job | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-272 Exactly enough stock | $12, 3 boards | $12, 3 boards | correct |  |
| SC-273 Full use of scarce long boards mixed with short | $18, 2 boards | $18, 2 boards | correct |  |
| SC-274 All stock quantity zero | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-275 Mix of two limited cheap boards and one unlimited wide board | $25 | $25, 5 boards | correct |  |
| SC-276 Limited cheap offcuts beat one long board | $5.5, 1 board | $5.5, 1 board | correct |  |
| SC-277 Offcuts plus one board cheaper than two boards | $7.5, 2 boards | $7.5, 2 boards | correct |  |
| SC-278 Huge piece quantity against five boards | $40, 5 boards, part of the job | $0, 0 boards, 1000000 not made | incorrect | no-partial-plan |
| SC-279 One owned board is enough | $0, 1 board | $0, 1 board | correct |  |
| SC-280 Owned board used first, rest bought | $16, 3 boards | $16, 3 boards | correct |  |
| SC-281 Owned count is inside the quantity | $0, 2 boards, part of the job | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-282 Owned wide board ripped instead of buying exact fits | $0, 1 board | $0, 1 board | correct |  |
| SC-283 Owned scraps are too short | $8, 1 board | $8, 1 board | correct |  |
| SC-284 Owned board would lead to a dearer purchase | $7, 1 board | $7, 1 board · $7, 2 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-285 Owned and bought halves of one glue-up | $8, 2 boards | $8, 2 boards · $18, 1 board | correct |  |
| SC-286 Owned hardwood board is free | $32, 2 boards | $32, 2 boards | plan correct, display or options wrong | hardwood-price |
| SC-287 Free boards do not lead to extra pieces | $0, 1 board | $0, 1 board · $0, 10 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-288 Owned boards count inside the quantity | $8, 3 boards, part of the job | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-289 Owned wide board saved for the solid part | $8, 3 boards | $8, 3 boards · $12, 2 boards | correct |  |
| SC-290 Three owned narrow boards cost nothing | $0, 3 boards | $2, 1 board · $2, 4 boards | incorrect | glue-joint-kerf, option-list, extra-pieces |
| SC-291 Three owned narrow boards, short by 0.1 | $2, 1 board | $2, 1 board · $2, 4 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-292 Owned sheet offcut avoids a full sheet | $0, 1 board | $0, 1 board | correct |  |
| SC-293 Owned board cuts the purchase to a shorter size | $6, 2 boards | $6, 2 boards | correct |  |
| SC-294 Same board owned and for sale on two lines | $4, 2 boards | $4, 2 boards | correct |  |
| SC-295 Free narrow boards are capped by the joint limit | $3, 5 boards | $3, 5 boards · $3, 7 boards · $9, 1 board | plan correct, display or options wrong | option-list, extra-pieces |
| SC-296 Owned scraps must not force extra joints if free boards equal | $0, 1 board | $0, 1 board · $0, 6 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-297 Owned board saves one purchase only if packed right | $5.5, 2 boards | $5.5, 2 boards | correct |  |
| SC-298 Owned board of wrong thickness is not free material | $5.5, 1 board | $5.5, 1 board | correct |  |
| SC-299 Owned sheet plus owned lumber for a mixed job | $0, 1 board | $0, 1 board · $0, 2 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-300 Piece longer than every board | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-301 One impossible piece must not block the others | $8, 1 board, part of the job | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-302 Wrong-thickness piece beside a good one | $8, 1 board, part of the job | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-303 Too wide and glue forbidden | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-304 No stock at all | nothing can be made | Message: Your stock list is empty. Open My Stock to add some. | correct |  |
| SC-305 Only part of a panel can be supplied | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-306 Shortage where small pieces still fit | $16, 2 boards, part of the job | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-307 Glued width reachable only with strips too short | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-308 Cheapest uses three boards, one board costs a dollar more | $9, 3 boards | $9, 3 boards | plan correct, display or options wrong | option-list |
| SC-309 No-glue option when a rail has the size of a glue strip | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-310 Only one possible way gives one option | $8, 1 board | $8, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-311 Glue is the only way | $16, 2 boards | $16, 2 boards | correct |  |
| SC-312 Fewest boards is also glue-free but dear | $32, 4 boards | $32, 4 boards · $60, 1 board | correct |  |
| SC-313 Shorter total: every option must be complete | see checks | $32, 4 boards | plan correct, display or options wrong | extra-pieces |
| SC-314 All three options differ | $16, 4 boards | $16, 4 boards · $30, 2 boards | plan correct, display or options wrong | option-list |
| SC-315 No-glue option with a second part | $12, 3 boards | $12, 3 boards · $15, 2 boards | correct |  |
| SC-316 Fewer-boards option must not cost less than the cheapest | $13.5, 2 boards | $17, 2 boards | incorrect | glue-offcuts, option-list |
| SC-317 Fewer boards counts owned boards too | $0, 3 boards | $9, 1 board · $9, 4 boards | incorrect | glue-joint-kerf, option-list, extra-pieces |
| SC-318 Cheapest option is also fewest boards | $5.5, 1 board | $5.5, 1 board | correct |  |
| SC-319 Each option total equals the sum of its boards | $44 or less | $47, 6 boards · $55, 4 boards | incorrect | glue-offcuts, extra-pieces |
| SC-320 No-glue option under limited wide stock is partial | $32, 4 boards | $32, 4 boards | correct |  |
| SC-321 Cheaper lumber option alongside a full sheet | $18, 1 board | $18, 1 board | correct |  |
| SC-322 Equal cost, glue or solid | $18, 1 board | $18, 1 board | plan correct, display or options wrong | option-list |
| SC-323 Equal cost, one board or two | $8, 1 board | $8, 1 board | correct |  |
| SC-324 Waste must never outweigh money | $8, 1 board | $8, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-325 A bonus for packed items must not add cost | $12, 4 boards | $12, 4 boards | plan correct, display or options wrong | extra-pieces |
| SC-326 Two boards free of charge, one is wasteful | $0, 1 board | $0, 1 board · $0, 2 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-327 Same glue job with stock listed in another order | $10, 2 boards | $12, 4 boards | incorrect | glue-joint-kerf |
| SC-328 Same price different width | $8, 1 board | $8, 1 board | correct |  |
| SC-329 Deterministic rerun | $27 or less | $28.5, 4 boards · $30, 3 boards | incorrect | glue-offcuts |
| SC-330 Empty project | $0, 0 boards | Calculate stays disabled | correct |  |
| SC-331 Zero kerf, zero cut margin, perfect tiling | $45, 1 board | $45, 1 board | correct |  |
| SC-332 Cut margin also applies to glued width | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-333 A very wide kerf changes which boards to buy | $12.5, 2 boards | $12.5, 2 boards | correct |  |
| SC-334 Bigger cut margin pushes a part to the next width | $9, 1 board | $9, 1 board | correct |  |
| SC-335 Zero kerf lets two panels share a board | $15, 3 boards | $20, 4 boards | incorrect | glue-offcuts |
| SC-336 Minimum strip raised above a needed offcut | $20 | $20, 2 boards | plan correct, display or options wrong | option-list |
| SC-337 Strip minimum equal to the whole board | $8, 2 boards | $12, 3 boards | incorrect | glue-joint-kerf |
| SC-338 Cut margin 0 glue-up exact | $16, 2 boards | $0, 0 boards, 1 not made | incorrect | kerf-at-end, glue-joint-kerf |
| SC-339 Extreme max joints | $22.5, 5 boards | $22.5, 5 boards | plan correct, display or options wrong | extra-pieces |
| SC-340 Settings saved then changed back | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-341 Huge cut margin rejects everything | nothing can be made | $0, 0 boards, 2 not made | correct |  |
| SC-342 Fractional maximum glue joints | refused with a message | $12, 1 board | incorrect | bad-input |
| SC-343 Huge cut margin turns a solid piece into a glue-up | $8, 1 board | $8, 1 board | correct |  |
| SC-344 Zero kerf lets ten pieces fit exactly | $16, 2 boards | $16, 2 boards | correct |  |
| SC-345 Blank kerf field falls back to default | $24, 3 boards | $24, 3 boards | plan correct, display or options wrong | option-list |
| SC-346 Three thirds across a board | $9, 1 board | $9, 1 board | correct |  |
| SC-347 Three metric widths that all print as 3.50 | $16, 3 boards | $61, 3 boards | incorrect | missed-layouts |
| SC-348 Cents that do not add up in binary | $0.3, 3 boards | $0.3, 3 boards | correct |  |
| SC-349 Many exact fits accumulate error | $8, 1 board | $16, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-350 Tiny tolerances must not stack into a real overrun | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-351 Three thirds make a whole | $9, 3 boards | $12, 4 boards | incorrect | glue-joint-kerf |
| SC-352 Sixteenths add up exactly | $4, 1 board | $8, 2 boards | incorrect | kerf-at-end |
| SC-353 One sixteenth too much | $8, 2 boards | $8, 2 boards | correct |  |
| SC-354 Decimal kerf and cut margin add up in theory | $2, 1 board | $4, 2 boards | incorrect | kerf-at-end, extra-pieces |
| SC-355 Rounded down thirds | $12, 4 boards | $12, 4 boards | correct |  |
| SC-356 Fraction of a cent between two plans | $10, 3 boards | $10, 3 boards | correct |  |
| SC-357 Metric sizes typed as inches decimals | $6, 1 board | $12, 2 boards | incorrect | kerf-at-end |
| SC-358 Tenth-inch parts sum exactly to the board | $1, 1 board | $2, 2 boards | incorrect | kerf-at-end |
| SC-359 Width sum 0.1+0.2 style | $3, 2 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-360 Millimetres typed as inches | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-361 Centimetres typed as inches with glue | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-362 Very small kerf | $11, 2 boards | $11, 2 boards | correct |  |
| SC-363 Same name, two lengths, separate limits | $28, 5 boards | $0, 0 boards, 5 not made | incorrect | name-mixups |
| SC-364 Names that differ only in punctuation | $29, 4 boards | $0, 0 boards, 4 not made | incorrect | name-mixups |
| SC-365 Two Persian names of equal length | $23, 3 boards | $0, 0 boards, 3 not made | incorrect | name-mixups |
| SC-366 Same name and price, different sizes | $16, 2 boards | $16, 2 boards | incorrect | name-mixups |
| SC-367 Two parts of identical size with different names | $8, 1 board | $8, 1 board | plan correct, display or options wrong | extra-pieces |
| SC-368 Two parts with one name, one impossible | $8, 1 board, part of the job | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-369 Nameless pieces and stock | $8, 1 board | $0, 0 boards, 2 not made<br>(stock entered in the stock form: refused, "Name is required.") | incorrect | bad-input |
| SC-370 Names that are JavaScript keywords | $13, 2 boards | $13, 2 boards | correct |  |
| SC-371 Two entries of one name, one partly owned | $12, 3 boards | $12, 3 boards | correct |  |
| SC-372 Same name, both owned, different lengths | $0, 3 boards | $0, 0 boards, 3 not made | incorrect | name-mixups |
| SC-373 Two different parts with the same name | $8, 1 board | $8, 1 board | correct |  |
| SC-374 Two stock lines with the same name, different price | $13, 3 boards | $13, 3 boards | correct |  |
| SC-375 Names with markup and quotes | $8, 1 board | $8, 1 board | correct |  |
| SC-376 Names that look like internal keys | $8, 1 board | $8, 1 board | correct |  |
| SC-377 Empty and non-English names | $8, 1 board | $0, 0 boards, 2 not made<br>(stock entered in the stock form: $8.00 1 board · 2 cuts) | incorrect | bad-input |
| SC-378 Copy number names collide with a real name | $8, 1 board | $8, 1 board | correct |  |
| SC-379 Identical pieces entered as two rows | $11, 2 boards | $11, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-380 Negative piece length | refused with a message | $8, 1 board | incorrect | bad-input |
| SC-381 Negative piece quantity | refused with a message | $0, 0 boards, 1 not made | incorrect | bad-input |
| SC-382 Text in a dimension | refused with a message | Message: Add at least one needed piece | correct |  |
| SC-383 Missing thickness | refused with a message | Message: Add at least one needed piece | correct |  |
| SC-384 Negative stock price | refused with a message | $-3, 1 board<br>(stock entered in the stock form: refused, "Length, width, thickness and price must be non-negative numbers.") | correct |  |
| SC-385 Unknown stock type | refused with a message | Message: Couldn't compute a plan: type must be one of: dimensional, hardwood, sheet | correct |  |
| SC-386 More owned than exist | refused with a message | Message: Couldn't compute a plan: onHand cannot exceed quantity<br>(stock entered in the stock form: $0.00 1 board · 1 cut · 1 board ★ free) | correct |  |
| SC-387 Negative kerf | refused with a message | $8, 1 board | incorrect | bad-input |
| SC-388 Negative cut margin | refused with a message | $8, 1 board | incorrect | bad-input |
| SC-389 Zero-width stock | refused with a message | $0, 0 boards, 1 not made<br>(stock entered in the stock form: $0.00 0 boards · 0 cuts) | incorrect | bad-input |
| SC-390 Infinite board length | refused with a message | $0, 0 boards, 1 not made<br>(stock entered in the stock form: refused, "Length, width, thickness and price must be non-negative numbers.") | correct |  |
| SC-391 Numbers typed as text | refused with a message | $8, 1 board | correct |  |
| SC-392 Fractional stock quantity | refused with a message | $8, 1 board<br>(the page has no field for a limited stock quantity) | correct |  |
| SC-393 Negative width piece | refused with a message | $4, 1 board | incorrect | bad-input |
| SC-394 Zero thickness on both sides | refused with a message | $4, 1 board<br>(stock entered in the stock form: $4.00 1 board · 1 cut) | incorrect | bad-input |
| SC-395 Negative on hand | refused with a message | Message: Couldn't compute a plan: onHand must be a non-negative integer<br>(stock entered in the stock form: refused, "On-hand must be a non-negative whole number (no decimals).") | correct |  |
| SC-396 Quantity beyond reason | refused with a message | No answer after 60 s | incorrect | too-slow |
| SC-397 Fraction typed as text | refused with a message | $0, 0 boards, 1 not made | incorrect | bad-input |
| SC-398 Negative stock quantity | refused with a message | Message: Couldn't compute a plan: onHand cannot exceed quantity | correct |  |
| SC-399 Negative max joints | refused with a message | $5.5, 1 board | incorrect | bad-input |
| SC-400 Scientific notation price | $1000, 1 board | $0, 0 boards, 1 not made · $1000, 1 board<br>(stock entered in the stock form: $1000.00 1 board · 3 cuts) | correct |  |
| SC-401 Zero piece length | refused with a message | $8, 1 board | incorrect | bad-input |
| SC-402 Blank width cell in one of three piece rows | refused with a message | $28, 1 board | incorrect | bad-input |
| SC-403 Pasted length with trailing text reads as a number | refused with a message | $28, 1 board | incorrect | bad-input |
| SC-404 Decimal comma from a locale is read as a whole number | refused with a message | $0, 0 boards, 1 not made | incorrect | bad-input |
| SC-405 Pasted Infinity becomes an endless piece | refused with a message | Message: Add at least one needed piece | correct |  |
| SC-406 Pasted NaN text row next to valid rows | refused with a message | $28, 1 board | incorrect | bad-input |
| SC-407 Piece quantity typed as zero | refused with a message | $8, 1 board | incorrect | bad-input |
| SC-408 Negative piece quantity | refused with a message | $0, 0 boards | incorrect | bad-input |
| SC-409 Fractional piece quantity is silently truncated | refused with a message | $16, 2 boards | incorrect | bad-input |
| SC-410 Fractional on-hand count | refused with a message | Message: Couldn't compute a plan: onHand must be a non-negative integer<br>(stock entered in the stock form: refused, "On-hand must be a non-negative whole number (no decimals).") | correct |  |
| SC-411 Stock type with wrong capital letter | refused with a message | Message: Couldn't compute a plan: type must be one of: dimensional, hardwood, sheet | correct |  |
| SC-412 Blank stock price row | refused with a message | $0, 1 board<br>(stock entered in the stock form: refused, "Length, width, thickness and price must be non-negative numbers.") | correct |  |
| SC-413 Stock with blank name | refused with a message | $8, 1 board<br>(stock entered in the stock form: refused, "Name is required.") | correct |  |
| SC-414 Empty job: no pieces and no stock | refused with a message | Calculate stays disabled | correct |  |
| SC-415 Two hundred slats | $301.5, 67 boards | $301.5, 67 boards | plan correct, display or options wrong | extra-pieces |
| SC-416 A thousand shelves | $2672, 334 boards | $2672, 334 boards | plan correct, display or options wrong | extra-pieces |
| SC-417 Twenty different parts on sheets and boards | $167 or less | $212, 6 boards | incorrect | missed-layouts, too-slow, extra-pieces |
| SC-418 Many sheets, each holding a mixed set | $450, 10 boards | $540, 12 boards | incorrect | missed-layouts, extra-pieces |
| SC-419 Fifty panels at full strip width | $272, 34 boards | $400, 50 boards | incorrect | glue-joint-kerf |
| SC-420 Forty lines that are all the same size | $70, 14 boards | $70, 14 boards | plan correct, display or options wrong | extra-pieces |
| SC-421 Large job with a one-dollar trap | $306, 31 boards | $306, 31 boards | correct |  |
| SC-422 Twenty stock lines, one best | $7.9, 1 board | $7.9, 1 board | correct |  |
| SC-423 Very large sheet order | $5000, 100 boards | $5000, 100 boards | correct |  |
| SC-424 Tiny part, huge board | $18, 1 board | $18, 1 board | correct |  |
| SC-425 40 different lengths | $82.5 or less | $132, 24 boards | incorrect | missed-layouts, extra-pieces |
| SC-426 30 glued panels of differing widths | see checks | No answer after 60 s | incorrect | too-slow |
| SC-427 Big inventory of 25 stock rows | see checks | No answer after 60 s | incorrect | too-slow |
| SC-428 Thousand-piece order | see checks | $324, 18 boards | plan correct, display or options wrong | extra-pieces |
| SC-429 Huge boards and huge pieces | $500, 1 board | $500, 1 board | correct |  |
| SC-430 Tiny pieces counted with kerf in both directions | $16, 2 boards | $16, 2 boards | incorrect | too-slow, extra-pieces |
| SC-431 Bookcase with two sides and five shelves | $69, 3 boards | $69, 3 boards | correct |  |
| SC-432 Workbench frame from 2x4s | $16, 4 boards | $16, 4 boards | correct |  |
| SC-433 Solid table top from standard boards | $46, 5 boards | $46, 5 boards | correct |  |
| SC-434 Base cabinet from one sheet | $45, 1 board | $45, 1 board | correct |  |
| SC-435 Four-sided planter with glued sides and posts | $28, 4 boards | $28, 4 boards | plan correct, display or options wrong | extra-pieces |
| SC-436 Face frame with stiles and rails | $6, 2 boards | $8, 1 board | incorrect | board-size |
| SC-437 Walnut cutting board from short offcuts | $26.67, 2 boards | $26.67, 2 boards | plan correct, display or options wrong | hardwood-price |
| SC-438 Bookcase sides, shelves and plywood back | $58, 3 boards | $58, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-439 Raised garden bed | $42, 4 boards | $42, 4 boards | correct |  |
| SC-440 Cutting board from hardwood strips of two woods | $20, 4 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-441 Dining table top | $55, 5 boards | $59, 5 boards | incorrect | glue-joint-kerf |
| SC-442 Dining table top one inch wider | $59, 5 boards | $59, 5 boards | correct |  |
| SC-443 Picture frame from one strip | $4, 1 board | $6, 2 boards | incorrect | kerf-at-end |
| SC-444 Floating shelves, thick wide slab or glue-up | $98.67, 2 boards | $111, 1 board | incorrect | glue-joint-kerf, hardwood-price |
| SC-445 Breadboard table: field and ends run different ways | $24, 3 boards | $24, 3 boards | plan correct, display or options wrong | extra-pieces |
| SC-446 Workbench top from seven 2x4s | $28, 7 boards | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-447 Workbench top with the default joint limit | nothing can be made | $0, 0 boards, 1 not made | correct |  |
| SC-448 Same bookcase with every 1x width available | $62 or less | $65.5, 7 boards · $72, 4 boards | incorrect | glue-offcuts, extra-pieces |
| SC-449 Farmhouse dining table | $61.5 or less | $72.5, 8 boards | incorrect | board-size, glue-joint-kerf, extra-pieces |
| SC-450 Queen bed frame | $98 or less | $103, 11 boards | incorrect | board-size |
| SC-451 Fourteen bed slats across all 1x widths | $77 | $77, 7 boards | correct |  |
| SC-452 Five drawers of half inch stock | $70, 6 boards | $70, 6 boards | plan correct, display or options wrong | extra-pieces |
| SC-453 Small hardwood glue-up cutting board | $25, 2 boards | $25, 2 boards | plan correct, display or options wrong | hardwood-price |
| SC-454 Frame rails as wide as a 1x2 come from one 1x2 | $3, 1 board | $5.5, 1 board | incorrect | board-size |
| SC-455 Picture frame with cut margin 0 from 1x2 | $3, 1 board | $3, 1 board | correct |  |
| SC-456 Toy train blocks from scraps | $4 | $4, 1 board · $4, 2 boards | plan correct, display or options wrong | option-list, extra-pieces |
| SC-457 Fence pickets and rails at full board size | $344, 46 boards | $0, 0 boards, 46 not made | incorrect | kerf-at-end, board-size |
| SC-458 Fence with cut margin 0 | $344, 46 boards | $0, 0 boards, 46 not made | incorrect | kerf-at-end |
| SC-459 Deck boards match the stock width, joists do not | $132, 12 boards, part of the job | $0, 0 boards, 17 not made | incorrect | board-size, no-partial-plan |
| SC-460 Door stiles and rails: three rips fit a 1x10 exactly | $19.5, 2 boards | $19.5, 2 boards | plan correct, display or options wrong | extra-pieces |
| SC-461 Coffee table from hardwood dealer random widths | $90 or less | $101.25, 4 boards | incorrect | glue-offcuts, hardwood-price |
| SC-462 Nightstand pair in walnut 4/4 priced by bf | $216 or less | $236, 4 boards | incorrect | glue-offcuts, extra-pieces, hardwood-price |
| SC-463 Loft bed in 2x lumber with exact shop inventory | $50, 15 boards | $50, 15 boards | plan correct, display or options wrong | extra-pieces |
| SC-464 Planter boxes from cedar fence boards | $21, 6 boards | $21, 6 boards | correct |  |
| SC-465 Shop owner stocks every thickness | see checks | $127.5, 4 boards · $148, 4 boards | plan correct, display or options wrong | extra-pieces, hardwood-price |
| SC-466 Stock order reversed gives the same cost | $16, 2 boards | $16, 2 boards | correct |  |
| SC-467 Useless expensive stock changes nothing | $16, 2 boards | $500, 1 board · $500, 1 board | incorrect | missed-layouts, extra-pieces |
| SC-468 Board priced at 0 but not owned | $0, 1 board | $0, 1 board | correct |  |
| SC-469 Board length shorter than its width | $3, 1 board | $3, 1 board | correct |  |
| SC-470 Solid boards and glue strips in one plan: counts must agree | $16, 2 boards | $16, 2 boards | correct |  |
| SC-471 Leftover never lowers the cost | $6, 1 board | $6, 1 board | correct |  |
| SC-472 Extra boards that add nothing | $0.5, 2 boards | $0.5, 2 boards | correct |  |
| SC-473 Mixed job: glue, sheet, hardwood and owned at once | $39, 4 boards | $43, 5 boards | incorrect | glue-joint-kerf, hardwood-price |
| SC-474 Layout stays in bounds when small parts overflow onto a fourth board | $32, 4 boards | $32, 4 boards | plan correct, display or options wrong | extra-pieces |
| SC-475 Offcut from glue strips reused for small parts | $16, 2 boards | $16, 2 boards | plan correct, display or options wrong | extra-pieces |

## The same scenarios at other cut margins

404 scenarios were also run at cut margins 0, 0.25 and 1, 1212 runs in total. 961 were correct and 251 were not. The expected costs here come only from the independent search, so they are weaker evidence than the table above.

| Scenario | Margin | Expected | Website returned | Result | Group |
|---|---|---|---|---|---|
| SC-001 | 0 | $8 | $8, 1 board | correct |  |
| SC-001 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-001 | 1 | $8 | $8, 1 board | correct |  |
| SC-002 | 0 | $5 | $5, 1 board | correct |  |
| SC-002 | 0.25 | $5 | $5, 1 board | correct |  |
| SC-002 | 1 | $5 | $5, 1 board | correct |  |
| SC-003 | 0 | $13 | $13, 2 boards | correct |  |
| SC-003 | 0.25 | $13 | $13, 2 boards | correct |  |
| SC-003 | 1 | $16 | $16, 2 boards | correct |  |
| SC-004 | 0 | $6.5 | $6.5, 1 board | correct |  |
| SC-004 | 0.25 | $6.5 | $6.5, 1 board | correct |  |
| SC-004 | 1 | $13 | $13, 2 boards | correct |  |
| SC-005 | 0 | $3 | $3, 1 board | correct |  |
| SC-005 | 0.25 | $3 | $3, 1 board | correct |  |
| SC-005 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-006 | 0 | $45 | $45, 1 board | correct |  |
| SC-006 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-006 | 1 | $45 | $45, 1 board | correct |  |
| SC-007 | 0 | $6 | $6, 1 board | correct |  |
| SC-007 | 0.25 | $6 | $6, 1 board | correct |  |
| SC-007 | 1 | $12 | $12, 2 boards | correct |  |
| SC-008 | 0 | $6 | $6, 1 board | correct |  |
| SC-008 | 0.25 | $6 | $6, 1 board | correct |  |
| SC-008 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-009 | 0 | $4 | $4, 1 board | correct |  |
| SC-009 | 0.25 | $4 | $4, 1 board | correct |  |
| SC-009 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-010 | 0 | $5 | $5, 1 board | correct |  |
| SC-010 | 0.25 | $5 | $5, 1 board | correct |  |
| SC-010 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-011 | 0 | $10 | $10, 1 board | correct |  |
| SC-011 | 0.25 | $10 | $10, 1 board | correct |  |
| SC-011 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-012 | 0 | $9.98 | $9.98, 2 boards | correct |  |
| SC-012 | 0.25 | $9.98 | $9.98, 2 boards | correct |  |
| SC-012 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-013 | 0 | $5.5 | $5.5, 1 board · $11, 1 board | correct |  |
| SC-013 | 0.25 | $5.5 | $5.5, 1 board · $11, 1 board | correct |  |
| SC-013 | 1 | $5.5 | $8, 1 board · $11, 1 board | incorrect | glue-joint-kerf |
| SC-014 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-014 | 0.25 | $5.5 | $8, 1 board | incorrect | board-size |
| SC-014 | 1 | $5.5 | $8, 1 board | incorrect | board-size |
| SC-015 | 0 | $5.5 | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-015 | 0.25 | $5.5 | $0, 0 boards, 1 not made | incorrect | kerf-at-end, board-size |
| SC-015 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-016 | 0 | $32 | $32, 8 boards | correct |  |
| SC-016 | 0.25 | $32 | $32, 8 boards | correct |  |
| SC-016 | 1 | $0, 8 not made | $0, 0 boards, 8 not made | correct |  |
| SC-017 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-017 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-017 | 1 | $5.5 | $5.5, 1 board | correct |  |
| SC-018 | 0 | $16 | $16, 2 boards | correct |  |
| SC-018 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-018 | 1 | $24 | $40, 5 boards | incorrect | glue-offcuts |
| SC-019 | 0 | $18 | $36, 2 boards | incorrect | missed-layouts |
| SC-019 | 0.25 | $18 | $36, 2 boards | incorrect | missed-layouts |
| SC-019 | 1 | $36 | $54, 3 boards | incorrect | glue-offcuts |
| SC-020 | 0 | $16 | $24, 3 boards · $32, 4 boards | incorrect | missed-layouts |
| SC-020 | 0.25 | $16 | $24, 3 boards · $32, 4 boards | incorrect | missed-layouts |
| SC-020 | 1 | $24 | $40, 5 boards | incorrect | glue-offcuts |
| SC-021 | 0 | $45 | $90, 2 boards | incorrect | missed-layouts |
| SC-021 | 0.25 | $45 | $90, 2 boards | incorrect | missed-layouts |
| SC-021 | 1 | $90 | $90, 2 boards | correct |  |
| SC-022 | 0 | $45 | $90, 2 boards | incorrect | missed-layouts |
| SC-022 | 0.25 | $45 | $90, 2 boards | incorrect | missed-layouts |
| SC-022 | 1 | $90 | $90, 2 boards | correct |  |
| SC-023 | 0 | $45 | $90, 2 boards | incorrect | missed-layouts |
| SC-023 | 0.25 | $45 | $90, 2 boards | incorrect | missed-layouts |
| SC-023 | 1 | $90 | $90, 2 boards | correct |  |
| SC-024 | 0 | $18 | $18, 1 board | correct |  |
| SC-024 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-024 | 1 | $36 | $36, 2 boards | correct |  |
| SC-025 | 0 | $18 | $36, 2 boards | incorrect | missed-layouts |
| SC-025 | 0.25 | $18 | $36, 2 boards | incorrect | missed-layouts |
| SC-025 | 1 | $36 | $36, 2 boards | correct |  |
| SC-026 | 0 | $11 | $11, 1 board | correct |  |
| SC-026 | 0.25 | $11 | $11, 1 board | correct |  |
| SC-026 | 1 | $16 | $22, 2 boards | incorrect | glue-offcuts |
| SC-027 | 0 | $18 | $18, 1 board | correct |  |
| SC-027 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-027 | 1 | $22.5 | $22.5, 2 boards · $28, 2 boards | correct |  |
| SC-028 | 0 | $60 | $60, 2 boards | correct |  |
| SC-028 | 0.25 | $60 | $60, 2 boards | correct |  |
| SC-028 | 1 | $60 | $60, 2 boards | correct |  |
| SC-029 | 0 | $11 | $11, 1 board | correct |  |
| SC-029 | 0.25 | $11 | $11, 1 board | correct |  |
| SC-029 | 1 | $11 | $11, 1 board | correct |  |
| SC-030 | 0 | $18 | $18, 1 board | correct |  |
| SC-030 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-030 | 1 | $18, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-031 | 0 | $16 | $16, 2 boards | correct |  |
| SC-031 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-031 | 1 | $0, 6 not made | $0, 0 boards, 6 not made | correct |  |
| SC-032 | 0 | $10 | $10, 2 boards | correct |  |
| SC-032 | 0.25 | $10 | $10, 2 boards | correct |  |
| SC-032 | 1 | $40 | $40, 8 boards | correct |  |
| SC-033 | 0 | $9 | $9, 1 board | correct |  |
| SC-033 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-033 | 1 | $18 | $18, 2 boards | correct |  |
| SC-034 | 0 | $9 | $9, 1 board | correct |  |
| SC-034 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-034 | 1 | $18 | $18, 2 boards | correct |  |
| SC-035 | 0 | $12.5 | $12.5, 1 board | correct |  |
| SC-035 | 0.25 | $12.5 | $12.5, 1 board | correct |  |
| SC-035 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-036 | 0 | $20 | $20, 1 board | correct |  |
| SC-036 | 0.25 | $20 | $20, 1 board | correct |  |
| SC-036 | 1 | $40, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-037 | 0 | $14 | $14, 2 boards | correct |  |
| SC-037 | 0.25 | $14 | $14, 2 boards | correct |  |
| SC-037 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-038 | 0 | $8 | $8, 1 board | correct |  |
| SC-038 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-038 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-039 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-039 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-039 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-040 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-040 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-040 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-041 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-041 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-041 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-042 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-042 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-042 | 1 | $0, 5 not made | $0, 0 boards, 5 not made | correct |  |
| SC-043 | 0 | $16.5 | $16.5, 3 boards | correct |  |
| SC-043 | 0.25 | $16.5 | $16.5, 3 boards | correct |  |
| SC-043 | 1 | $0, 6 not made | $0, 0 boards, 6 not made | correct |  |
| SC-044 | 0 | $11 | $11, 2 boards | correct |  |
| SC-044 | 0.25 | $11 | $16.5, 3 boards | incorrect | missed-layouts |
| SC-044 | 1 | $0, 6 not made | $0, 0 boards, 6 not made | correct |  |
| SC-045 | 0 | $11 | $11, 1 board | correct |  |
| SC-045 | 0.25 | $11 | $11, 1 board | correct |  |
| SC-045 | 1 | $22 | $22, 2 boards | correct |  |
| SC-046 | 0 | $14 | $14, 1 board | correct |  |
| SC-046 | 0.25 | $14 | $14, 1 board | correct |  |
| SC-046 | 1 | $14 | $14, 1 board | correct |  |
| SC-048 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-048 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-048 | 1 | $0, 17 not made | $0, 0 boards, 17 not made | correct |  |
| SC-049 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-049 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-049 | 1 | $0, 21 not made | $0, 0 boards, 21 not made | correct |  |
| SC-050 | 0 | $18 | $18, 1 board | correct |  |
| SC-050 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-050 | 1 | $18 | $18, 1 board | correct |  |
| SC-052 | 0 | $10 | $10, 1 board | correct |  |
| SC-052 | 0.25 | $10 | $10, 1 board | correct |  |
| SC-052 | 1 | $30 | $30, 3 boards | correct |  |
| SC-053 | 0 | $10 | $10, 1 board | correct |  |
| SC-053 | 0.25 | $10 | $10, 1 board | correct |  |
| SC-053 | 1 | $30 | $30, 3 boards | correct |  |
| SC-054 | 0 | $90 | $90, 2 boards | correct |  |
| SC-054 | 0.25 | $90 | $90, 2 boards | correct |  |
| SC-054 | 1 | $90 | $90, 2 boards | correct |  |
| SC-055 | 0 | $9.5 | $9.5, 2 boards | correct |  |
| SC-055 | 0.25 | $9.5 | $9.5, 2 boards | correct |  |
| SC-055 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-056 | 0 | $11 | $11, 2 boards | correct |  |
| SC-056 | 0.25 | $11 | $11, 2 boards | correct |  |
| SC-056 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-057 | 0 | $8 | $8, 1 board | correct |  |
| SC-057 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-057 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-058 | 0 | $8 | $8, 1 board | correct |  |
| SC-058 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-058 | 1 | $24 | $32, 4 boards | incorrect | glue-offcuts |
| SC-059 | 0 | $8 | $8, 1 board | correct |  |
| SC-059 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-059 | 1 | $24 | $32, 4 boards | incorrect | glue-offcuts |
| SC-060 | 0 | $8 | $8, 1 board | correct |  |
| SC-060 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-060 | 1 | $24 | $32, 4 boards | incorrect | glue-offcuts |
| SC-061 | 0 | $18 | $18, 1 board | correct |  |
| SC-061 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-061 | 1 | $36 | $36, 2 boards | correct |  |
| SC-062 | 0 | $18 | $18, 1 board | correct |  |
| SC-062 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-062 | 1 | $36 | $36, 2 boards | correct |  |
| SC-063 | 0 | $8 | $8, 1 board | correct |  |
| SC-063 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-063 | 1 | $16 | $24, 3 boards | incorrect | glue-offcuts |
| SC-065 | 0 | $8 | $8, 1 board | correct |  |
| SC-065 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-065 | 1 | $16 | $24, 3 boards | incorrect | glue-offcuts |
| SC-066 | 0 | $8 | $8, 1 board | correct |  |
| SC-066 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-066 | 1 | $16 | $24, 3 boards | incorrect | glue-offcuts |
| SC-067 | 0 | $8 | $8, 1 board | correct |  |
| SC-067 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-067 | 1 | $16 | $24, 3 boards | incorrect | glue-offcuts |
| SC-069 | 0 | $8 | $8, 1 board | correct |  |
| SC-069 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-069 | 1 | $8 | $8, 1 board | correct |  |
| SC-071 | 0 | $8 | $8, 2 boards | correct |  |
| SC-071 | 0.25 | $8 | $8, 2 boards | correct |  |
| SC-071 | 1 | $12 | $12, 3 boards | correct |  |
| SC-074 | 0 | $4 | $4, 1 board | correct |  |
| SC-074 | 0.25 | $4 | $4, 1 board | correct |  |
| SC-074 | 1 | $8 | $8, 2 boards | correct |  |
| SC-075 | 0 | $7 | $7, 1 board | correct |  |
| SC-075 | 0.25 | $7 | $7, 1 board | correct |  |
| SC-075 | 1 | $21 | $21, 3 boards | correct |  |
| SC-076 | 0 | $7 | $7, 1 board | correct |  |
| SC-076 | 0.25 | $7 | $7, 1 board | correct |  |
| SC-076 | 1 | $21 | $21, 3 boards | correct |  |
| SC-078 | 0 | $45 | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-078 | 0.25 | $45 | $0, 0 boards, 1 not made | incorrect | kerf-at-end, board-size |
| SC-078 | 1 | $45 | $0, 0 boards, 1 not made | incorrect | kerf-at-end, board-size |
| SC-080 | 0 | $5.5 | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-080 | 0.25 | $5.5 | $0, 0 boards, 1 not made | incorrect | kerf-at-end |
| SC-080 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-081 | 0 | $1 | $1, 1 board | correct |  |
| SC-081 | 0.25 | $1 | $1, 1 board | correct |  |
| SC-081 | 1 | $2 | $2, 2 boards | correct |  |
| SC-082 | 0 | $1 | $1, 1 board | correct |  |
| SC-082 | 0.25 | $1 | $1, 1 board | correct |  |
| SC-082 | 1 | $2 | $2, 2 boards | correct |  |
| SC-083 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-083 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-083 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-084 | 0 | $8 | $8, 1 board | correct |  |
| SC-084 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-084 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-085 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-085 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-085 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-086 | 0 | $45 | $45, 1 board | correct |  |
| SC-086 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-086 | 1 | $90 | $90, 2 boards | correct |  |
| SC-087 | 0 | $90 | $90, 2 boards | correct |  |
| SC-087 | 0.25 | $90 | $90, 2 boards | correct |  |
| SC-087 | 1 | $135 | $135, 3 boards | correct |  |
| SC-088 | 0 | $45 | $45, 1 board | correct |  |
| SC-088 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-088 | 1 | $90 | $90, 2 boards | correct |  |
| SC-089 | 0 | $12 | $12, 1 board | correct |  |
| SC-089 | 0.25 | $12 | $12, 1 board | correct |  |
| SC-089 | 1 | $12 | $12, 1 board | correct |  |
| SC-090 | 0 | $8 | $8, 1 board | correct |  |
| SC-090 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-090 | 1 | $8 | $8, 1 board | correct |  |
| SC-091 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-091 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-091 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-092 | 0 | $9 | $9, 1 board | correct |  |
| SC-092 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-092 | 1 | $9 | $9, 1 board | correct |  |
| SC-093 | 0 | $9 | $9, 1 board | correct |  |
| SC-093 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-093 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-094 | 0 | $100 | $100, 2 boards | correct |  |
| SC-094 | 0.25 | $100 | $100, 2 boards | correct |  |
| SC-094 | 1 | $100 | $100, 2 boards | correct |  |
| SC-095 | 0 | $3 | $3, 1 board | correct |  |
| SC-095 | 0.25 | $3 | $3, 1 board | correct |  |
| SC-095 | 1 | $3 | $3, 1 board | correct |  |
| SC-096 | 0 | $6 | $6, 1 board | correct |  |
| SC-096 | 0.25 | $6 | $6, 1 board | correct |  |
| SC-096 | 1 | $18 | $18, 3 boards | correct |  |
| SC-097 | 0 | $12 | $12, 2 boards | correct |  |
| SC-097 | 0.25 | $18 | $18, 3 boards | correct |  |
| SC-097 | 1 | $18 | $18, 3 boards | correct |  |
| SC-098 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-098 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-098 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-099 | 0 | $45 | $45, 1 board | correct |  |
| SC-099 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-099 | 1 | $90 | $90, 2 boards | correct |  |
| SC-100 | 0 | $36 | $54, 3 boards | incorrect | glue-joint-kerf |
| SC-100 | 0.25 | $54 | $54, 3 boards | correct |  |
| SC-100 | 1 | $54 | $54, 3 boards | correct |  |
| SC-101 | 0 | $16 | $16, 2 boards | correct |  |
| SC-101 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-101 | 1 | $16 | $16, 2 boards | correct |  |
| SC-102 | 0 | $8 | $8, 1 board | correct |  |
| SC-102 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-102 | 1 | $8 | $8, 1 board | correct |  |
| SC-103 | 0 | $8 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-103 | 0.25 | $8 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-103 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-104 | 0 | $16 | $16, 2 boards | correct |  |
| SC-104 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-104 | 1 | $16 | $16, 2 boards | correct |  |
| SC-105 | 0 | $24 | $24, 3 boards | correct |  |
| SC-105 | 0.25 | $24 | $24, 3 boards | correct |  |
| SC-105 | 1 | $40 | $64, 8 boards | incorrect | glue-offcuts |
| SC-106 | 0 | $10 | $10, 1 board | correct |  |
| SC-106 | 0.25 | $10 | $10, 1 board | correct |  |
| SC-106 | 1 | $10 | $10, 1 board | correct |  |
| SC-107 | 0 | $15 | $20, 4 boards | incorrect | glue-offcuts |
| SC-107 | 0.25 | $15 | $20, 4 boards | incorrect | glue-offcuts |
| SC-107 | 1 | $20 | $20, 4 boards | correct |  |
| SC-108 | 0 | $15 | $20, 4 boards | incorrect | glue-offcuts |
| SC-108 | 0.25 | $15 | $20, 4 boards | incorrect | glue-offcuts |
| SC-108 | 1 | $20 | $20, 4 boards | correct |  |
| SC-109 | 0 | $20 | $30, 6 boards | incorrect | glue-offcuts |
| SC-109 | 0.25 | $20 | $30, 6 boards | incorrect | glue-offcuts |
| SC-109 | 1 | $25 | $30, 6 boards | incorrect | glue-offcuts |
| SC-110 | 0 | $20 | $30, 6 boards | incorrect | glue-offcuts |
| SC-110 | 0.25 | $20 | $30, 6 boards | incorrect | glue-offcuts |
| SC-110 | 1 | $25 | $30, 6 boards | incorrect | glue-offcuts |
| SC-111 | 0 | $8 | $12, 3 boards | incorrect | glue-joint-kerf |
| SC-111 | 0.25 | $12 | $12, 3 boards | correct |  |
| SC-111 | 1 | $12 | $12, 3 boards | correct |  |
| SC-112 | 0 | $15 | $15, 5 boards | correct |  |
| SC-112 | 0.25 | $15 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-112 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-113 | 0 | $8 | $8, 1 board | correct |  |
| SC-113 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-113 | 1 | $16 | $16, 2 boards | correct |  |
| SC-114 | 0 | $8 | $8, 1 board | correct |  |
| SC-114 | 0.25 | $8 | $16, 2 boards | incorrect | glue-joint-kerf |
| SC-114 | 1 | $16 | $16, 2 boards | correct |  |
| SC-115 | 0 | $9 | $9, 1 board | correct |  |
| SC-115 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-115 | 1 | $9 | $9, 1 board | correct |  |
| SC-116 | 0 | $16 | $16, 2 boards | correct |  |
| SC-116 | 0.25 | $16 | $24, 3 boards | incorrect | glue-joint-kerf |
| SC-116 | 1 | $24 | $24, 3 boards | correct |  |
| SC-117 | 0 | $24 | $24, 3 boards | correct |  |
| SC-117 | 0.25 | $24 | $24, 3 boards | correct |  |
| SC-117 | 1 | $24 | $32, 4 boards | incorrect | glue-offcuts |
| SC-118 | 0 | $32 | $32, 4 boards | correct |  |
| SC-118 | 0.25 | $32 | $32, 4 boards | correct |  |
| SC-118 | 1 | $32 | $32, 4 boards | correct |  |
| SC-119 | 0 | $11 | $11, 2 boards | correct |  |
| SC-119 | 0.25 | $11 | $11, 2 boards | correct |  |
| SC-119 | 1 | $5.5, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-120 | 0 | $11 | $11, 2 boards | correct |  |
| SC-120 | 0.25 | $11 | $11, 2 boards | correct |  |
| SC-120 | 1 | $11 | $11, 2 boards | correct |  |
| SC-121 | 0 | $13.5 | $13.5, 2 boards · $14, 1 board | correct |  |
| SC-121 | 0.25 | $13.5 | $13.5, 2 boards · $14, 1 board | correct |  |
| SC-121 | 1 | $13.5 | $14, 1 board | incorrect | glue-joint-kerf |
| SC-122 | 0 | $24.5 | $24.5, 3 boards | correct |  |
| SC-122 | 0.25 | $24.5 | $24.5, 3 boards | correct |  |
| SC-122 | 1 | $24.5 | $27.5, 3 boards | incorrect | glue-joint-kerf |
| SC-123 | 0 | $36 | $48, 4 boards | incorrect | glue-offcuts |
| SC-123 | 0.25 | $36 | $48, 4 boards | incorrect | glue-offcuts |
| SC-123 | 1 | $48 | $48, 4 boards | correct |  |
| SC-124 | 0 | $45 | $90, 2 boards | incorrect | glue-offcuts |
| SC-124 | 0.25 | $45 | $90, 2 boards | incorrect | glue-offcuts |
| SC-124 | 1 | $45 | $90, 2 boards | incorrect | glue-offcuts |
| SC-125 | 0 | $19 | $28.5, 3 boards | incorrect | glue-offcuts |
| SC-125 | 0.25 | $19 | $28.5, 3 boards | incorrect | glue-offcuts |
| SC-125 | 1 | $19 | $28.5, 3 boards | incorrect | glue-offcuts |
| SC-126 | 0 | $24 | $32, 4 boards | incorrect | glue-offcuts |
| SC-126 | 0.25 | $24 | $32, 4 boards | incorrect | glue-offcuts |
| SC-126 | 1 | $24 | $32, 4 boards | incorrect | glue-offcuts |
| SC-127 | 0 | $23 | $30, 2 boards | incorrect | glue-offcuts |
| SC-127 | 0.25 | $23 | $30, 2 boards | incorrect | glue-offcuts |
| SC-127 | 1 | $30 | $30, 2 boards | correct |  |
| SC-128 | 0 | $24 | $32, 4 boards · $36, 2 boards | incorrect | glue-offcuts |
| SC-128 | 0.25 | $24 | $32, 4 boards · $36, 2 boards | incorrect | glue-offcuts |
| SC-128 | 1 | $32 | $32, 4 boards · $36, 2 boards | correct |  |
| SC-129 | 0 | $13 | $13, 2 boards | correct |  |
| SC-129 | 0.25 | $13 | $13, 2 boards | correct |  |
| SC-129 | 1 | $13 | $13, 2 boards | correct |  |
| SC-130 | 0 | $9 | $10, 2 boards | incorrect | glue-joint-kerf |
| SC-130 | 0.25 | $10 | $10, 2 boards | correct |  |
| SC-130 | 1 | $12 | $12, 4 boards | correct |  |
| SC-131 | 0 | $9 | $9, 1 board | correct |  |
| SC-131 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-131 | 1 | $14 | $14, 2 boards | correct |  |
| SC-132 | 0 | $18 | $18, 6 boards | correct |  |
| SC-132 | 0.25 | $18 | $22, 6 boards | incorrect | glue-joint-kerf |
| SC-132 | 1 | $22 | $24, 8 boards | incorrect | glue-offcuts |
| SC-133 | 0 | $11 | $11, 2 boards | correct |  |
| SC-133 | 0.25 | $11 | $11, 2 boards | correct |  |
| SC-133 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-134 | 0 | $10 | $10, 2 boards | correct |  |
| SC-134 | 0.25 | $10 | $10, 2 boards | correct |  |
| SC-134 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-135 | 0 | $17.75 | $17.75, 2 boards | correct |  |
| SC-135 | 0.25 | $17.75 | $17.75, 2 boards | correct |  |
| SC-135 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-136 | 0 | $20.8 | $22.6, 4 boards | incorrect | glue-offcuts |
| SC-136 | 0.25 | $20.8 | $22.6, 4 boards | incorrect | glue-offcuts |
| SC-136 | 1 | $22.6 | $24.4, 4 boards | incorrect | glue-offcuts |
| SC-137 | 0 | $18 | $23, 3 boards | incorrect | glue-offcuts |
| SC-137 | 0.25 | $18 | $23, 3 boards | incorrect | glue-offcuts |
| SC-137 | 1 | $23 | $27, 3 boards | incorrect | glue-offcuts |
| SC-138 | 0 | $19 | $0, 0 boards, 3 not made | incorrect | glue-offcuts |
| SC-138 | 0.25 | $19 | $0, 0 boards, 3 not made | incorrect | glue-offcuts |
| SC-138 | 1 | $19, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-139 | 0 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-139 | 0.25 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-139 | 1 | $18.5 | $18.5, 2 boards | correct |  |
| SC-140 | 0 | $22 | $22, 4 boards | correct |  |
| SC-140 | 0.25 | $22 | $22, 4 boards | correct |  |
| SC-140 | 1 | $22 | $22, 4 boards | correct |  |
| SC-141 | 0 | $0 | $0, 3 boards · $18, 1 board | correct |  |
| SC-141 | 0.25 | $0 | $0, 3 boards · $18, 1 board | correct |  |
| SC-141 | 1 | $18 | $18, 1 board | correct |  |
| SC-142 | 0 | $0 | $0, 5 boards | correct |  |
| SC-142 | 0.25 | $0 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-142 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-143 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-143 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-143 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-144 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-144 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-144 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-145 | 0 | $0, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan, name-mixups |
| SC-145 | 0.25 | $0, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan, name-mixups |
| SC-145 | 1 | $0, 1 not made | $0, 0 boards, 2 not made | incorrect | kerf-at-end, glue-joint-kerf, no-partial-plan, name-mixups |
| SC-146 | 0 | $13.5 | $16.5, 3 boards | incorrect | glue-joint-kerf |
| SC-146 | 0.25 | $16.5 | $16.5, 3 boards | correct |  |
| SC-146 | 1 | $16.5 | $16.5, 3 boards | correct |  |
| SC-147 | 0 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-147 | 0.25 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-147 | 1 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-148 | 0 | $15.99 | $15.99, 1 board | correct |  |
| SC-148 | 0.25 | $15.99 | $15.99, 1 board | correct |  |
| SC-148 | 1 | $15.99 | $15.99, 1 board | correct |  |
| SC-149 | 0 | $15 | $15, 1 board | correct |  |
| SC-149 | 0.25 | $15 | $15, 1 board | correct |  |
| SC-149 | 1 | $23 | $30, 2 boards | incorrect | glue-offcuts |
| SC-150 | 0 | $18 | $18, 1 board | correct |  |
| SC-150 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-150 | 1 | $18 | $18, 1 board | correct |  |
| SC-151 | 0 | $26 | $26, 2 boards · $36, 2 boards | correct |  |
| SC-151 | 0.25 | $26 | $26, 2 boards · $36, 2 boards | correct |  |
| SC-151 | 1 | $26 | $36, 2 boards | incorrect | glue-joint-kerf |
| SC-152 | 0 | $8 | $8, 1 board · $14, 1 board | correct |  |
| SC-152 | 0.25 | $8 | $8, 1 board · $14, 1 board | correct |  |
| SC-152 | 1 | $8 | $8, 1 board · $18, 1 board | correct |  |
| SC-153 | 0 | $18 | $18, 1 board | correct |  |
| SC-153 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-153 | 1 | $18 | $18, 1 board | correct |  |
| SC-154 | 0 | $15 | $20, 4 boards · $24, 2 boards | incorrect | glue-offcuts |
| SC-154 | 0.25 | $15 | $20, 4 boards · $24, 2 boards | incorrect | glue-offcuts |
| SC-154 | 1 | $20 | $20, 4 boards · $24, 2 boards | correct |  |
| SC-155 | 0 | $17 | $22, 3 boards · $24, 2 boards | incorrect | glue-offcuts |
| SC-155 | 0.25 | $17 | $22, 3 boards · $24, 2 boards | incorrect | glue-offcuts |
| SC-155 | 1 | $22 | $22, 3 boards · $24, 2 boards | correct |  |
| SC-156 | 0 | $9 | $9, 1 board | correct |  |
| SC-156 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-156 | 1 | $18 | $18, 2 boards | correct |  |
| SC-157 | 0 | $13 | $13, 2 boards | correct |  |
| SC-157 | 0.25 | $13 | $13, 2 boards | correct |  |
| SC-157 | 1 | $18 | $18, 2 boards | correct |  |
| SC-158 | 0 | $12 | $12, 3 boards | correct |  |
| SC-158 | 0.25 | $12 | $12, 3 boards | correct |  |
| SC-158 | 1 | $24.02 | $24.02, 2 boards | correct |  |
| SC-159 | 0 | $20 | $20, 5 boards · $30, 1 board | correct |  |
| SC-159 | 0.25 | $20 | $20, 5 boards · $30, 1 board | correct |  |
| SC-159 | 1 | $20 | $20, 5 boards · $30, 1 board | correct |  |
| SC-160 | 0 | $19.5 | $19.5, 1 board | correct |  |
| SC-160 | 0.25 | $19.5 | $19.5, 1 board | correct |  |
| SC-160 | 1 | $19.5 | $19.5, 1 board | correct |  |
| SC-161 | 0 | $26 | $27, 5 boards | incorrect | glue-joint-kerf |
| SC-161 | 0.25 | $27 | $27, 5 boards | correct |  |
| SC-161 | 1 | $27 | $27, 5 boards | correct |  |
| SC-162 | 0 | $24 | $24, 6 boards | correct |  |
| SC-162 | 0.25 | $24 | $24, 6 boards | correct |  |
| SC-162 | 1 | $24 | $24, 6 boards | correct |  |
| SC-163 | 0 | $12 | $12, 2 boards | correct |  |
| SC-163 | 0.25 | $12 | $12, 2 boards | correct |  |
| SC-163 | 1 | $12, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-164 | 0 | $19 | $19, 1 board | correct |  |
| SC-164 | 0.25 | $19 | $19, 1 board | correct |  |
| SC-164 | 1 | $29 | $29, 2 boards | correct |  |
| SC-165 | 0 | $29 | $29, 2 boards · $38, 2 boards | correct |  |
| SC-165 | 0.25 | $29 | $29, 2 boards · $38, 2 boards | correct |  |
| SC-165 | 1 | $29 | $38, 2 boards | incorrect | glue-offcuts |
| SC-166 | 0 | $8.98 | $8.98, 2 boards · $9, 1 board | correct |  |
| SC-166 | 0.25 | $8.98 | $8.98, 2 boards · $9, 1 board | correct |  |
| SC-166 | 1 | $8.98 | $9, 1 board | incorrect | glue-joint-kerf |
| SC-167 | 0 | $8 | $8, 1 board | correct |  |
| SC-167 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-167 | 1 | $8 | $8, 1 board | correct |  |
| SC-168 | 0 | $15 | $23, 2 boards | incorrect | glue-offcuts |
| SC-168 | 0.25 | $15 | $23, 2 boards | incorrect | glue-offcuts |
| SC-168 | 1 | $24 | $24, 3 boards | correct |  |
| SC-169 | 0 | $20 | $25, 2 boards | incorrect | glue-offcuts |
| SC-169 | 0.25 | $20 | $25, 2 boards | incorrect | glue-offcuts |
| SC-169 | 1 | $25 | $25, 2 boards | correct |  |
| SC-170 | 0 | $20 | $25, 2 boards | incorrect | glue-offcuts |
| SC-170 | 0.25 | $20 | $25, 2 boards | incorrect | glue-offcuts |
| SC-170 | 1 | $25 | $30, 3 boards | incorrect | glue-offcuts |
| SC-171 | 0 | $24 | $24, 3 boards · $26, 2 boards | correct |  |
| SC-171 | 0.25 | $24 | $24, 3 boards · $26, 2 boards | correct |  |
| SC-171 | 1 | $24 | $26, 2 boards | incorrect | glue-joint-kerf |
| SC-172 | 0 | $16 | $16, 2 boards | correct |  |
| SC-172 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-172 | 1 | $36 | $36, 2 boards | correct |  |
| SC-173 | 0 | $16 | $16, 2 boards | correct |  |
| SC-173 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-173 | 1 | $16 | $16, 2 boards | correct |  |
| SC-174 | 0 | $11 | $11, 2 boards | correct |  |
| SC-174 | 0.25 | $11 | $11, 2 boards | correct |  |
| SC-174 | 1 | $11 | $14, 3 boards | incorrect | glue-joint-kerf |
| SC-175 | 0 | $6 | $6, 3 boards | correct |  |
| SC-175 | 0.25 | $6 | $6, 3 boards | correct |  |
| SC-175 | 1 | $6 | $8, 4 boards | incorrect | glue-joint-kerf |
| SC-176 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-176 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-176 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-177 | 0 | $28 | $28, 2 boards | correct |  |
| SC-177 | 0.25 | $28 | $28, 2 boards | correct |  |
| SC-177 | 1 | $28 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-178 | 0 | $8 | $16, 2 boards | incorrect | glue-joint-kerf |
| SC-178 | 0.25 | $8 | $16, 2 boards | incorrect | glue-joint-kerf |
| SC-178 | 1 | $16 | $16, 2 boards | correct |  |
| SC-179 | 0 | $8 | $28, 2 boards | incorrect | missed-layouts |
| SC-179 | 0.25 | $8 | $28, 2 boards | incorrect | missed-layouts |
| SC-179 | 1 | $8 | $30, 2 boards | incorrect | missed-layouts |
| SC-180 | 0 | $18 | $18, 1 board | correct |  |
| SC-180 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-180 | 1 | $18 | $18, 1 board | correct |  |
| SC-181 | 0 | $15 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-181 | 0.25 | $15 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-181 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-182 | 0 | $15 | $18, 6 boards | incorrect | glue-joint-kerf |
| SC-182 | 0.25 | $15 | $18, 6 boards | incorrect | glue-joint-kerf |
| SC-182 | 1 | $18 | $18, 6 boards | correct |  |
| SC-183 | 0 | $9 | $9, 1 board | correct |  |
| SC-183 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-183 | 1 | $9 | $9, 1 board | correct |  |
| SC-184 | 0 | $15 | $20, 2 boards | incorrect | glue-offcuts |
| SC-184 | 0.25 | $15 | $20, 2 boards | incorrect | glue-offcuts |
| SC-184 | 1 | $20 | $20, 2 boards | correct |  |
| SC-185 | 0 | $15 | $20, 2 boards | incorrect | glue-offcuts |
| SC-185 | 0.25 | $15 | $20, 2 boards | incorrect | glue-offcuts |
| SC-185 | 1 | $20 | $20, 2 boards | correct |  |
| SC-186 | 0 | $2 | $2, 1 board | correct |  |
| SC-186 | 0.25 | $2 | $2, 1 board | correct |  |
| SC-186 | 1 | $4 | $4, 2 boards | correct |  |
| SC-187 | 0 | $14 | $14, 2 boards | correct |  |
| SC-187 | 0.25 | $14 | $14, 2 boards | correct |  |
| SC-187 | 1 | $14 | $14, 2 boards | correct |  |
| SC-188 | 0 | $45 | $45, 15 boards | correct |  |
| SC-188 | 0.25 | $45 | $0, 0 boards, 3 not made | incorrect | glue-joint-kerf |
| SC-188 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-189 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-189 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-189 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-190 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-190 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-190 | 1 | $5.5 | $5.5, 1 board | correct |  |
| SC-191 | 0 | $7 | $7, 2 boards · $18, 1 board | correct |  |
| SC-191 | 0.25 | $7 | $7, 2 boards · $18, 1 board | correct |  |
| SC-191 | 1 | $18 | $18, 1 board | correct |  |
| SC-192 | 0 | $18 | $18, 1 board | correct |  |
| SC-192 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-192 | 1 | $18 | $18, 1 board | correct |  |
| SC-193 | 0 | $6 | $6, 2 boards | correct |  |
| SC-193 | 0.25 | $6 | $6, 2 boards | correct |  |
| SC-193 | 1 | $7 | $7, 3 boards | correct |  |
| SC-194 | 0 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-194 | 0.25 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-194 | 1 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-195 | 0 | $23.5 | $23.5, 2 boards | correct |  |
| SC-195 | 0.25 | $23.5 | $23.5, 2 boards | correct |  |
| SC-195 | 1 | $23.5 | $23.5, 2 boards | correct |  |
| SC-196 | 0 | $32 | $32, 1 board | correct |  |
| SC-196 | 0.25 | $32 | $32, 1 board | correct |  |
| SC-196 | 1 | $32 | $32, 1 board | correct |  |
| SC-197 | 0 | $27 | $27, 1 board | correct |  |
| SC-197 | 0.25 | $27 | $27, 1 board | correct |  |
| SC-197 | 1 | $27 | $27, 1 board | correct |  |
| SC-198 | 0 | $22.31 | $22.31, 3 boards | correct |  |
| SC-198 | 0.25 | $22.31 | $22.31, 3 boards | correct |  |
| SC-198 | 1 | $22.31 | $0, 0 boards, 3 not made | incorrect | kerf-at-end |
| SC-199 | 0 | $14 | $14, 1 board | correct |  |
| SC-199 | 0.25 | $14 | $14, 1 board | correct |  |
| SC-199 | 1 | $15 | $15, 1 board | correct |  |
| SC-200 | 0 | $60 | $60, 3 boards | correct |  |
| SC-200 | 0.25 | $60 | $60, 3 boards | correct |  |
| SC-200 | 1 | $60 | $60, 3 boards | correct |  |
| SC-201 | 0 | $40 | $40, 1 board | correct |  |
| SC-201 | 0.25 | $40 | $40, 1 board | correct |  |
| SC-201 | 1 | $40 | $80, 2 boards | incorrect | glue-offcuts |
| SC-202 | 0 | $52 | $52, 2 boards | correct |  |
| SC-202 | 0.25 | $52 | $52, 2 boards | correct |  |
| SC-202 | 1 | $52 | $52, 2 boards | correct |  |
| SC-203 | 0 | $24 | $24, 1 board | correct |  |
| SC-203 | 0.25 | $24 | $24, 1 board | correct |  |
| SC-203 | 1 | $24 | $24, 1 board | correct |  |
| SC-204 | 0 | $17.5 | $17.5, 1 board | correct |  |
| SC-204 | 0.25 | $17.5 | $17.5, 1 board | correct |  |
| SC-204 | 1 | $18.33 | $26.67, 2 boards | incorrect | glue-joint-kerf |
| SC-205 | 0 | $16.5 | $16.5, 2 boards · $17.5, 1 board | correct |  |
| SC-205 | 0.25 | $16.5 | $16.5, 2 boards · $17.5, 1 board | correct |  |
| SC-205 | 1 | $16.5 | $24.75, 3 boards | incorrect | glue-joint-kerf |
| SC-206 | 0 | $28.13 | $28.13, 2 boards | correct |  |
| SC-206 | 0.25 | $28.13 | $28.13, 2 boards | correct |  |
| SC-206 | 1 | $31.25 | $31.25, 2 boards | correct |  |
| SC-207 | 0 | $28.13 | $28.13, 2 boards | correct |  |
| SC-207 | 0.25 | $28.13 | $28.13, 2 boards | correct |  |
| SC-207 | 1 | $31.25 | $31.25, 2 boards | correct |  |
| SC-208 | 0 | $39.38 | $39.38, 3 boards · $42, 1 board | correct |  |
| SC-208 | 0.25 | $39.38 | $39.38, 3 boards · $42, 1 board | correct |  |
| SC-208 | 1 | $39.38 | $42, 1 board | incorrect | glue-joint-kerf |
| SC-209 | 0 | $40 | $40, 4 boards | correct |  |
| SC-209 | 0.25 | $40 | $40, 4 boards | correct |  |
| SC-209 | 1 | $40 | $50, 5 boards | incorrect | glue-joint-kerf |
| SC-210 | 0 | $11.46 | $11.46, 1 board · $12.46, 1 board | correct |  |
| SC-210 | 0.25 | $11.46 | $11.46, 1 board · $12.46, 1 board | correct |  |
| SC-210 | 1 | $12.46 | $12.46, 1 board | correct |  |
| SC-211 | 0 | $60 | $60, 1 board | correct |  |
| SC-211 | 0.25 | $60 | $60, 1 board | correct |  |
| SC-211 | 1 | $60 | $60, 1 board | correct |  |
| SC-212 | 0 | $60 | $60, 1 board | correct |  |
| SC-212 | 0.25 | $60 | $60, 1 board | correct |  |
| SC-212 | 1 | $90 | $90, 10 boards | correct |  |
| SC-213 | 0 | $55.91 | $55.91, 7 boards | correct |  |
| SC-213 | 0.25 | $55.91 | $55.91, 7 boards | correct |  |
| SC-213 | 1 | $55.91 | $55.91, 7 boards | correct |  |
| SC-214 | 0 | $6 | $6, 1 board | correct |  |
| SC-214 | 0.25 | $6 | $6, 1 board | correct |  |
| SC-214 | 1 | $6 | $6, 1 board | correct |  |
| SC-215 | 0 | $64 | $64, 2 boards · $64, 4 boards | correct |  |
| SC-215 | 0.25 | $64 | $64, 2 boards · $64, 4 boards | correct |  |
| SC-215 | 1 | $64 | $80, 3 boards · $80, 5 boards | incorrect | glue-joint-kerf |
| SC-216 | 0 | $69.1 | $69.1, 1 board | correct |  |
| SC-216 | 0.25 | $69.1 | $69.1, 1 board | correct |  |
| SC-216 | 1 | $138.2 | $138.2, 2 boards | correct |  |
| SC-217 | 0 | $85.33 | $85.33, 2 boards · $106.67, 1 board | correct |  |
| SC-217 | 0.25 | $85.33 | $85.33, 2 boards · $106.67, 1 board | correct |  |
| SC-217 | 1 | $85.33 | $85.33, 2 boards · $106.67, 1 board | correct |  |
| SC-218 | 0 | $45 | $45, 1 board | correct |  |
| SC-218 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-218 | 1 | $90 | $90, 2 boards | correct |  |
| SC-219 | 0 | $28 | $28, 1 board | correct |  |
| SC-219 | 0.25 | $28 | $28, 1 board | correct |  |
| SC-219 | 1 | $28 | $28, 1 board | correct |  |
| SC-220 | 0 | $45 | $45, 1 board | correct |  |
| SC-220 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-220 | 1 | $45 | $45, 1 board | correct |  |
| SC-221 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-221 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-221 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-222 | 0 | $60 | $60, 1 board | correct |  |
| SC-222 | 0.25 | $60 | $60, 1 board | correct |  |
| SC-222 | 1 | $60 | $60, 1 board | correct |  |
| SC-223 | 0 | $25 | $25, 1 board | correct |  |
| SC-223 | 0.25 | $25 | $25, 1 board | correct |  |
| SC-223 | 1 | $25 | $25, 1 board | correct |  |
| SC-224 | 0 | $50 | $50, 1 board | correct |  |
| SC-224 | 0.25 | $50 | $50, 1 board | correct |  |
| SC-224 | 1 | $50 | $50, 1 board | correct |  |
| SC-225 | 0 | $100 | $100, 2 boards | correct |  |
| SC-225 | 0.25 | $100 | $100, 2 boards | correct |  |
| SC-225 | 1 | $100 | $100, 2 boards | correct |  |
| SC-226 | 0 | $30 | $30, 1 board | correct |  |
| SC-226 | 0.25 | $30 | $30, 1 board | correct |  |
| SC-226 | 1 | $60 | $60, 2 boards | correct |  |
| SC-227 | 0 | $65 | $65, 2 boards | correct |  |
| SC-227 | 0.25 | $65 | $65, 2 boards | correct |  |
| SC-227 | 1 | $65 | $65, 2 boards | correct |  |
| SC-228 | 0 | $50 | $50, 1 board | correct |  |
| SC-228 | 0.25 | $50 | $50, 1 board | correct |  |
| SC-228 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-229 | 0 | $100 | $100, 2 boards | correct |  |
| SC-229 | 0.25 | $100 | $100, 2 boards | correct |  |
| SC-229 | 1 | $100 | $100, 2 boards | correct |  |
| SC-230 | 0 | $50 | $50, 1 board | correct |  |
| SC-230 | 0.25 | $50 | $50, 1 board | correct |  |
| SC-230 | 1 | $100 | $0, 0 boards, 29 not made | incorrect | kerf-at-end |
| SC-231 | 0 | $50 | $50, 1 board | correct |  |
| SC-231 | 0.25 | $50 | $50, 1 board | correct |  |
| SC-231 | 1 | $100 | $0, 0 boards, 30 not made | incorrect | kerf-at-end |
| SC-232 | 0 | $50 | $50, 1 board | correct |  |
| SC-232 | 0.25 | $50 | $50, 1 board | correct |  |
| SC-232 | 1 | $50 | $50, 1 board | correct |  |
| SC-233 | 0 | $50 | $50, 1 board | correct |  |
| SC-233 | 0.25 | $50 | $50, 1 board | correct |  |
| SC-233 | 1 | $50 | $50, 1 board | correct |  |
| SC-234 | 0 | $50 | $50, 1 board | correct |  |
| SC-234 | 0.25 | $50 | $50, 1 board | correct |  |
| SC-234 | 1 | $100 | $100, 2 boards | correct |  |
| SC-235 | 0 | $48 | $48, 12 boards | correct |  |
| SC-235 | 0.25 | $48 | $48, 12 boards | correct |  |
| SC-235 | 1 | $100 | $100, 2 boards | correct |  |
| SC-236 | 0 | $50 | $50, 2 boards | correct |  |
| SC-236 | 0.25 | $50 | $50, 2 boards | correct |  |
| SC-236 | 1 | $50 | $50, 2 boards | correct |  |
| SC-237 | 0 | $40 | $40, 1 board | correct |  |
| SC-237 | 0.25 | $40 | $40, 1 board | correct |  |
| SC-237 | 1 | $160 | $160, 4 boards | correct |  |
| SC-239 | 0 | $90 | $90, 2 boards | correct |  |
| SC-239 | 0.25 | $90 | $90, 2 boards | correct |  |
| SC-239 | 1 | $180 | $0, 0 boards, 4 not made | incorrect | kerf-at-end |
| SC-240 | 0 | $45 | $45, 1 board | correct |  |
| SC-240 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-240 | 1 | $45 | $45, 1 board | correct |  |
| SC-241 | 0 | $38 | $38, 1 board | correct |  |
| SC-241 | 0.25 | $38 | $38, 1 board | correct |  |
| SC-241 | 1 | $38 | $38, 1 board | correct |  |
| SC-242 | 0 | $45 | $45, 1 board · $45, 2 boards | correct |  |
| SC-242 | 0.25 | $45 | $45, 1 board · $45, 2 boards | correct |  |
| SC-242 | 1 | $45 | $45, 1 board · $45, 2 boards | correct |  |
| SC-243 | 0 | $25 | $25, 2 boards | correct |  |
| SC-243 | 0.25 | $25 | $25, 2 boards | correct |  |
| SC-243 | 1 | $25 | $25, 2 boards | correct |  |
| SC-244 | 0 | $25 | $25, 1 board | correct |  |
| SC-244 | 0.25 | $25 | $25, 1 board | correct |  |
| SC-244 | 1 | $50 | $50, 2 boards | correct |  |
| SC-246 | 0 | $12 | $12, 1 board | correct |  |
| SC-246 | 0.25 | $12 | $12, 1 board | correct |  |
| SC-246 | 1 | $24 | $24, 2 boards | correct |  |
| SC-247 | 0 | $45 | $45, 1 board | correct |  |
| SC-247 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-247 | 1 | $45 | $45, 1 board | correct |  |
| SC-248 | 0 | $12 | $12, 1 board | correct |  |
| SC-248 | 0.25 | $12 | $12, 1 board | correct |  |
| SC-248 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-249 | 0 | $90 | $90, 2 boards | correct |  |
| SC-249 | 0.25 | $90 | $90, 2 boards | correct |  |
| SC-249 | 1 | $135 | $135, 3 boards | correct |  |
| SC-250 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-250 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-250 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-251 | 0 | $12 | $12, 2 boards | correct |  |
| SC-251 | 0.25 | $12 | $12, 2 boards | correct |  |
| SC-251 | 1 | $12 | $12, 2 boards | correct |  |
| SC-252 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-252 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-252 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-253 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-253 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-253 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-254 | 0 | $6 | $6, 1 board | correct |  |
| SC-254 | 0.25 | $6 | $6, 1 board | correct |  |
| SC-254 | 1 | $6 | $6, 1 board | correct |  |
| SC-255 | 0 | $8 | $8, 1 board | correct |  |
| SC-255 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-255 | 1 | $8 | $8, 1 board | correct |  |
| SC-256 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-256 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-256 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-257 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-257 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-257 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-258 | 0 | $4, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-258 | 0.25 | $4, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-258 | 1 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-259 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-259 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-259 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-260 | 0 | $5 | $5, 1 board | correct |  |
| SC-260 | 0.25 | $5 | $5, 1 board | correct |  |
| SC-260 | 1 | $5 | $5, 1 board | correct |  |
| SC-261 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-261 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-261 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-262 | 0 | $34 | $34, 5 boards | correct |  |
| SC-262 | 0.25 | $34 | $34, 5 boards | correct |  |
| SC-262 | 1 | $42 | $74, 10 boards | incorrect | glue-offcuts |
| SC-263 | 0 | $24, 2 not made | $0, 0 boards, 5 not made | incorrect | no-partial-plan |
| SC-263 | 0.25 | $24, 2 not made | $0, 0 boards, 5 not made | incorrect | no-partial-plan |
| SC-263 | 1 | $24, 3 not made | $0, 0 boards, 5 not made | incorrect | glue-offcuts |
| SC-264 | 0 | $8 | $8, 1 board | correct |  |
| SC-264 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-264 | 1 | $16 | $16, 2 boards | correct |  |
| SC-265 | 0 | $26 | $26, 3 boards | correct |  |
| SC-265 | 0.25 | $26 | $26, 3 boards | correct |  |
| SC-265 | 1 | $26 | $26, 3 boards | correct |  |
| SC-266 | 0 | $16, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-266 | 0.25 | $16, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-266 | 1 | $16, 1 not made | $0, 0 boards, 2 not made | incorrect | glue-joint-kerf, no-partial-plan |
| SC-267 | 0 | $34 | $34, 3 boards · $36, 2 boards | correct |  |
| SC-267 | 0.25 | $34 | $34, 3 boards · $36, 2 boards | correct |  |
| SC-267 | 1 | $34 | $34, 3 boards · $36, 2 boards | correct |  |
| SC-268 | 0 | $7 | $7, 2 boards | correct |  |
| SC-268 | 0.25 | $7 | $7, 2 boards | correct |  |
| SC-268 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-269 | 0 | $14 | $14, 2 boards | correct |  |
| SC-269 | 0.25 | $14 | $14, 2 boards | correct |  |
| SC-269 | 1 | $14 | $14, 2 boards | correct |  |
| SC-270 | 0 | $16, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-270 | 0.25 | $16, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-270 | 1 | $20, 1 not made | $0, 0 boards, 3 not made | incorrect | glue-offcuts |
| SC-271 | 0 | $6, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-271 | 0.25 | $6, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-271 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-272 | 0 | $12 | $12, 3 boards | correct |  |
| SC-272 | 0.25 | $12 | $12, 3 boards | correct |  |
| SC-272 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-273 | 0 | $18 | $18, 2 boards | correct |  |
| SC-273 | 0.25 | $18 | $18, 2 boards | correct |  |
| SC-273 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-274 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-274 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-274 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-275 | 0 | $25 | $25, 5 boards | correct |  |
| SC-275 | 0.25 | $25 | $25, 5 boards | correct |  |
| SC-275 | 1 | $55 | $55, 5 boards | correct |  |
| SC-276 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-276 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-276 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-277 | 0 | $7.5 | $7.5, 2 boards | correct |  |
| SC-277 | 0.25 | $7.5 | $7.5, 2 boards | correct |  |
| SC-277 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-279 | 0 | $0 | $0, 1 board | correct |  |
| SC-279 | 0.25 | $0 | $0, 1 board | correct |  |
| SC-279 | 1 | $8 | $8, 2 boards | correct |  |
| SC-280 | 0 | $16 | $16, 3 boards | correct |  |
| SC-280 | 0.25 | $16 | $16, 3 boards | correct |  |
| SC-280 | 1 | $24 | $40, 6 boards | incorrect | glue-offcuts |
| SC-281 | 0 | $0, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-281 | 0.25 | $0, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-281 | 1 | $0, 2 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan |
| SC-282 | 0 | $0 | $0, 1 board | correct |  |
| SC-282 | 0.25 | $0 | $0, 1 board | correct |  |
| SC-282 | 1 | $8 | $16, 3 boards · $18, 2 boards | incorrect | glue-offcuts |
| SC-283 | 0 | $8 | $8, 1 board | correct |  |
| SC-283 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-283 | 1 | $16 | $16, 2 boards | correct |  |
| SC-284 | 0 | $7 | $7, 1 board · $7, 2 boards | correct |  |
| SC-284 | 0.25 | $7 | $7, 1 board · $7, 2 boards | correct |  |
| SC-284 | 1 | $7 | $7, 1 board · $7, 2 boards | correct |  |
| SC-285 | 0 | $8 | $8, 2 boards · $18, 1 board | correct |  |
| SC-285 | 0.25 | $8 | $8, 2 boards · $18, 1 board | correct |  |
| SC-285 | 1 | $8 | $8, 2 boards · $18, 1 board | correct |  |
| SC-286 | 0 | $32 | $32, 2 boards | correct |  |
| SC-286 | 0.25 | $32 | $32, 2 boards | correct |  |
| SC-286 | 1 | $32 | $32, 2 boards | correct |  |
| SC-287 | 0 | $0 | $0, 1 board · $0, 10 boards | correct |  |
| SC-287 | 0.25 | $0 | $0, 1 board · $0, 10 boards | correct |  |
| SC-287 | 1 | $0 | $0, 1 board · $0, 10 boards | correct |  |
| SC-288 | 0 | $8, 1 not made | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-288 | 0.25 | $8, 1 not made | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-288 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-289 | 0 | $8 | $8, 3 boards · $12, 2 boards | correct |  |
| SC-289 | 0.25 | $8 | $8, 3 boards · $12, 2 boards | correct |  |
| SC-289 | 1 | $8 | $12, 2 boards · $12, 4 boards | incorrect | glue-joint-kerf |
| SC-290 | 0 | $0 | $0, 3 boards · $2, 1 board | correct |  |
| SC-290 | 0.25 | $0 | $0, 3 boards · $2, 1 board | correct |  |
| SC-290 | 1 | $2 | $2, 1 board · $2, 4 boards | correct |  |
| SC-291 | 0 | $0 | $0, 3 boards · $2, 1 board | correct |  |
| SC-291 | 0.25 | $0 | $2, 1 board · $2, 4 boards | incorrect | glue-joint-kerf |
| SC-291 | 1 | $2 | $2, 1 board · $2, 4 boards | correct |  |
| SC-292 | 0 | $0 | $0, 1 board | correct |  |
| SC-292 | 0.25 | $0 | $0, 1 board | correct |  |
| SC-292 | 1 | $0 | $0, 1 board | correct |  |
| SC-293 | 0 | $6 | $6, 2 boards | correct |  |
| SC-293 | 0.25 | $6 | $6, 2 boards | correct |  |
| SC-293 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-294 | 0 | $4 | $4, 2 boards | correct |  |
| SC-294 | 0.25 | $4 | $4, 2 boards | correct |  |
| SC-294 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-295 | 0 | $0 | $3, 5 boards · $3, 7 boards · $9, 1 board | incorrect | glue-joint-kerf |
| SC-295 | 0.25 | $3 | $3, 5 boards · $3, 7 boards · $9, 1 board | correct |  |
| SC-295 | 1 | $3 | $3, 5 boards · $3, 7 boards · $9, 1 board | correct |  |
| SC-296 | 0 | $0 | $0, 1 board · $0, 6 boards | correct |  |
| SC-296 | 0.25 | $0 | $0, 1 board · $0, 6 boards | correct |  |
| SC-296 | 1 | $0 | $0, 1 board · $0, 6 boards | correct |  |
| SC-297 | 0 | $5.5 | $5.5, 2 boards | correct |  |
| SC-297 | 0.25 | $5.5 | $5.5, 2 boards | correct |  |
| SC-297 | 1 | $0, 5 not made | $0, 0 boards, 5 not made | correct |  |
| SC-298 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-298 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-298 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-299 | 0 | $0 | $0, 1 board · $0, 2 boards | correct |  |
| SC-299 | 0.25 | $0 | $0, 1 board · $0, 2 boards | correct |  |
| SC-299 | 1 | $0 | $0, 1 board | correct |  |
| SC-300 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-300 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-300 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-301 | 0 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-301 | 0.25 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-301 | 1 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-302 | 0 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-302 | 0.25 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-302 | 1 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-303 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-303 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-303 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-304 | 0 | $0, 1 not made | Message: Your stock list is empty. Open My Stock to add some. | correct |  |
| SC-304 | 0.25 | $0, 1 not made | Message: Your stock list is empty. Open My Stock to add some. | correct |  |
| SC-304 | 1 | $0, 1 not made | Message: Your stock list is empty. Open My Stock to add some. | correct |  |
| SC-305 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-305 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-305 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-306 | 0 | $16, 1 not made | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-306 | 0.25 | $16, 1 not made | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-306 | 1 | $16, 2 not made | $0, 0 boards, 4 not made | incorrect | no-partial-plan |
| SC-307 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-307 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-307 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-308 | 0 | $9 | $9, 3 boards | correct |  |
| SC-308 | 0.25 | $9 | $9, 3 boards | correct |  |
| SC-308 | 1 | $12 | $18, 6 boards | incorrect | glue-offcuts |
| SC-309 | 0 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-309 | 0.25 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-309 | 1 | $16 | $16, 2 boards · $18, 1 board | correct |  |
| SC-310 | 0 | $8 | $8, 1 board | correct |  |
| SC-310 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-310 | 1 | $8 | $8, 1 board | correct |  |
| SC-311 | 0 | $16 | $16, 2 boards | correct |  |
| SC-311 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-311 | 1 | $16 | $16, 2 boards | correct |  |
| SC-312 | 0 | $32 | $32, 4 boards · $60, 1 board | correct |  |
| SC-312 | 0.25 | $32 | $32, 4 boards · $60, 1 board | correct |  |
| SC-312 | 1 | $32 | $32, 4 boards · $60, 1 board | correct |  |
| SC-314 | 0 | $16 | $16, 4 boards · $30, 2 boards | correct |  |
| SC-314 | 0.25 | $16 | $16, 4 boards · $30, 2 boards | correct |  |
| SC-314 | 1 | $16 | $24, 6 boards · $30, 2 boards | incorrect | glue-joint-kerf |
| SC-315 | 0 | $12 | $12, 3 boards · $15, 2 boards | correct |  |
| SC-315 | 0.25 | $12 | $12, 3 boards · $15, 2 boards | correct |  |
| SC-315 | 1 | $12 | $15, 2 boards | incorrect | glue-joint-kerf |
| SC-316 | 0 | $13.5 | $17, 2 boards | incorrect | glue-offcuts |
| SC-316 | 0.25 | $13.5 | $17, 2 boards | incorrect | glue-offcuts |
| SC-316 | 1 | $17 | $17, 2 boards | correct |  |
| SC-317 | 0 | $0 | $0, 3 boards · $9, 1 board | correct |  |
| SC-317 | 0.25 | $0 | $0, 3 boards · $9, 1 board | correct |  |
| SC-317 | 1 | $9 | $9, 1 board · $9, 4 boards | correct |  |
| SC-318 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-318 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-318 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-320 | 0 | $32 | $32, 4 boards | correct |  |
| SC-320 | 0.25 | $32 | $32, 4 boards | correct |  |
| SC-320 | 1 | $32 | $42, 4 boards | incorrect | glue-joint-kerf |
| SC-321 | 0 | $18 | $18, 1 board | correct |  |
| SC-321 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-321 | 1 | $18 | $18, 1 board | correct |  |
| SC-322 | 0 | $18 | $18, 1 board | correct |  |
| SC-322 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-322 | 1 | $18 | $18, 1 board | correct |  |
| SC-323 | 0 | $8 | $8, 1 board | correct |  |
| SC-323 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-323 | 1 | $12 | $16, 2 boards | incorrect | glue-offcuts |
| SC-324 | 0 | $8 | $8, 1 board | correct |  |
| SC-324 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-324 | 1 | $8 | $8, 1 board | correct |  |
| SC-325 | 0 | $12 | $12, 4 boards | correct |  |
| SC-325 | 0.25 | $12 | $12, 4 boards | correct |  |
| SC-325 | 1 | $0, 60 not made | $0, 0 boards, 60 not made | correct |  |
| SC-326 | 0 | $0 | $0, 1 board · $0, 2 boards | correct |  |
| SC-326 | 0.25 | $0 | $0, 1 board · $0, 2 boards | correct |  |
| SC-326 | 1 | $0 | $0, 1 board | correct |  |
| SC-327 | 0 | $9 | $9, 3 boards | correct |  |
| SC-327 | 0.25 | $9 | $10, 2 boards | incorrect | glue-joint-kerf |
| SC-327 | 1 | $12 | $12, 4 boards | correct |  |
| SC-328 | 0 | $8 | $8, 1 board | correct |  |
| SC-328 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-328 | 1 | $8 | $8, 1 board | correct |  |
| SC-333 | 0 | $8 | $12.5, 2 boards | incorrect | kerf-at-end |
| SC-333 | 0.25 | $9 | $12.5, 2 boards | incorrect | kerf-at-end |
| SC-333 | 1 | $16 | $24, 3 boards | incorrect | glue-offcuts |
| SC-335 | 0 | $15 | $20, 4 boards | incorrect | glue-offcuts |
| SC-335 | 0.25 | $15 | $20, 4 boards | incorrect | glue-offcuts |
| SC-335 | 1 | $20 | $20, 4 boards | correct |  |
| SC-336 | 0 | $15 | $20, 2 boards | incorrect | glue-offcuts |
| SC-336 | 0.25 | $20 | $20, 2 boards | correct |  |
| SC-336 | 1 | $20 | $20, 2 boards | correct |  |
| SC-337 | 0 | $8 | $8, 2 boards | correct |  |
| SC-337 | 0.25 | $8 | $8, 2 boards | correct |  |
| SC-337 | 1 | $12 | $12, 3 boards | correct |  |
| SC-339 | 0 | $18 | $22.5, 5 boards | incorrect | glue-joint-kerf |
| SC-339 | 0.25 | $22.5 | $22.5, 5 boards | correct |  |
| SC-339 | 1 | $22.5 | $22.5, 5 boards | correct |  |
| SC-340 | 0 | $11 | $11, 2 boards | correct |  |
| SC-340 | 0.25 | $11 | $11, 2 boards | correct |  |
| SC-340 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-344 | 0 | $16 | $16, 2 boards | correct |  |
| SC-344 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-344 | 1 | $24 | $24, 3 boards | correct |  |
| SC-346 | 0 | $9 | $9, 1 board | correct |  |
| SC-346 | 0.25 | $9 | $9, 1 board | correct |  |
| SC-346 | 1 | $18 | $18, 2 boards | correct |  |
| SC-347 | 0 | $16 | $61, 3 boards | incorrect | missed-layouts |
| SC-347 | 0.25 | $16 | $61, 3 boards | incorrect | missed-layouts |
| SC-347 | 1 | $16 | $61, 3 boards | incorrect | missed-layouts |
| SC-348 | 0 | $0.3 | $0.3, 3 boards | correct |  |
| SC-348 | 0.25 | $0.3 | $0.3, 3 boards | correct |  |
| SC-348 | 1 | $0.4 | $0.6, 6 boards | incorrect | glue-offcuts |
| SC-349 | 0 | $8 | $8, 1 board | correct |  |
| SC-349 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-349 | 1 | $16 | $16, 2 boards | correct |  |
| SC-350 | 0 | $8 | $8, 1 board | correct |  |
| SC-350 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-350 | 1 | $16 | $16, 2 boards | correct |  |
| SC-351 | 0 | $9 | $9, 3 boards | correct |  |
| SC-351 | 0.25 | $9 | $9, 3 boards | correct |  |
| SC-351 | 1 | $12 | $12, 4 boards | correct |  |
| SC-352 | 0 | $4 | $4, 1 board | correct |  |
| SC-352 | 0.25 | $4 | $4, 1 board | correct |  |
| SC-352 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-353 | 0 | $4 | $4, 1 board | correct |  |
| SC-353 | 0.25 | $4 | $4, 1 board | correct |  |
| SC-353 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-355 | 0 | $9 | $9, 3 boards | correct |  |
| SC-355 | 0.25 | $9 | $12, 4 boards | incorrect | glue-joint-kerf |
| SC-355 | 1 | $12 | $12, 4 boards | correct |  |
| SC-356 | 0 | $10 | $10, 3 boards | correct |  |
| SC-356 | 0.25 | $10 | $10, 3 boards | correct |  |
| SC-356 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-357 | 0 | $6 | $6, 1 board | correct |  |
| SC-357 | 0.25 | $6 | $6, 1 board | correct |  |
| SC-357 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-358 | 0 | $1 | $1, 1 board | correct |  |
| SC-358 | 0.25 | $1 | $1, 1 board | correct |  |
| SC-358 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-359 | 0 | $3 | $3, 2 boards | correct |  |
| SC-359 | 0.25 | $3 | $3, 2 boards | correct |  |
| SC-359 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-360 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-360 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-360 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-361 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-361 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-361 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-362 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-362 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-362 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-363 | 0 | $28 | $0, 0 boards, 5 not made | incorrect | name-mixups |
| SC-363 | 0.25 | $28 | $0, 0 boards, 5 not made | incorrect | name-mixups |
| SC-363 | 1 | $23, 1 not made | $0, 0 boards, 5 not made | incorrect | glue-offcuts |
| SC-364 | 0 | $29 | $0, 0 boards, 4 not made | incorrect | name-mixups |
| SC-364 | 0.25 | $29 | $0, 0 boards, 4 not made | incorrect | name-mixups |
| SC-364 | 1 | $29, 1 not made | $0, 0 boards, 4 not made | incorrect | glue-offcuts |
| SC-365 | 0 | $23 | $0, 0 boards, 3 not made | incorrect | name-mixups |
| SC-365 | 0.25 | $23 | $0, 0 boards, 3 not made | incorrect | name-mixups |
| SC-365 | 1 | $23, 1 not made | $0, 0 boards, 3 not made | incorrect | glue-offcuts |
| SC-366 | 0 | $16 | $16, 2 boards | correct |  |
| SC-366 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-366 | 1 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-367 | 0 | $8 | $8, 1 board | correct |  |
| SC-367 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-367 | 1 | $8 | $16, 2 boards | incorrect | glue-offcuts |
| SC-368 | 0 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-368 | 0.25 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-368 | 1 | $8, 1 not made | $0, 0 boards, 2 not made | incorrect | no-partial-plan |
| SC-369 | 0 | $8 | $0, 0 boards, 2 not made | incorrect | bad-input |
| SC-369 | 0.25 | $8 | $0, 0 boards, 2 not made | incorrect | bad-input |
| SC-369 | 1 | $8 | $0, 0 boards, 2 not made | incorrect | bad-input |
| SC-370 | 0 | $13 | $13, 2 boards | correct |  |
| SC-370 | 0.25 | $13 | $13, 2 boards | correct |  |
| SC-370 | 1 | $21 | $29, 4 boards | incorrect | glue-offcuts |
| SC-371 | 0 | $12 | $12, 3 boards | correct |  |
| SC-371 | 0.25 | $12 | $12, 3 boards | correct |  |
| SC-371 | 1 | $12, 1 not made | $0, 0 boards, 3 not made | incorrect | glue-offcuts |
| SC-372 | 0 | $0 | $0, 0 boards, 3 not made | incorrect | name-mixups |
| SC-372 | 0.25 | $0 | $0, 0 boards, 3 not made | incorrect | name-mixups |
| SC-372 | 1 | $0, 1 not made | $0, 0 boards, 3 not made | incorrect | no-partial-plan, name-mixups |
| SC-373 | 0 | $8 | $8, 1 board | correct |  |
| SC-373 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-373 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-374 | 0 | $13 | $13, 3 boards | correct |  |
| SC-374 | 0.25 | $13 | $13, 3 boards | correct |  |
| SC-374 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-375 | 0 | $8 | $8, 1 board | correct |  |
| SC-375 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-375 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-376 | 0 | $8 | $8, 1 board | correct |  |
| SC-376 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-376 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-377 | 0 | $8 | $0, 0 boards, 2 not made | incorrect | bad-input |
| SC-377 | 0.25 | $8 | $0, 0 boards, 2 not made | incorrect | bad-input |
| SC-377 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-378 | 0 | $8 | $8, 1 board | correct |  |
| SC-378 | 0.25 | $8 | $8, 1 board | correct |  |
| SC-378 | 1 | $0, 3 not made | $0, 0 boards, 3 not made | correct |  |
| SC-379 | 0 | $11 | $11, 2 boards | correct |  |
| SC-379 | 0.25 | $11 | $11, 2 boards | correct |  |
| SC-379 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-415 | 0 | $301.5 | $301.5, 67 boards | correct |  |
| SC-415 | 0.25 | $301.5 | $301.5, 67 boards | correct |  |
| SC-415 | 1 | $603 | $603, 134 boards | correct |  |
| SC-418 | 0 | $450 | $540, 12 boards | incorrect | missed-layouts |
| SC-418 | 0.25 | $450 | $540, 12 boards | incorrect | missed-layouts |
| SC-418 | 1 | $900 | $900, 20 boards | correct |  |
| SC-419 | 0 | $272 | $272, 34 boards | correct |  |
| SC-419 | 0.25 | $272 | $272, 34 boards | correct |  |
| SC-419 | 1 | $288 | $400, 50 boards | incorrect | glue-offcuts |
| SC-420 | 0 | $70 | $70, 14 boards | correct |  |
| SC-420 | 0.25 | $70 | $70, 14 boards | correct |  |
| SC-420 | 1 | $0, 40 not made | $0, 0 boards, 40 not made | correct |  |
| SC-421 | 0 | $306 | $306, 31 boards | correct |  |
| SC-421 | 0.25 | $306 | $306, 31 boards | correct |  |
| SC-421 | 1 | $0, 61 not made | $0, 0 boards, 61 not made | correct |  |
| SC-422 | 0 | $4.8 | $4.8, 1 board | correct |  |
| SC-422 | 0.25 | $7.9 | $7.9, 1 board | correct |  |
| SC-422 | 1 | $8 | $8, 2 boards · $8.5, 1 board | correct |  |
| SC-424 | 0 | $18 | $18, 1 board | correct |  |
| SC-424 | 0.25 | $18 | $18, 1 board | correct |  |
| SC-424 | 1 | $18 | $18, 1 board | correct |  |
| SC-429 | 0 | $500 | $500, 1 board | correct |  |
| SC-429 | 0.25 | $500 | $500, 1 board | correct |  |
| SC-429 | 1 | $500 | $500, 1 board | correct |  |
| SC-431 | 0 | $69 | $69, 3 boards | correct |  |
| SC-431 | 0.25 | $69 | $69, 3 boards | correct |  |
| SC-431 | 1 | $82 | $138, 6 boards | incorrect | glue-offcuts |
| SC-432 | 0 | $16 | $16, 4 boards | correct |  |
| SC-432 | 0.25 | $16 | $16, 4 boards | correct |  |
| SC-432 | 1 | $48 | $48, 12 boards | correct |  |
| SC-433 | 0 | $46 | $46, 5 boards | correct |  |
| SC-433 | 0.25 | $46 | $46, 5 boards · $46, 5 boards | correct |  |
| SC-433 | 1 | $46 | $48, 4 boards | incorrect | glue-joint-kerf |
| SC-434 | 0 | $45 | $45, 1 board | correct |  |
| SC-434 | 0.25 | $45 | $45, 1 board | correct |  |
| SC-434 | 1 | $45 | $90, 2 boards | incorrect | missed-layouts |
| SC-435 | 0 | $28 | $28, 4 boards | correct |  |
| SC-435 | 0.25 | $28 | $28, 4 boards | correct |  |
| SC-435 | 1 | $32 | $40, 6 boards | incorrect | glue-joint-kerf |
| SC-436 | 0 | $6 | $6, 2 boards | correct |  |
| SC-436 | 0.25 | $6 | $8, 1 board | incorrect | board-size |
| SC-436 | 1 | $6 | $8, 1 board | incorrect | board-size |
| SC-437 | 0 | $26.67 | $26.67, 2 boards | correct |  |
| SC-437 | 0.25 | $26.67 | $26.67, 2 boards | correct |  |
| SC-437 | 1 | $26.67 | $26.67, 2 boards | correct |  |
| SC-438 | 0 | $58 | $58, 3 boards | correct |  |
| SC-438 | 0.25 | $58 | $58, 3 boards | correct |  |
| SC-438 | 1 | $22, 5 not made | $0, 0 boards, 6 not made | incorrect | no-partial-plan |
| SC-439 | 0 | $42 | $42, 4 boards | correct |  |
| SC-439 | 0.25 | $42 | $42, 4 boards | correct |  |
| SC-439 | 1 | $0, 8 not made | $0, 0 boards, 8 not made | correct |  |
| SC-440 | 0 | $20 | $20, 4 boards | correct |  |
| SC-440 | 0.25 | $20 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-440 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-441 | 0 | $55 | $55, 5 boards | correct |  |
| SC-441 | 0.25 | $55 | $55, 5 boards | correct |  |
| SC-441 | 1 | $59 | $59, 5 boards | correct |  |
| SC-442 | 0 | $55 | $59, 5 boards | incorrect | glue-joint-kerf |
| SC-442 | 0.25 | $55 | $59, 5 boards | incorrect | glue-joint-kerf |
| SC-442 | 1 | $59 | $59, 5 boards | correct |  |
| SC-443 | 0 | $4 | $4, 1 board | correct |  |
| SC-443 | 0.25 | $4 | $4, 1 board | correct |  |
| SC-443 | 1 | $0, 4 not made | $0, 0 boards, 4 not made | correct |  |
| SC-444 | 0 | $98.67 | $98.67, 2 boards · $111, 1 board | correct |  |
| SC-444 | 0.25 | $98.67 | $98.67, 2 boards · $111, 1 board | correct |  |
| SC-444 | 1 | $148 | $148, 3 boards | correct |  |
| SC-445 | 0 | $24 | $24, 3 boards | correct |  |
| SC-445 | 0.25 | $24 | $24, 3 boards | correct |  |
| SC-445 | 1 | $24 | $24, 3 boards | correct |  |
| SC-446 | 0 | $28 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-446 | 0.25 | $28 | $0, 0 boards, 1 not made | incorrect | glue-joint-kerf |
| SC-446 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-447 | 0 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-447 | 0.25 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-447 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-451 | 0 | $67 | $67, 5 boards | correct |  |
| SC-451 | 0.25 | $77 | $77, 7 boards | correct |  |
| SC-451 | 1 | $98 | $98, 7 boards | correct |  |
| SC-452 | 0 | $70 | $70, 6 boards | correct |  |
| SC-452 | 0.25 | $70 | $70, 6 boards | correct |  |
| SC-452 | 1 | $25, 20 not made | $0, 0 boards, 25 not made | incorrect | no-partial-plan |
| SC-453 | 0 | $16 | $25, 2 boards | incorrect | glue-joint-kerf |
| SC-453 | 0.25 | $25 | $25, 2 boards | correct |  |
| SC-453 | 1 | $25 | $25, 2 boards · $25, 2 boards | correct |  |
| SC-454 | 0 | $3 | $3, 1 board | correct |  |
| SC-454 | 0.25 | $3 | $5.5, 1 board | incorrect | board-size |
| SC-454 | 1 | $3 | $5.5, 1 board | incorrect | board-size |
| SC-456 | 0 | $4 | $4, 1 board · $4, 2 boards | correct |  |
| SC-456 | 0.25 | $4 | $4, 1 board · $4, 2 boards | correct |  |
| SC-456 | 1 | $4 | $4, 1 board · $4, 2 boards | correct |  |
| SC-457 | 0 | $344 | $0, 0 boards, 46 not made | incorrect | kerf-at-end |
| SC-457 | 0.25 | $344 | $0, 0 boards, 46 not made | incorrect | kerf-at-end, board-size |
| SC-457 | 1 | $344 | $0, 0 boards, 46 not made | incorrect | kerf-at-end, board-size |
| SC-459 | 0 | $177 | $177, 17 boards | correct |  |
| SC-459 | 0.25 | $177 | $0, 0 boards, 17 not made | incorrect | board-size |
| SC-459 | 1 | $132, 5 not made | $0, 0 boards, 17 not made | incorrect | board-size, no-partial-plan |
| SC-460 | 0 | $19.5 | $19.5, 2 boards | correct |  |
| SC-460 | 0.25 | $19.5 | $19.5, 2 boards | correct |  |
| SC-460 | 1 | $22 | $22, 4 boards | correct |  |
| SC-463 | 0 | $50 | $50, 15 boards | correct |  |
| SC-463 | 0.25 | $50 | $50, 15 boards | correct |  |
| SC-463 | 1 | $71.5, 4 not made | $0, 0 boards, 21 not made | incorrect | no-partial-plan |
| SC-464 | 0 | $21 | $21, 6 boards | correct |  |
| SC-464 | 0.25 | $21 | $21, 6 boards | correct |  |
| SC-464 | 1 | $0, 24 not made | $0, 0 boards, 24 not made | correct |  |
| SC-466 | 0 | $16 | $16, 2 boards | correct |  |
| SC-466 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-466 | 1 | $22 | $38, 4 boards | incorrect | glue-offcuts |
| SC-467 | 0 | $16 | $500, 1 board · $500, 1 board | incorrect | missed-layouts |
| SC-467 | 0.25 | $16 | $500, 1 board · $500, 1 board | incorrect | missed-layouts |
| SC-467 | 1 | $16 | $500, 1 board · $500, 1 board | incorrect | missed-layouts |
| SC-468 | 0 | $0 | $0, 2 boards · $0, 1 board | correct |  |
| SC-468 | 0.25 | $0 | $0, 1 board | correct |  |
| SC-468 | 1 | $0 | $0, 2 boards | correct |  |
| SC-469 | 0 | $3 | $3, 1 board | correct |  |
| SC-469 | 0.25 | $3 | $3, 1 board | correct |  |
| SC-469 | 1 | $3 | $3, 1 board | correct |  |
| SC-470 | 0 | $16 | $16, 2 boards | correct |  |
| SC-470 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-470 | 1 | $24 | $24, 3 boards | correct |  |
| SC-471 | 0 | $6 | $6, 1 board | correct |  |
| SC-471 | 0.25 | $6 | $6, 1 board | correct |  |
| SC-471 | 1 | $0, 1 not made | $0, 0 boards, 1 not made | correct |  |
| SC-472 | 0 | $0.5 | $0.5, 2 boards | correct |  |
| SC-472 | 0.25 | $0.5 | $0.5, 2 boards | correct |  |
| SC-472 | 1 | $0, 2 not made | $0, 0 boards, 2 not made | correct |  |
| SC-473 | 0 | $39 | $39, 4 boards | correct |  |
| SC-473 | 0.25 | $39 | $39, 4 boards | correct |  |
| SC-473 | 1 | $43 | $43, 5 boards | correct |  |
| SC-474 | 0 | $32 | $32, 4 boards | correct |  |
| SC-474 | 0.25 | $32 | $32, 4 boards | correct |  |
| SC-474 | 1 | $8, 6 not made | $0, 0 boards, 16 not made | incorrect | no-partial-plan |
| SC-475 | 0 | $16 | $16, 2 boards | correct |  |
| SC-475 | 0.25 | $16 | $16, 2 boards | correct |  |
| SC-475 | 1 | $16 | $16, 2 boards | correct |  |
| SC-476 | 0 | $11 | $11, 1 board | correct |  |
| SC-476 | 0.25 | $22 | $22, 2 boards | correct |  |
| SC-476 | 1 | $22 | $22, 2 boards | correct |  |
| SC-477 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-477 | 0.25 | $5.5 | $0, 0 boards, 2 not made | incorrect | board-size |
| SC-477 | 1 | $11 | $0, 0 boards, 2 not made | incorrect | board-size |
| SC-478 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-478 | 0.25 | $5.5 | $5.5, 1 board | correct |  |
| SC-478 | 1 | $8 | $8, 1 board | correct |  |
| SC-479 | 0 | $8 | $12, 3 boards | incorrect | glue-joint-kerf |
| SC-479 | 0.25 | $12 | $12, 3 boards | correct |  |
| SC-479 | 1 | $12 | $12, 3 boards | correct |  |
| SC-480 | 0 | $5.5 | $5.5, 1 board | correct |  |
| SC-480 | 0.25 | $5.5 | $0, 0 boards, 1 not made | incorrect | board-size |
| SC-480 | 1 | $5.5 | $0, 0 boards, 1 not made | incorrect | board-size |
