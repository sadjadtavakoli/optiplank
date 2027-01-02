# OptiPlank test scenarios

512 unique scenarios, waiting for review. **None has been run against OptiPlank yet.**

Four models (Fable, Opus, Sonnet and Haiku) wrote 875 scenarios separately. 400 tested the same thing as another one and were merged into it. Five more (R-001 to R-005) were added for the board-size rule, and 32 more (M-001 onward) to test different cut margins. Each scenario lists the originals merged into it.

The same list for the test runner is in `scenarios.jsonl`.

## How far to trust the expected results

- **429 have a confirmed cost.** A separate search program, sharing no code with OptiPlank, reached the same lowest cost and found nothing cheaper. This is strong evidence, not proof.
- **38 have no stated cost.** The same program agreed on what can and cannot be made. The listed checks decide the result.
- **45 were not searched.** Most are invalid input; the rest are very large or odd jobs, whose costs were checked by hand.
- 4 kept scenarios had a wrong expected result or input and were corrected. They are marked.
- **At other cut margins:** 404 scenarios also list the result at margins 0, 0.25 and 1 where it could be settled. Those results come from the separate search alone: two runs agreed, and a smaller margin never cost more. Treat a mismatch there as something to look into, not as a proven bug.

## Decided

- **A part that matches the board needs no cut margin (1 January 2027).** A 3.5 wide part can be cut from a 1x4. Each dimension is judged separately: a part as wide as the board still needs the margin in length. This also covers full lengths and full sheets. Glued panels always need the margin.

## Decisions for you

The rules do not settle these. Each has an assumed answer, used in the expected results below. Changing an answer changes the scenarios listed with it.

| # | Question | Assumed answer | Scenarios |
|---|---|---|---|
| 1 | Does a glue joint use up wood? | No. Two 5.5 strips make 11.0. Today's code subtracts one kerf per joint. | SC-071, SC-075, SC-076, SC-108, SC-109, SC-112, SC-113, SC-116, SC-133, SC-134, SC-135, SC-136, SC-141, SC-142, SC-154, SC-163, SC-184, SC-188, SC-191, SC-193, SC-206, SC-210, SC-270, SC-290, SC-317, SC-319, SC-327, SC-337, SC-338, SC-351, SC-359, SC-419, SC-426, SC-440, SC-441, SC-444, SC-446, SC-448, SC-473, SC-488, SC-508 |
| 2 | May a part slightly narrower or shorter than the board use it too (3.25 wide from a 1x4)? | No. Only an exact match skips the cut margin; anything smaller needs the full 0.5. | SC-459, SC-478 |
| 3 | When not everything can be made, what matters most: number of pieces, area, or your listed order? | Most pieces first, then lowest cost. | SC-263, SC-271, SC-278, SC-306 |
| 4 | On equal cost, which plan comes first? | Fewer boards, then no glue. Nothing assumed about which owned board or offcut to keep. | SC-006, SC-167, SC-215, SC-242, SC-287, SC-299, SC-322, SC-323, SC-326, SC-328 |
| 5 | May sheet goods be edge-glued, alone or to solid lumber? | Yes, nothing forbids it. | SC-124, SC-134, SC-229, SC-240 |
| 6 | May one job or panel mix species or materials (pine with walnut, MDF for plywood, a plywood rail)? | Yes, the app has no material field. | SC-135, SC-232, SC-241 |
| 7 | May a panel without grain be glued with strips running across its stated length? | No, strips run along the length. | SC-091 |
| 8 | May strips be wider than needed and trimmed after gluing? | Yes. | SC-186 |
| 9 | Is a very small saving worth a glue-up, and is 4 joints the right default? | Cheapest wins, and the default stays 4. | SC-013, SC-166, SC-447 |
| 10 | Should an option that spends money to use fewer owned boards be shown? | Undecided. The check only covers the cheapest plan. | SC-317 |
| 11 | How close must sizes be to count as equal (18 mm versus 3/4, 0.3333 versus 0.33333, nominal 1 inch versus 0.75)? | Only rounding noise, about 0.001. Real differences do not match. | SC-253, SC-258, SC-259, SC-260, SC-351, SC-355 |
| 12 | How are hardwood prices rounded and billed? | Exact board-feet at actual thickness, rounded only on the total. | SC-198, SC-203, SC-356 |
| 13 | Must every layout be cuttable with straight edge-to-edge cuts? | Yes. | SC-028, SC-430 |
| 14 | If a sheet is entered width first, should the app fix the grain direction? | No, grain follows the length field. | SC-221 |
| 15 | Bad or unclear input: refuse it, or repair it ("3 1/2", "12,5", a blank price, quantity 0, negative settings)? | Refuse with a message. Never drop a row silently. | SC-342, SC-345, SC-391, SC-397, SC-399, SC-400, SC-401, SC-402, SC-404, SC-406, SC-407, SC-412, SC-510, SC-511 |
| 16 | Empty jobs and missing names? | An empty job gives an empty result; missing names are allowed. | SC-330, SC-377, SC-413, SC-414 |
| 17 | What is the largest job the app must handle? | No limit set. It must not freeze without a message. | SC-396 |

## Rules used

- Sizes are in inches, as length × width × thickness.
- Defaults unless a scenario says otherwise: kerf 0.125, cut margin 0.5, minimum glue strip 2, at most 4 joints.
- Cut margin is added once to a piece's length and once to its width, except in a dimension that equals the board's own. Kerf is lost only between cuts, not after the last one.
- Hardwood is priced per board-foot for the whole board. Other stock is priced per board or sheet.
- Owned boards are free and count inside the available quantity.

## Contents

| Group | Scenarios |
|---|---|
| Direct cuts | 17 |
| Packing pieces onto boards | 39 |
| Kerf and cut margin | 30 |
| Different cut margins | 32 |
| Rotation and grain | 18 |
| Glue-ups from one board size | 21 |
| Glue-ups from mixed widths | 26 |
| Gluing versus one wide board | 26 |
| Glue limits | 23 |
| Hardwood pricing | 22 |
| Sheet goods | 32 |
| Thickness | 12 |
| Limited stock | 17 |
| Boards already owned | 21 |
| Jobs that cannot be made | 8 |
| The one to three options | 14 |
| Ties | 8 |
| Settings | 16 |
| Fractions and rounding | 17 |
| Names and duplicates | 17 |
| Invalid input | 35 |
| Large jobs | 16 |
| Real projects | 35 |
| Other | 10 |

## Direct cuts

### SC-001: One shelf from one board, width exactly used

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: 1 Shelf assigned, no glue-up; the board is listed once.
- **Catches:** Basic sanity: an oversized width equal to the board width must count as fitting
- **Why:** 5+0.5=5.5 equals the board width; 36.5 is under 96. One board is the minimum.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-001, O-001, S-003.

### SC-002: Short board is cheaper than long board

- **Pieces:** 1 × Shelf 40 × 4 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x6 4ft (dimensional) 48 × 5.5 × 0.75, $5
- **Expected:** everything is made, $5, 1 board. Checks: the 4ft board is bought, not the 8ft.
- **Catches:** Always picking the longest stock
- **Why:** 40.5 fits in 48. One board is needed and $5 is the lowest price.
- **At other cut margins:** 0 → $5; 0.25 → $5; 1 → $5.
- **Status:** cost confirmed. Source: F-002, S-011.

### SC-003: Mix of long and short boards beats either alone

- **Pieces:** 5 × Shelf 23 × 4 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x6 4ft (dimensional) 48 × 5.5 × 0.75, $5
- **Expected:** everything is made, $13, 2 boards. Checks: buys one 8ft and one 4ft; 5 Shelf assigned.
- **Catches:** Solving with one stock type at a time
- **Why:** 8ft holds 4 (4*23.5+3*0.125=94.375), 4ft holds 2 (47.125). Five pieces: 8+5=13; two 8ft=16; three 4ft=15.
- **At other cut margins:** 0 → $13; 0.25 → $13; 1 → $16.
- **Status:** cost confirmed. Source: F-003, O-010, O-017, O-256.

### SC-004: Same board from two sellers at different prices

- **Pieces:** 1 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 Seller A (dimensional) 96 × 5.5 × 0.75, $8; 1x6 Seller B (dimensional) 96 × 5.5 × 0.75, $6.5
- **Expected:** everything is made, $6.5, 1 board. Checks: only Seller B is bought.
- **Catches:** Merging stock of equal size and losing the cheaper price
- **Why:** Identical boards, one needed, lower price is 6.50.
- **At other cut margins:** 0 → $6.5; 0.25 → $6.5; 1 → $13.
- **Status:** cost confirmed. Source: F-004, H-089.

### SC-005: Narrow direct piece is not limited by the glue strip minimum

- **Pieces:** 1 × Edging 90 × 1 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3
- **Expected:** everything is made, $3, 1 board. Checks: Edging made from one solid 1x2; no glue-up.
- **Catches:** Applying minGlueStripWidth to pieces that are not glued
- **Why:** 1+0.5=1.5 equals the 1x2 width. The 2 inch minimum only concerns glue strips.
- **At other cut margins:** 0 → $3; 0.25 → $3; 1 → nothing can be made.
- **Status:** cost confirmed. Source: F-006, S-274, O-090.

### SC-006: Fifteen edging strips: narrow boards tie with a sheet

- **Pieces:** 15 × Edging 90 × 1 × 0.75, no glue
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45. Checks: cost 45 either way; 15 strips made.
- **Catches:** Ripping a sheet only when it is strictly needed; the tie point
- **Why:** 15 1x2 at 3 = 45. One sheet gives 29 strips (29*1.5+28*0.125=47) for 45.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Question:** Tie: one sheet with 15 rips or 15 ready boards, which should come first?
- **Status:** cost confirmed. Source: F-182.

### SC-007: Piece 0.01 too wide for the board, gluing allowed

- **Pieces:** 1 × Shelf 24 × 5.01 × 0.75
- **Stock:** 1x6x4 (dimensional) 48 × 5.5 × 0.75, $6
- **Expected:** everything is made, $12, 2 boards. Checks: Shelf is glued from strips that add up to at least 5.51; every strip is at least 2 wide.
- **Catches:** Accepting a near miss, or failing instead of gluing
- **Why:** Cut width 5.51 > 5.5. Two strips on one board need either 49.125 of length (have 48) or 5.51+0.125 of width (have 5.5), so 2 boards.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → $12.
- **Status:** cost confirmed. Source: O-002.

### SC-008: Piece 0.01 too wide, gluing off

- **Pieces:** 1 × Shelf 24 × 5.01 × 0.75, no glue
- **Stock:** 1x6x4 (dimensional) 48 × 5.5 × 0.75, $6
- **Expected:** nothing can be made, $0, 0 boards. Checks: Shelf is reported unassigned.
- **Catches:** Rounding a near miss to a fit
- **Why:** 5.51 > 5.5 and rotation needs 24.5 of width.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-003, S-004, F-136, S-210, H-083.

### SC-009: Piece slightly too long is never made by joining ends

- **Pieces:** 1 × Rail 47.51 × 3 × 0.75
- **Stock:** 1x4x4 (dimensional) 48 × 3.5 × 0.75, $4
- **Expected:** nothing can be made, $0, 0 boards. Checks: Rail unassigned; no plan joins boards in length.
- **Catches:** End to end joining, or rounding length
- **Why:** 48.01 > 48; gluing only adds width.
- **At other cut margins:** 0 → $4; 0.25 → $4; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-005, S-009, F-021, H-073.

### SC-010: Long board costs less than the short one

- **Pieces:** 1 × Rail 24 × 3 × 0.75, no glue
- **Stock:** 1x4x4 (dimensional) 48 × 3.5 × 0.75, $6; 1x4x8 sale (dimensional) 96 × 3.5 × 0.75, $5
- **Expected:** everything is made, $5, 1 board. Checks: the 96 in sale board is used.
- **Catches:** Assuming the smallest board that fits is cheapest
- **Why:** Either board makes the piece; 5 &lt; 6.
- **At other cut margins:** 0 → $5; 0.25 → $5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-006, S-012.

### SC-011: One long board beats two short ones

- **Pieces:** 2 × Rail 40 × 3 × 0.75, no glue
- **Stock:** 1x4x4 (dimensional) 48 × 3.5 × 0.75, $6; 1x4x8 (dimensional) 96 × 3.5 × 0.75, $10
- **Expected:** everything is made, $10, 1 board. Checks: both rails come from one 96 in board.
- **Catches:** Pricing each piece separately
- **Why:** 40.5+0.125+40.5=81.125 fits 96. Two short boards are 12; one short holds only one.
- **At other cut margins:** 0 → $10; 0.25 → $10; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-008.

### SC-012: Two short boards just beat one long board

- **Pieces:** 2 × Rail 40 × 3 × 0.75, no glue
- **Stock:** 1x4x4 (dimensional) 48 × 3.5 × 0.75, $4.99; 1x4x8 (dimensional) 96 × 3.5 × 0.75, $10
- **Expected:** everything is made, $9.98, 2 boards. Checks: cheapest option uses two 48 in boards; a fewer-boards option with 1 board at 10 is offered.
- **Catches:** Always preferring fewer boards as cheapest
- **Why:** 2x4.99=9.98 &lt; 10; one short holds only one rail.
- **At other cut margins:** 0 → $9.98; 0.25 → $9.98; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-009.

### SC-013: Short shelf: two strips from one 1x4 beat a 1x8

- **Pieces:** 1 × shelf 36 × 6 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $5.5, 1 board. Checks: cheapest option uses one 1x4 with two 36.5 strips glued; no-glue option uses one 1x8 at $11.
- **Catches:** Basic single piece; cut margin must not force a wider board
- **Why:** Needs 36.5x6.5. 1x8 7.25 $11 is the cheapest single board wide enough (1x6 is 5.5). Glue of 2 strips needs 6.5 total: 1x4+1x4 strips can come from ONE 1x4 board? 36.5+0.125+36.5=73.125&lt;=96, two 3.5 strips = 7.0 >= 6.5, cost $5.50, which is cheaper.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → $5.5.
- **Question:** Rule-cheapest is a glue-up from one 1x4 at $5.50; no-glue option should be $11.
- **Status:** cost confirmed. Source: S-001.

### SC-014: A 3.5 wide part comes from a 1x4 as it is

- **Pieces:** 1 × slat 30 × 3.5 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $5.5, 1 board. Checks: the 1x4 is used, not the 1x6; the part keeps the full 3.5 width with no rip cut.
- **Catches:** Adding cut margin to a part that already has the board width, and so buying a wider board
- **Why:** The part width equals the 1x4 width, so no width cut margin is needed. 30.5 is under 96.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → $5.5.
- **Status:** cost confirmed, updated for the board-size rule. Source: S-005, H-099, S-284.

### SC-015: A full-length 8 ft part uses the board as it is

- **Pieces:** 1 × trim 96 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: one 1x4, not crosscut.
- **Catches:** Adding length cut margin to a part that already has the board length
- **Why:** The part length equals the board length, so no length cut margin is needed. Width 3 + 0.5 = 3.5 fits.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed, updated for the board-size rule. Source: S-007.

### SC-016: 2x4 stud lengths

- **Pieces:** 8 × stud 92.625 × 3 × 1.5, no glue
- **Stock:** 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4
- **Expected:** everything is made, $32, 8 boards. Checks: 8 boards, one stud each.
- **Catches:** Thickness 1.5 handled
- **Why:** 93.125 each; only one per 96. 8x$4=32. Width 3.5 fits 3+0.5.
- **At other cut margins:** 0 → $32; 0.25 → $32; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-015.

### SC-017: Box of six different tiny parts from one scrap

- **Pieces:** 1 × a 8 × 2 × 0.75; 1 × b 6 × 2 × 0.75; 1 × c 4 × 2 × 0.75; 1 × d 10 × 2 × 0.75; 1 × e 3 × 2 × 0.75; 1 × f 5 × 2 × 0.75
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: all six on one board.
- **Catches:** Small parts assumed to need own boards
- **Why:** Cut lengths 8.5+6.5+4.5+10.5+3.5+5.5=39 + 5 kerfs &lt;96; width 2.5&lt;=3.5.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → $5.5.
- **Status:** cost confirmed. Source: S-016.

## Packing pieces onto boards

### SC-018: Two boards each cut 40+28+28

- **Pieces:** 2 × Rail 39.5 × 5 × 0.75; 4 × Stile 27.25 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: each board holds 1 Rail and 2 Stile.
- **Catches:** Greedy longest-first patterns put both long rails on one board and waste the rest
- **Why:** 40+27.75+27.75+2*0.125=95.75 fits. Total length 191 exceeds 96 so 2 boards is the minimum.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $24.
- **Status:** cost confirmed. Source: F-007.

### SC-019: The same 40+28+28 mix inside one ripped wide board

- **Pieces:** 2 × Rail 39.5 × 5 × 0.75; 4 × Stile 27.25 × 5 × 0.75
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: one board holds all 6 pieces; two 5.5 columns, 95.75 used in each.
- **Catches:** Columns filled one after another with the longest pieces leave one piece out
- **Why:** Two columns of 5.5 use 11.125 of 11.25. Each column holds 40+27.75+27.75+0.25=95.75.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $36.
- **Status:** cost confirmed. Source: F-008.

### SC-020: Six different lengths that longest-first cannot pack in two boards

- **Pieces:** 1 × A 43.5 × 5 × 0.75; 1 × B 39.5 × 5 × 0.75; 1 × C 31.5 × 5 × 0.75; 1 × D 27.5 × 5 × 0.75; 2 × E 22.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: one board holds A, D, E; the other B, C, E.
- **Catches:** First-fit-decreasing instead of an optimal mix
- **Why:** 44+28+23+0.25=95.25 and 40+32+23+0.25=95.25. Total 190 is more than one board.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $24.
- **Status:** cost confirmed. Source: F-009.

### SC-021: Three different full-length widths side by side on one sheet

- **Pieces:** 1 × Wide side 90 × 20 × 0.75, no glue, grain locked; 1 × Mid side 90 × 15 × 0.75, no glue, grain locked; 1 × Narrow side 90 × 11 × 0.75, no glue, grain locked
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: all three are on one sheet.
- **Catches:** Column layouts limited to two distinct widths
- **Why:** 20.5+15.5+11.5+2*0.125=47.75, under 48. 90.5 under 96.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $90.
- **Status:** cost confirmed. Source: F-010.

### SC-022: Two columns of one width plus two of another

- **Pieces:** 2 × Deep 90 × 14 × 0.75, no glue, grain locked; 2 × Shallow 90 × 8 × 0.75, no glue, grain locked
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: all four are on one sheet.
- **Catches:** Mixed columns limited to a single column of the first width
- **Why:** 14.5*2+8.5*2+3*0.125=46.375, under 48.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $90.
- **Status:** cost confirmed. Source: F-011.

### SC-023: Two rows ripped differently

- **Pieces:** 2 × Tall door 60 × 23 × 0.75, no glue, grain locked; 3 × Small door 34 × 15 × 0.75, no glue, grain locked
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: row 1: two Tall door; row 2: three Small door; one sheet.
- **Catches:** Forcing the same rip lines along the whole sheet length
- **Why:** Row 1 width 23.5*2+0.125=47.125; row 2 width 15.5*3+0.25=46.75. Length 60.5+0.125+34.5=95.125. A crosscut separates the rows.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $90.
- **Status:** cost confirmed. Source: F-012.

### SC-024: Wide piece first, then the rest ripped in two

- **Pieces:** 1 × Seat 60 × 10.5 × 0.75; 2 × Leg 30 × 5 × 0.75
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: one board; Seat and the two Legs do not overlap in the drawn layout; nothing is drawn beyond 11.25 wide or 96 long.
- **Catches:** Losing the crosscut-then-rip layout, or drawing its parts as side-by-side columns
- **Why:** Seat 60.5x11, then 30.5 long rest ripped 5.5+0.125+5.5=11.125. Length 91.125.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $36.
- **Status:** cost confirmed. Source: F-013, S-031, S-328.

### SC-025: Two different wide pieces plus two narrow ones on one board

- **Pieces:** 1 × Top 30 × 10 × 0.75, no glue; 1 × Base 30 × 9 × 0.75, no glue; 2 × Rib 30 × 5 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: all 4 pieces on one board.
- **Catches:** Crosscut layouts that allow only one kind of wide piece
- **Why:** Three rows of 30.5 with 2 kerfs=91.75. Last row ripped 5.5+0.125+5.5=11.125.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $36.
- **Status:** cost confirmed. Source: F-014.

### SC-026: Long board replaces two standard boards

- **Pieces:** 1 × Long 70 × 5 × 0.75; 1 × Short 45 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x6 10ft (dimensional) 120 × 5.5 × 0.75, $11
- **Expected:** everything is made, $11, 1 board. Checks: the 10ft board is bought.
- **Catches:** Not combining two different pieces on a longer stock
- **Why:** 70.5+0.125+45.5=116.125 fits in 120, not in 96. 11 beats 8+8=16.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → $16.
- **Status:** cost confirmed. Source: F-015.

### SC-027: Trim cut from the side offcut of a wide board

- **Pieces:** 1 × Shelf 90 × 8 × 0.75; 1 × Trim 90 × 2 × 0.75
- **Stock:** 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: one 1x12 makes both.
- **Catches:** Buying a separate strip although the offcut is big enough
- **Why:** 8.5+0.125+2.5=11.125 fits in 11.25: $18. 1x10+1x3=18.50. The shelf from four 1x3 alone is already 18, plus trim.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $22.5.
- **Status:** cost confirmed. Source: F-016, S-030.

### SC-028: Four panels that fit only as a pinwheel

- **Pieces:** 4 × Panel 29.25 × 17.25 × 0.75, no glue
- **Stock:** Half sheet 48x48 (sheet) 48 × 48 × 0.75, $30
- **Expected:** everything is made, $60, 2 boards. Checks: no sheet holds 4 panels; every sheet can be separated with edge-to-edge cuts.
- **Catches:** Accepting a layout that no straight edge-to-edge saw cut can separate
- **Why:** 29.75+0.125+17.75=47.625, so a pinwheel of 4 fits geometrically. With through cuts at most 3 fit: a first cut leaves sides of at most 30.125 and 17.75, holding 2 and 1.
- **At other cut margins:** 0 → $60; 0.25 → $60; 1 → $60.
- **Question:** Are only edge-to-edge (guillotine) cuts allowed? README says guillotine. If not, the answer is 1 sheet, $30.
- **Status:** cost confirmed. Source: F-017, O-115, S-033.

### SC-029: Small piece fits in the end offcut of another

- **Pieces:** 1 × Long shelf 60 × 6 × 0.75; 1 × Short shelf 30 × 6 × 0.75
- **Stock:** 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11
- **Expected:** everything is made, $11, 1 board. Checks: both pieces on one board.
- **Catches:** Counting one board per piece
- **Why:** 60.5+0.125+30.5=91.125 under 96; width 6.5 under 7.25.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → $11.
- **Status:** cost confirmed. Source: F-018, H-057.

### SC-030: Narrow rip inside the offcut beside a shorter wide piece

- **Pieces:** 1 × Full 60 × 10.5 × 0.75, no glue; 1 × Part 30 × 6 × 0.75, no glue; 1 × Strip 30 × 4 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: all 3 on one board; Part and Strip sit side by side in the end section.
- **Catches:** Treating a column as full width once a wide piece is placed, wasting the strip beside a narrower one
- **Why:** End section 30.5 long holds 6.5+0.125+4.5=11.125. Length 60.5+0.125+30.5=91.125.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → 1 of 3 not made, $18.
- **Status:** cost confirmed. Source: F-019, O-243.

### SC-031: Largest-first packing wastes a board

- **Pieces:** 2 × Long 39.375 × 5 × 0.75, no glue; 2 × Mid 31.375 × 5 × 0.75, no glue; 2 × Short 23.375 × 5 × 0.75, no glue
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: each board holds one Long, one Mid and one Short.
- **Catches:** First-fit-decreasing heuristics presented as optimal
- **Why:** 39.875+31.875+23.875+0.25=95.875 fits. Largest-first puts both Longs together and ends with 3 boards. Total length 191.25 needs 2 boards.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-013, S-026.

### SC-032: Narrow pieces nest side by side and end to end

- **Pieces:** 8 × Slat 23 × 1.5 × 0.75, no glue
- **Stock:** 1x6x4 (dimensional) 48 × 4.25 × 0.75, $5
- **Expected:** everything is made, $10, 2 boards. Checks: each board holds 4 slats in a 2 by 2 layout.
- **Catches:** Packing along length only
- **Why:** Cut 23.5 x 2. Length: 47.125 fits 2. Width: 2+0.125+2=4.125 fits 2; 3 need 6.25. 4 per board, 8 slats, 2 boards. Turned slats need 23.5 of width.
- **At other cut margins:** 0 → $10; 0.25 → $10; 1 → $40.
- **Status:** cost confirmed. Source: O-014.

### SC-033: Short pieces beside a long one

- **Pieces:** 1 × Long 90 × 2.5 × 0.75, no glue; 3 × Short 29 × 2 × 0.75, no glue
- **Stock:** 1x6x8 (dimensional) 96 × 5.75 × 0.75, $9
- **Expected:** everything is made, $9, 1 board. Checks: the three Shorts sit in the strip beside the Long.
- **Catches:** Giving each crosscut section only one width of piece
- **Why:** Long 90.5x3; beside it 5.75-3-0.125=2.625 >= 2.5. Shorts 3x29.5+0.25=88.75 &lt;= 96.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $18.
- **Status:** cost confirmed. Source: O-015, S-327.

### SC-034: Same job, strip beside the long piece just too narrow

- **Pieces:** 1 × Long 90 × 2.5 × 0.75, no glue; 3 × Short 29 × 2 × 0.75, no glue
- **Stock:** 1x6x8 (dimensional) 96 × 5.6 × 0.75, $9
- **Expected:** everything is made, $18, 2 boards. Checks: no Short sits beside the Long.
- **Catches:** Ignoring kerf between ripped pieces
- **Why:** 5.6-3-0.125=2.475 &lt; 2.5. Beyond Long there is 96-90.5-0.125=5.375, too short. So a second board.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $18.
- **Status:** cost confirmed. Source: O-016.

### SC-035: Middle length has the best price per inch but wastes a third

- **Pieces:** 4 × Rail 29.5 × 3 × 0.75, no glue
- **Stock:** 5ft (dimensional) 60.125 × 3.5 × 0.75, $6.5; 7ft (dimensional) 84 × 3.5 × 0.75, $7; 10ft (dimensional) 121 × 3.5 × 0.75, $12.5
- **Expected:** everything is made, $12.5, 1 board. Checks: the single 121 in board is used.
- **Catches:** Greedy choice by lowest price per inch
- **Why:** Cut 30. 60.125 holds exactly 2, 84 holds 2, 121 holds 4 (120.375). Price per inch is lowest on the 84 (0.083). Options for 4 rails: 12.5; 2x6.5=13; 2x7=14; mixed 13.5.
- **At other cut margins:** 0 → $12.5; 0.25 → $12.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-018.

### SC-036: Full-width end piece must be crosscut before ripping

- **Pieces:** 1 × Big 60 × 7.5 × 0.75, no glue; 1 × Side 58 × 2.5 × 0.75, no glue; 1 × End 34 × 11 × 0.75, no glue
- **Stock:** 1x12x8 (dimensional) 96 × 11.5 × 0.75, $20
- **Expected:** everything is made, $20, 1 board. Checks: End is cut across the full width; Side sits beside Big.
- **Catches:** Ripping the whole board first and losing the full-width section
- **Why:** End is 34.5x11.5, leaving 61.375 of length. Big 60.5x8 and Side 58.5x3 together need 11.125 of width. All fit one board.
- **At other cut margins:** 0 → $20; 0.25 → $20; 1 → 1 of 3 not made, $40.
- **Status:** cost confirmed. Source: O-019, S-032.

### SC-037: Perfect pairs on the small board beat bigger boards

- **Pieces:** 2 × a 29.5 × 5 × 0.75, no glue; 2 × b 35.625 × 5 × 0.75, no glue
- **Stock:** Short (dimensional) 66.25 × 5.5 × 0.75, $7; Long (dimensional) 101 × 5.5 × 0.75, $11
- **Expected:** everything is made, $14, 2 boards. Checks: each short board holds one a and one b.
- **Catches:** Stopping at a good but not perfect fill
- **Why:** 30+36.125+0.125=66.25 exactly. Total 132.25 needs more than one Long (11); Short+Long=18.
- **At other cut margins:** 0 → $14; 0.25 → $14; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-244.

### SC-038: Price per foot is equal, yield is not

- **Pieces:** 3 × Rail 30 × 3 × 0.75, no glue
- **Stock:** 4ft (dimensional) 48 × 3.5 × 0.75, $4; 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: one 8 ft board.
- **Catches:** Assuming linear prices make length irrelevant
- **Why:** 3x30.5+0.25=91.75 on 96 for 8. 48 holds one each: 12.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-255.

### SC-039: Three thirds exactly with repeating decimal

- **Pieces:** 3 × p 31.4166 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: 1 board(s).
- **Catches:** Float sum rejects a legal fit
- **Why:** 3x31.9166+0.25=95.9998&lt;=96.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-019.

### SC-040: Three thirds 0.001 over

- **Pieces:** 3 × p 31.417 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $11, 2 boards. Checks: 2 board(s).
- **Catches:** Kerf/cut margin accounting at exact fit
- **Why:** 3x31.917+0.25=96.001>96.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-020.

### SC-041: Four quarters exact

- **Pieces:** 4 × p 23.40625 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: 1 board(s).
- **Catches:** Kerf/cut margin accounting at exact fit
- **Why:** 4x23.90625+0.375=96.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-021, O-012.

### SC-042: Five pieces exact with float unfriendly 19.1

- **Pieces:** 5 × p 18.6 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: 1 board(s).
- **Catches:** Floating point 96.00000000001 > 96
- **Why:** 5x19.1+4x0.125=96.0 exactly.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-022, S-023.

### SC-043: Complementary lengths must be paired

- **Pieces:** 3 × long 60 × 3 × 0.75, no glue; 3 × short 34 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $16.5, 3 boards. Checks: each board holds one long and one short.
- **Catches:** Greedy first-fit wastes a board
- **Why:** 60.5+34.5+0.125=95.125. 3 longs need 3 boards.
- **At other cut margins:** 0 → $16.5; 0.25 → $16.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-025, S-281.

### SC-044: Lengths add to exactly two boards before kerf

- **Pieces:** 1 × a 50 × 3 × 0.75, no glue; 1 × b 44 × 3 × 0.75, no glue; 2 × c 32 × 3 × 0.75, no glue; 1 × d 13 × 3 × 0.75, no glue; 1 × e 18 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $16.5, 3 boards. Checks: 3 boards needed.
- **Catches:** Ignores kerf when packing several boards
- **Why:** Cut lengths sum 192 = two boards exactly, kerfs make 2 boards impossible, so 3.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-027.

### SC-045: Three rips just miss a 1x8

- **Pieces:** 3 × strip 90 × 2 × 0.75, no glue
- **Stock:** 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11
- **Expected:** everything is made, $22, 2 boards. Checks: 2 boards; max two strips per board.
- **Catches:** Width-direction kerf ignored
- **Why:** 3x2.5+0.25=7.75 > 7.25, so only two fit.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → $22.
- **Status:** cost confirmed. Source: S-028, S-047.

### SC-046: Three rips fit a 1x10

- **Pieces:** 3 × strip 90 × 2 × 0.75, no glue
- **Stock:** 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14
- **Expected:** everything is made, $14, 1 board. Checks: one board.
- **Catches:** Width-direction packing and kerf
- **Why:** 7.75&lt;=9.25.
- **At other cut margins:** 0 → $14; 0.25 → $14; 1 → $14.
- **Status:** cost confirmed. Source: S-029.

### SC-047: Four quarter panels with real kerf need a second sheet

- **Pieces:** 4 × q 48 × 24 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Settings:** cut margin 0
- **Expected:** everything is made, $90, 2 boards. Checks: 2 sheets: three rotated parts on one, one on the other.
- **Catches:** Kerf ignored on sheets
- **Why:** 48x24 unrotated: one per sheet (48+0.125+48>96, 24+0.125+24>48). Rotated: 3 across the length (72.25), a fourth needs 96.375. Mixed orientations never reach 4. So 2 sheets.
- **Status:** cost confirmed. Source: S-035.

### SC-048: Seventeen small blocks on one board

- **Pieces:** 17 × blk 4 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: one board.
- **Catches:** Caps pattern size
- **Why:** 17x4.5+16x0.125=78.5.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-036.

### SC-049: One block too many for a board

- **Pieces:** 21 × blk 4 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $11, 2 boards. Checks: 2 boards.
- **Catches:** Off by one in count
- **Why:** 20 fit: 20x4.5+19x0.125=92.375; 21 needs 97.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-037.

### SC-050: Widest parts placed across, many narrow parts fill

- **Pieces:** 1 × top 40 × 10 × 0.75, no glue; 10 × cleat 10 × 2 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: one board.
- **Catches:** Fills gaps with small parts
- **Why:** 40.5 section for top; remaining 55.375 long x 11.25: 10.5 cleats, 5 lengths x 4 rows available.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: S-038.

### SC-051: Three-stage guillotine needed

- **Pieces:** 1 × a 40 × 20 × 0.75, no glue; 1 × b 55 × 12 × 0.75, no glue; 1 × c 27 × 11 × 0.75, no glue; 1 × d 27 × 11 × 0.75, no glue
- **Stock:** p (sheet) 96 × 23 × 0.75, $30
- **Settings:** kerf 0, cut margin 0
- **Expected:** everything is made, $30, 1 board. Checks: one panel.
- **Catches:** Only two-stage layouts considered
- **Why:** 96x23, zero kerf. a 40x20 left; right 55 long column: b 55x12 on top, then c and d side by side (54x11). Cut x, then y, then x again. No row or column only layout fits.
- **Status:** cost confirmed. Source: S-277.

### SC-052: 3x3 grid of squares exact with kerf

- **Pieces:** 9 × sq 9.5 × 9.5 × 0.75, no glue
- **Stock:** p (sheet) 30.25 × 30.25 × 0.75, $10
- **Expected:** everything is made, $10, 1 board. Checks: all 9 on one.
- **Catches:** Kerf miscounted in 2D
- **Why:** Cut 10; 3x10+2x0.125=30.25.
- **At other cut margins:** 0 → $10; 0.25 → $10; 1 → $30.
- **Status:** cost confirmed. Source: S-278.

### SC-053: 3x3 grid a hair small panel

- **Pieces:** 9 × sq 9.5 × 9.5 × 0.75, no glue
- **Stock:** p (sheet) 30.2 × 30.2 × 0.75, $10
- **Expected:** everything is made, $30, 3 boards. Checks: 4 per panel, 3 panels.
- **Catches:** Kerf tolerance
- **Why:** Only 2x2=4 plus nothing on 30.2: 3 in a row needs 30.25.
- **At other cut margins:** 0 → $10; 0.25 → $10; 1 → $30.
- **Status:** cost confirmed. Source: S-279.

### SC-054: Largest part dictates a second board, small parts fill first board

- **Pieces:** 1 × door 70 × 30 × 0.75, no glue; 1 × door2 70 × 30 × 0.75, no glue; 4 × block 20 × 16 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $90, 2 boards. Checks: blocks fit beside doors; exactly 2 sheets.
- **Catches:** Small parts placed on extra board
- **Why:** Doors 70.5x30.5 cannot share a sheet (61.125>48). Below each door 17.375 high holds 16.5 blocks; two sheets hold all.
- **At other cut margins:** 0 → $90; 0.25 → $90; 1 → $90.
- **Status:** cost confirmed. Source: S-280.

### SC-055: Three lengths of the same board

- **Pieces:** 1 × a 70 × 3 × 0.75, no glue; 1 × b 45 × 3 × 0.75, no glue; 1 × c 45 × 3 × 0.75, no glue
- **Stock:** 6ft (dimensional) 72 × 3.5 × 0.75, $4; 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 10ft (dimensional) 120 × 3.5 × 0.75, $8
- **Expected:** everything is made, $9.5, 2 boards. Checks: 6ft for a, 8ft for b+c.
- **Catches:** Wrong length mix
- **Why:** 45.5x2+.125=91.125. 4+5.5=9.5; 8+8 etc dearer.
- **At other cut margins:** 0 → $9.5; 0.25 → $9.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-283, S-282.

### SC-056: Two 92 studs from one 16 foot board

- **Pieces:** 3 × stud 92 × 3 × 1.5, no glue
- **Stock:** 8ft (dimensional) 96 × 3.5 × 1.5, $4; 16ft (dimensional) 192 × 3.5 × 1.5, $7
- **Expected:** everything is made, $11, 2 boards. Checks: one 16ft (2 studs) plus one 8ft.
- **Catches:** Kerf at near-exact long fit
- **Why:** 92.5x2+.125=185.125&lt;=192; 7+4=11 &lt; 12 and &lt; 14.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-285.

## Kerf and cut margin

### SC-057: Oversized piece exactly as long as the board

- **Pieces:** 1 × Rail 95.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: Rail is made from one board.
- **Catches:** Charging a kerf for a cut that is never made
- **Why:** 95.5+0.5=96 equals the board. There is no neighbouring cut, so no kerf.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: F-020, O-004, S-008, H-072, S-014.

### SC-058: Two pieces and one kerf fill the board exactly

- **Pieces:** 2 × Rail 47.4375 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: both on one board.
- **Catches:** Counting two kerfs for two pieces
- **Why:** 47.9375*2+0.125=96.000. Two pieces have one kerf between them.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $24.
- **Status:** cost confirmed. Source: F-022, O-020, S-017, S-024, H-096, H-054.

### SC-059: Two half-length pieces lose the board to one kerf

- **Pieces:** 2 × Rail 47.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: one Rail per board.
- **Catches:** Ignoring kerf
- **Why:** 48+48+0.125=96.125 is more than 96.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $24.
- **Status:** cost confirmed. Source: F-023, O-021, S-018, S-211, H-053, H-055, H-084.

### SC-060: Zero kerf lets two halves share a board

- **Pieces:** 2 × Rail 47.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** kerf 0
- **Expected:** everything is made, $8, 1 board. Checks: both on one board.
- **Catches:** Hard-coded or defaulted kerf when 0 is set
- **Why:** 48+48+0=96 fits exactly.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $24.
- **Status:** cost confirmed. Source: F-024, S-039, H-056.

### SC-061: Two rips fill the board width exactly

- **Pieces:** 2 × Rail 90 × 5.0625 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: both ripped from one board.
- **Catches:** Counting an extra kerf in the width direction
- **Why:** 5.5625*2+0.125=11.25 exactly.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $36.
- **Status:** cost confirmed. Source: F-025, O-022, S-048.

### SC-062: Two rips are an eighth too wide

- **Pieces:** 2 × Rail 90 × 5.125 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $36, 2 boards. Checks: one Rail per board.
- **Catches:** Ignoring kerf when ripping
- **Why:** 5.625*2+0.125=11.375 is more than 11.25.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $36.
- **Status:** cost confirmed. Source: F-026, O-023, S-049.

### SC-063: Four two-foot shelves do not come from one eight-foot board

- **Pieces:** 4 × Shelf 23.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: at most 3 shelves on a board.
- **Catches:** Forgetting cut margin and kerf on round numbers
- **Why:** 24*4+0.375=96.375 over 96; 3 per board, so 2 boards.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-027, O-011.

### SC-064: No cut margin, four pieces end flush

- **Pieces:** 4 × Shelf 23.90625 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 0
- **Expected:** everything is made, $8, 1 board. Checks: all 4 on one board.
- **Catches:** Adding a fourth kerf after the last piece
- **Why:** 23.90625*4=95.625 plus 3 kerfs 0.375 = 96.000.
- **Status:** cost confirmed. Source: F-028.

### SC-065: Five pieces fit with a 1/8 blade

- **Pieces:** 5 × Block 18.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: 5 on one board.
- **Catches:** Baseline for the kerf boundary, five pieces with four kerfs
- **Why:** 19*5+4*0.125=95.5.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-029, S-041, H-029.

### SC-066: The same five pieces fail with a 3/8 blade

- **Pieces:** 5 × Block 18.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** kerf 0.375
- **Expected:** everything is made, $16, 2 boards. Checks: at most 4 per board.
- **Catches:** Kerf setting not reaching the packing step
- **Why:** 95+4*0.375=96.5 over 96.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-030, O-029, S-295, S-040, S-316.

### SC-067: The same five pieces end flush with a 1/4 blade

- **Pieces:** 5 × Block 18.5 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** kerf 0.25
- **Expected:** everything is made, $8, 1 board. Checks: 5 on one board.
- **Catches:** Wrong kerf count hidden by slack at smaller kerfs
- **Why:** 95+4*0.25=96.000.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-031.

### SC-068: Piece as wide as the board with cut margin off

- **Pieces:** 1 × Shelf 30 × 5.5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 0
- **Expected:** everything is made, $8, 1 board. Checks: solid piece, no glue-up.
- **Catches:** Cut margin applied although set to 0
- **Why:** 5.5+0 = 5.5 fits.
- **Status:** cost confirmed. Source: F-032, O-026, S-006, H-025.

### SC-069: Piece as wide as the board with cut margin on

- **Pieces:** 1 × Shelf 30 × 5.5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: one solid piece, no glue-up.
- **Catches:** Gluing a part that one board already provides at full width
- **Why:** The part width 5.5 equals the board width, so it is used as is. One board at $8.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed, updated for the board-size rule. Source: F-033, O-025.

### SC-070: Cut margin of one inch costs a board

- **Pieces:** 3 × Shelf 31 × 4 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 1
- **Expected:** everything is made, $16, 2 boards. Checks: at most 2 per board.
- **Catches:** Fixed half inch margin
- **Why:** 32*3+0.25=96.25 over 96; at 0.5 it would fit (94.75).
- **Status:** cost confirmed. Source: F-034, S-043, S-242.

### SC-071: Cut margin is added once per glued panel, not per strip

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** everything is made, $8, 2 boards. Checks: two strips of 5.5; one glue joint.
- **Catches:** Adding 0.5 to every strip, forcing a third board
- **Why:** Cut width 11.0 = 5.5+5.5. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter. One board gives 5.5, so 2 is the minimum.
- **If joints use up wood:** $12.00 instead.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $12.
- **Status:** cost confirmed. Source: O-024, F-046, S-293, S-075.

### SC-072: Zero cut margin but real kerf: 4 x 24 from 96

- **Pieces:** 4 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 0
- **Expected:** everything is made, $16, 2 boards. Checks: at most 3 shelves per board.
- **Catches:** Treating cut margin 0 as kerf 0
- **Why:** 96+0.375=96.375 > 96.
- **Status:** cost confirmed. Source: O-027.

### SC-073: Zero kerf and zero cut margin: perfect 4 x 24

- **Pieces:** 4 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 0, kerf 0
- **Expected:** everything is made, $8, 1 board. Checks: all 4 on one board; no waste in length.
- **Catches:** Falsy zero replaced by the default
- **Why:** 4x24=96 exactly.
- **Status:** cost confirmed. Source: O-028, S-240.

### SC-074: Kerf between strips of one panel cut from one wide board

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** Board (dimensional) 30 × 11.1 × 0.75, $4
- **Expected:** everything is made, $4, 1 board. Checks: Panel is solid, not ripped and reglued.
- **Catches:** Ignoring kerf inside a glue-up
- **Why:** Cut 11.0 fits solid in 11.1. Ripping and regluing would lose 0.125 and give only 10.975.
- **At other cut margins:** 0 → $4; 0.25 → $4; 1 → $8.
- **Status:** cost confirmed. Source: O-030.

### SC-075: Two strips along one board, exact length

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6 (dimensional) 49.125 × 5.5 × 0.75, $7
- **Expected:** everything is made, $7, 1 board. Checks: both strips come from the same board.
- **Catches:** Assuming one strip of a panel per board
- **Why:** 2x24.5+0.125=49.125; 2x5.5=11.
- **If joints use up wood:** $14.00 instead.
- **At other cut margins:** 0 → $7; 0.25 → $7; 1 → $21.
- **Status:** cost confirmed. Source: O-031.

### SC-076: Two strips along one board, short by 0.1

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6 (dimensional) 49.025 × 5.5 × 0.75, $7
- **Expected:** everything is made, $14, 2 boards. Checks: strips come from two boards.
- **Catches:** Ignoring kerf between strips of a panel
- **Why:** 49.125 > 49.025. One board gives only one 5.5 wide strip length.
- **If joints use up wood:** $21.00 instead.
- **At other cut margins:** 0 → $7; 0.25 → $7; 1 → $21.
- **Status:** cost confirmed. Source: O-032.

### SC-077: Full sheet as a part with zero cut margin

- **Pieces:** 1 × top 96 × 48 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Settings:** cut margin 0
- **Expected:** everything is made, $45, 1 board. Checks: one sheet.
- **Catches:** Whole-sheet part rejected due to kerf
- **Why:** No cut needed, no kerf.
- **Status:** cost confirmed. Source: S-045, S-044.

### SC-078: A full sheet as a part uses the sheet as it is

- **Pieces:** 1 × top 96 × 48 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: one sheet, no cuts.
- **Catches:** Adding cut margin to a part that is the whole sheet
- **Why:** Both dimensions equal the sheet, so no cut margin is needed in either.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Status:** cost confirmed, updated for the board-size rule. Source: S-046, O-111.

### SC-079: Cut margin 1/8 boundary

- **Pieces:** 2 × p 47.8125 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0.125
- **Expected:** everything is made, $5.5, 1 board. Checks: one board.
- **Catches:** Fractional cut margin setting
- **Why:** 2x47.9375+0.125=96.
- **Status:** cost confirmed. Source: S-050.

### SC-080: Huge kerf bigger than parts

- **Pieces:** 1 × p 95.5 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** kerf 5
- **Expected:** everything is made, $5.5, 1 board. Checks: one board.
- **Catches:** Kerf misused as per-piece even with single piece
- **Why:** One piece of exact board length needs no crosscut.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-051, S-245.

### SC-081: Cut margin larger than tiny piece

- **Pieces:** 10 × peg 0.5 × 0.5 × 0.75, no glue
- **Stock:** short (dimensional) 12 × 1.5 × 0.75, $1
- **Expected:** everything is made, $1, 1 board. Checks: one board.
- **Catches:** Yield computed on finished size
- **Why:** Cut 1x1; 10 in a row: 10+9x.125=11.125.
- **At other cut margins:** 0 → $1; 0.25 → $1; 1 → $2.
- **Status:** cost confirmed. Source: S-291.

### SC-082: Same pegs, one too many

- **Pieces:** 11 × peg 0.5 × 0.5 × 0.75, no glue
- **Stock:** short (dimensional) 12 × 1.5 × 0.75, $1
- **Expected:** everything is made, $2, 2 boards. Checks: 2 boards.
- **Catches:** Off by one with cut margin
- **Why:** 11+1.25=12.25>12.
- **At other cut margins:** 0 → $1; 0.25 → $1; 1 → $2.
- **Status:** cost confirmed. Source: S-292.

### SC-083: Table saw thin kerf preset 3/32

- **Pieces:** 3 × p 31.4375 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** kerf 0.09375
- **Expected:** everything is made, $5.5, 1 board. Checks: one board.
- **Catches:** Custom kerf rounding
- **Why:** 3x31.9375+2x0.09375=96.0.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-294.

### SC-476: Full-width rule does not apply to parts ripped from a wider board

- **Pieces:** 2 × Rail 90 × 3.5 × 0.75, no glue
- **Stock:** 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11
- **Expected:** everything is made, $22, 2 boards. Checks: each rail is cut 4.0 wide; two boards.
- **Catches:** Dropping cut margin for every 3.5 wide part, not only when the board is 3.5 wide
- **Why:** The board is 7.25 wide, so each rail needs 4.0. Two rails need 8.125. Without cut margin they would wrongly fit in 7.125.
- **At other cut margins:** 0 → $11; 0.25 → $22; 1 → $22.
- **Status:** cost confirmed, added for the board-size rule. Source: R-001.

### SC-477: A full-width part still needs the margin in length

- **Pieces:** 2 × Rail 47.5 × 3.5 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $11, 2 boards. Checks: each rail is cut 48.0 long.
- **Catches:** Dropping cut margin in both directions when only the width matches
- **Why:** Width matches the board; length does not. 2 x 48 + 0.125 = 96.125, over 96. Without length cut margin they would wrongly share one board.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → $11.
- **Status:** cost confirmed, added for the board-size rule. Source: R-002.

### SC-478: A part slightly narrower than the board

- **Pieces:** 1 × Rail 30 × 3.25 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: the 1x6 is used.
- **Catches:** Undefined gap just below the full board width
- **Why:** 3.25 + 0.5 = 3.75 is over 3.5, and 3.25 is not the board width.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → $8.
- **Question:** A 3.5 part fits the 1x4 but a 3.25 part does not. Should any part that physically fits the board be allowed? Then this costs $5.50.
- **Status:** cost confirmed, added for the board-size rule. Source: R-003.

## Different cut margins

### SC-481: Four parts with no cut margin share one board

- **Pieces:** 4 × Rail 23.5 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0
- **Expected:** everything is made, $5.5, 1 board. Checks: each rail is cut 23.5 long.
- **Catches:** Adding a margin although it is set to 0
- **Why:** 4 x 23.5 + 3 kerfs = 94.375, under 96.
- **Status:** cost confirmed, added to test the cut margin. Source: M-001.

### SC-482: Largest cut margin that still fits four parts

- **Pieces:** 4 × Rail 23.5 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0.40625
- **Expected:** everything is made, $5.5, 1 board. Checks: the four cuts end exactly at the board end.
- **Catches:** Rejecting an exact fit
- **Why:** 4 x 23.90625 + 0.375 = 96 exactly. Width 3.40625 fits.
- **Status:** cost confirmed, added to test the cut margin. Source: M-002.

### SC-483: Cut margin 1/32 larger needs a second board

- **Pieces:** 4 × Rail 23.5 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0.4375
- **Expected:** everything is made, $11, 2 boards. Checks: at most three rails per board.
- **Catches:** Accepting a cut past the board end
- **Why:** 4 x 23.9375 + 0.375 = 96.125, over 96.
- **Status:** cost confirmed, added to test the cut margin. Source: M-003.

### SC-484: Margin is added to every part, not once per board

- **Pieces:** 10 × Block 9 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0.5
- **Expected:** everything is made, $11, 2 boards. Checks: at most nine blocks per board.
- **Catches:** Adding the margin once per board
- **Why:** 10 x 9.5 + 9 kerfs = 96.125, over 96. With one margin per board they would wrongly fit.
- **Status:** cost confirmed, added to test the cut margin. Source: M-004.

### SC-485: Margin is added once per part, not at both ends

- **Pieces:** 1 × Rail 95 × 2.5 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 1
- **Expected:** everything is made, $5.5, 1 board. Checks: the cut is 96 x 3.5.
- **Catches:** Adding the margin twice in one direction
- **Why:** 95 + 1 = 96 and 2.5 + 1 = 3.5, both exact. Adding it at both ends would fail.
- **Status:** cost confirmed, added to test the cut margin. Source: M-005.

### SC-486: Three rips fit with a quarter-inch margin

- **Pieces:** 3 × Strip 90 × 2 × 0.75, no glue
- **Stock:** 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11
- **Settings:** cut margin 0.25
- **Expected:** everything is made, $11, 1 board. Checks: three rips side by side.
- **Catches:** Ignoring the chosen margin and using 0.5
- **Why:** 3 x 2.25 + 2 kerfs = 7.0, under 7.25. With 0.5 it would be 7.75.
- **Status:** cost confirmed, added to test the cut margin. Source: M-006.

### SC-487: Three rips miss with a 3/8 margin

- **Pieces:** 3 × Strip 90 × 2 × 0.75, no glue
- **Stock:** 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11
- **Settings:** cut margin 0.375
- **Expected:** everything is made, $22, 2 boards. Checks: at most two rips per board.
- **Catches:** Leaving the margin out of the width
- **Why:** 3 x 2.375 + 0.25 = 7.375, over 7.25.
- **Status:** cost confirmed, added to test the cut margin. Source: M-007.

### SC-488: One-inch margin on a glued panel, exact fit

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 short (dimensional) 30 × 5.5 × 0.75, $4
- **Settings:** cut margin 1
- **Expected:** everything is made, $8, 2 boards. Checks: two full-width strips, one joint.
- **Catches:** Adding the margin to every strip
- **Why:** 10 + 1 = 11 = 2 x 5.5. Adding it per strip would need a third board.
- **If joints use up wood:** $12.00 instead.
- **Status:** cost confirmed, added to test the cut margin. Source: M-008.

### SC-489: Slightly larger margin adds a strip to the panel

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 short (dimensional) 30 × 5.5 × 0.75, $4
- **Settings:** cut margin 1.125
- **Expected:** everything is made, $12, 3 boards. Checks: three strips.
- **Catches:** Leaving the margin out of glued width
- **Why:** 11.125 is over 11.0, so three strips and three boards.
- **Status:** cost confirmed, added to test the cut margin. Source: M-009.

### SC-490: Larger margin makes the wide board better than gluing

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 short (dimensional) 30 × 5.5 × 0.75, $4; 1x12 short (dimensional) 30 × 11.25 × 0.75, $9
- **Settings:** cut margin 1.25
- **Expected:** everything is made, $9, 1 board. Checks: the wide board is used whole in width.
- **Catches:** Choosing the method before adding the margin
- **Why:** Cut width 11.25 equals the wide board, $9. Gluing needs three strips, $12.
- **Status:** cost confirmed, added to test the cut margin. Source: M-010.

### SC-491: Still larger margin rules the wide board out too

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 short (dimensional) 30 × 5.5 × 0.75, $4; 1x12 short (dimensional) 30 × 11.25 × 0.75, $9
- **Settings:** cut margin 1.5
- **Expected:** everything is made, $12, 3 boards. Checks: three narrow strips.
- **Catches:** Accepting a part wider than the board
- **Why:** 11.5 is over 11.25 and over 11.0. Three narrow boards cost $12; wide plus narrow costs $13.
- **Status:** cost confirmed, added to test the cut margin. Source: M-011.

### SC-492: Margin pushes the panel past the joint limit

- **Pieces:** 1 × Panel 24 × 27 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 0.75
- **Expected:** nothing can be made, 0 boards. Checks: the panel is unassigned.
- **Catches:** Checking the joint limit without the margin
- **Why:** 27.75 needs six strips, 5 joints; the limit is 4. At 0.5 five strips reach exactly 27.5.
- **Status:** outcome matches, added to test the cut margin. Source: M-012.

### SC-493: Full-width part ignores even a large margin

- **Pieces:** 1 × Rail 30 × 3.5 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 2
- **Expected:** everything is made, $5.5, 1 board. Checks: the 1x4 is used at full width.
- **Catches:** Applying the board-size rule only at the default margin
- **Why:** The width equals the board, so no margin is added to it. Length 32 fits.
- **Status:** cost confirmed, added to test the cut margin. Source: M-013.

### SC-494: Smaller margin lets a slightly narrow part use the board

- **Pieces:** 1 × Rail 30 × 3.25 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 0.25
- **Expected:** everything is made, $5.5, 1 board. Checks: the 1x4 is used.
- **Catches:** Rejecting an exact fit in width
- **Why:** 3.25 + 0.25 = 3.5, exactly the board width.
- **Status:** cost confirmed, added to test the cut margin. Source: M-014.

### SC-495: Hardwood board matched exactly with the margin

- **Pieces:** 1 × Leg 47.5 × 5 × 0.75, no glue
- **Stock:** Oak 4ft (hardwood) 48 × 6 × 0.75, $9/bf; Oak 5ft (hardwood) 60 × 6 × 0.75, $9/bf
- **Settings:** cut margin 0.5
- **Expected:** everything is made, $13.5, 1 board. Checks: the 4 ft board is used.
- **Catches:** Buying a longer board than needed
- **Why:** 48 long fits exactly. 48 x 6 x 0.75 / 144 x $9 = $13.50.
- **Status:** cost confirmed, added to test the cut margin. Source: M-015.

### SC-496: Larger margin forces the longer hardwood board

- **Pieces:** 1 × Leg 47.5 × 5 × 0.75, no glue
- **Stock:** Oak 4ft (hardwood) 48 × 6 × 0.75, $9/bf; Oak 5ft (hardwood) 60 × 6 × 0.75, $9/bf
- **Settings:** cut margin 0.75
- **Expected:** everything is made, $16.875, 1 board. Checks: the 5 ft board is used.
- **Catches:** Pricing the part instead of the board it needs
- **Why:** 48.25 is over 48. 60 x 6 x 0.75 / 144 x $9 = $16.875.
- **Status:** cost confirmed, added to test the cut margin. Source: M-016.

### SC-497: Eight squares fill a sheet at the largest margin

- **Pieces:** 8 × Square 23.5 × 23.5 × 0.75, no glue
- **Stock:** 3/4 plywood (sheet) 96 × 48 × 0.75, $45
- **Settings:** cut margin 0.40625
- **Expected:** everything is made, $45, 1 board. Checks: two rows of four.
- **Catches:** Rejecting an exact fit on a sheet
- **Why:** 4 x 23.90625 + 0.375 = 96 exactly; 2 x 23.90625 + 0.125 = 47.9375.
- **Status:** cost confirmed, added to test the cut margin. Source: M-017.

### SC-498: Eight squares need three sheets at the default margin

- **Pieces:** 8 × Square 23.5 × 23.5 × 0.75, no glue
- **Stock:** 3/4 plywood (sheet) 96 × 48 × 0.75, $45
- **Settings:** cut margin 0.5
- **Expected:** everything is made, $135, 3 boards. Checks: at most three squares per sheet.
- **Catches:** Applying the margin in one direction only on sheets
- **Why:** Two squares across need 48.125, over 48. Four along the length need 96.375, over 96. So three per sheet, three sheets.
- **Status:** cost confirmed, added to test the cut margin. Source: M-018.

### SC-499: Very small margin is used exactly

- **Pieces:** 2 × Rail 47.9 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0.015625
- **Expected:** everything is made, $5.5, 1 board. Checks: both rails share a board.
- **Catches:** Rounding the margin to the nearest 1/16
- **Why:** 2 x 47.915625 + 0.125 = 95.956, under 96. Rounded up to 1/16 it would be 96.05.
- **Status:** cost confirmed, added to test the cut margin. Source: M-019.

### SC-500: Owned board is long enough at the default margin

- **Pieces:** 1 × Rail 95 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 1 available, 1 owned; 1x4 10ft (dimensional) 120 × 3.5 × 0.75, $8
- **Settings:** cut margin 0.5
- **Expected:** everything is made, $0, 1 board. Checks: the owned board is used.
- **Catches:** Buying a board although the owned one fits
- **Why:** 95.5 fits in 96.
- **Status:** cost confirmed, added to test the cut margin. Source: M-020.

### SC-501: Larger margin makes the owned board too short

- **Pieces:** 1 × Rail 95 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 1 available, 1 owned; 1x4 10ft (dimensional) 120 × 5.5 × 0.75, $8
- **Settings:** cut margin 1.25
- **Expected:** everything is made, $8, 1 board. Checks: the owned board is not used.
- **Catches:** Using an owned board that is too short with the margin
- **Why:** 96.25 is over 96. The 10 ft board holds 96.25 x 4.25.
- **Status:** cost confirmed, added to test the cut margin. Source: M-021.

### SC-502: Three of four parts can be made at the default margin

- **Pieces:** 4 × Rail 31 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 1 available
- **Settings:** cut margin 0.5
- **Expected:** only part can be made, $5.5, 1 board. Checks: three made, one unassigned.
- **Catches:** Counting pieces without the margin
- **Why:** 3 x 31.5 + 0.25 = 94.75. Only one board is available.
- **Status:** cost confirmed, added to test the cut margin. Source: M-022.

### SC-503: A one-inch margin leaves two parts unmade

- **Pieces:** 4 × Rail 31 × 2.5 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 1 available
- **Settings:** cut margin 1
- **Expected:** only part can be made, $5.5, 1 board. Checks: two made, two unassigned.
- **Catches:** Reporting parts as made that no longer fit
- **Why:** 3 x 32 + 0.25 = 96.25, over 96.
- **Status:** cost confirmed, added to test the cut margin. Source: M-023.

### SC-504: Margin stops a part from being turned

- **Pieces:** 5 × Block 10 × 5 × 0.75, no glue
- **Stock:** Board (dimensional) 30 × 10.5 × 0.75, $6
- **Settings:** cut margin 1
- **Expected:** everything is made, $18, 3 boards. Checks: no block is turned; at most two blocks per board.
- **Catches:** Checking a turned part without the margin
- **Why:** Turned, 10 + 1 = 11 is over 10.5. Unturned, each block is 11 long, two per board.
- **Status:** cost confirmed, added to test the cut margin. Source: M-024.

### SC-505: Margin is not added to thickness

- **Pieces:** 1 × Shelf 30 × 4 × 0.75, no glue
- **Stock:** Thick board (dimensional) 96 × 5.5 × 1.75, $1; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 1
- **Expected:** everything is made, $8, 1 board. Checks: the 0.75 thick board is used.
- **Catches:** Adding the margin to thickness
- **Why:** Thickness must match 0.75. The cheap 1.75 thick board must not be chosen.
- **Status:** cost confirmed, added to test the cut margin. Source: M-025.

### SC-506: Margin smaller than the kerf

- **Pieces:** 2 × Rail 47.8125 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0.0625, kerf 0.25
- **Expected:** everything is made, $5.5, 1 board. Checks: the two cuts and one kerf fill the board exactly.
- **Catches:** Mixing up kerf and margin, or keeping only the larger
- **Why:** 2 x 47.875 + 0.25 = 96 exactly.
- **Status:** cost confirmed, added to test the cut margin. Source: M-026.

### SC-507: Two different lengths fill the board exactly

- **Pieces:** 1 × Long 60 × 3 × 0.75, no glue; 1 × Short 35 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0.4375
- **Expected:** everything is made, $5.5, 1 board. Checks: both parts share a board.
- **Catches:** Rejecting an exact fit of unequal parts
- **Why:** 60.4375 + 35.4375 + 0.125 = 96 exactly. At 0.5 it would be 96.125.
- **Status:** cost confirmed, added to test the cut margin. Source: M-027.

### SC-508: Offcut is exactly a legal strip with the margin

- **Pieces:** 1 × Shelf 24 × 8.5 × 0.75, no glue; 1 × Panel 24 × 6.875 × 0.75
- **Stock:** 1x12 short (dimensional) 30 × 11.25 × 0.75, $10; 1x6 short (dimensional) 30 × 5.5 × 0.75, $5
- **Settings:** cut margin 0.625
- **Expected:** everything is made, $15, 2 boards. Checks: the offcut is used as a 2.0 strip.
- **Catches:** Measuring the offcut without the margin
- **Why:** 11.25 - 9.125 - 0.125 = 2.0, the minimum strip. 5.5 + 2.0 = 7.5 = 6.875 + 0.625.
- **If joints use up wood:** $20.00 instead.
- **Status:** cost confirmed, added to test the cut margin. Source: M-028.

### SC-509: Larger margin makes the offcut too narrow to glue

- **Pieces:** 1 × Shelf 24 × 8.5 × 0.75, no glue; 1 × Panel 24 × 6.875 × 0.75
- **Stock:** 1x12 short (dimensional) 30 × 11.25 × 0.75, $10; 1x6 short (dimensional) 30 × 5.5 × 0.75, $5
- **Settings:** cut margin 1
- **Expected:** everything is made, $20, 2 boards. Checks: no strip under 2.0.
- **Catches:** Gluing an offcut that the margin has used up
- **Why:** 11.25 - 9.5 - 0.125 = 1.625, under the minimum 2. The second part needs its own $10 of wood.
- **Status:** cost confirmed, added to test the cut margin. Source: M-029.

### SC-510: Blank cut margin uses the default

- **Pieces:** 4 × Rail 23.5 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin (blank)
- **Expected:** everything is made, $11, 2 boards. Checks: the result equals the one at 0.5.
- **Catches:** Treating a blank field as 0
- **Why:** At 0.5, 4 x 24 + 0.375 = 96.375 needs two boards. At 0 one board would do.
- **Question:** Should a blank margin use 0.5 silently, or be refused?
- **Status:** not searched, added to test the cut margin. Source: M-030.

### SC-511: Cut margin typed as a fraction

- **Pieces:** 1 × Rail 30 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 1/4
- **Expected:** input is refused. Checks: the margin is never read as 1; a clear message, or 0.25 is used.
- **Catches:** Reading "1/4" as 1
- **Why:** Reading only the first number gives 1, which changes every cut.
- **Question:** Refuse "1/4", or read it as 0.25?
- **Status:** not searched, added to test the cut margin. Source: M-031.

### SC-512: Cut margin larger than every board

- **Pieces:** 1 × Rail 30 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 100
- **Expected:** nothing can be made, 0 boards. Checks: the rail is unassigned; nothing is bought.
- **Catches:** Crashing, or planning cuts past the board
- **Why:** 130 x 103 fits no board and is too wide to glue.
- **Status:** outcome matches, added to test the cut margin. Source: M-032.

## Rotation and grain

### SC-084: Piece entered with length and width swapped

- **Pieces:** 1 × Slat 5 × 40 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: Slat is marked rotated; no glue-up.
- **Catches:** Not trying the rotated piece
- **Why:** Rotated it is 5.5 wide and 40.5 long.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: F-035, O-033, S-052, H-049, S-058, S-056.

### SC-085: Same piece, grain locked

- **Pieces:** 1 × Slat 5 × 40 × 0.75, grain locked
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** nothing can be made, 0 boards. Checks: Slat is unassigned.
- **Catches:** Rotating a grain-sensitive piece
- **Why:** Unrotated it is 40.5 wide. Five 5.5 strips reach at most 27.5.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-036.

### SC-086: Rotating three doors saves a sheet

- **Pieces:** 3 × Door 47 × 31 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: 3 doors on one sheet.
- **Catches:** Trying only the entered direction
- **Why:** Rotated: each 47.5 across, 31.5 along; 3*31.5+0.25=94.75.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $90.
- **Status:** cost confirmed. Source: F-037, O-037, S-054.

### SC-087: Three grain-locked doors need a second sheet

- **Pieces:** 3 × Door 47 × 31 × 0.75, no glue, grain locked
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $90, 2 boards. Checks: no door is rotated; at most 2 per sheet.
- **Catches:** Ignoring grain to save money
- **Why:** 31.5 wide gives one column (two need 63.125), 47.5 long gives 2 (95.125).
- **At other cut margins:** 0 → $90; 0.25 → $90; 1 → $135.
- **Status:** cost confirmed. Source: F-038, O-038, S-055.

### SC-088: Five panels need both directions on one sheet

- **Pieces:** 5 × Panel 35.5 × 23 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: 4 panels one way, 1 the other; one sheet.
- **Catches:** Using a single direction per sheet
- **Why:** Two columns of 23.5 with 2 rows of 36: 47.125 x 72.125. Last row 36 wide, 23.5 long: 95.75 total. One direction alone gives 4.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $90.
- **Status:** cost confirmed. Source: F-039.

### SC-089: Grain-locked piece shares a footprint with a rotated one

- **Pieces:** 1 × Locked 20 × 10 × 0.75, no glue, grain locked; 1 × Free 10 × 20 × 0.75, no glue
- **Stock:** Board 11x48 (dimensional) 48 × 11 × 0.75, $12
- **Expected:** everything is made, $12, 1 board. Checks: Locked is never shown as rotated, in the list or in the drawing; Free is shown as rotated.
- **Catches:** Rotated flag leaking from one piece to another of the same cut size
- **Why:** Both become 10.5 wide and 20.5 long on the board: 41.125 under 48. Free cannot go unrotated, 20.5 is over 11.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → $12.
- **Status:** cost confirmed. Source: F-040, S-061.

### SC-090: Grain-locked panel may still be glued

- **Pieces:** 1 × Panel 30 × 14 × 0.75, grain locked
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: 3 strips, each running the 30 inch length; not rotated.
- **Catches:** Treating grain lock as a glue ban
- **Why:** 3*5.5-0.25=16.25 covers 14.5; 3*30.5+0.25=91.75 fits one board.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-041, H-050.

### SC-091: Short very wide panel cannot be glued across

- **Pieces:** 1 × Plank 10 × 60 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** nothing can be made, 0 boards. Checks: Plank is unassigned.
- **Catches:** Gluing strips that run across the piece instead of along its length
- **Why:** Strips must be 10 long and together 60.5 wide: 5 strips reach 27.5. Solid rotated needs a 10.5 wide board.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Question:** The piece is not grain sensitive. Should OptiPlank glue two 60 inch strips, which is what a woodworker would do? The rule says strips run along the piece length.
- **Status:** outcome matches. Source: F-042, O-041, S-288.

### SC-092: Grain locked but glue allowed: short strips side by side

- **Pieces:** 1 × Panel 10 × 30 × 0.75, grain locked
- **Stock:** 1x12x4 (dimensional) 48 × 11 × 0.75, $9
- **Expected:** everything is made, $9, 1 board. Checks: at least 3 strips, each 10.5 long along the board; strip widths sum to at least 30.5; not rotated.
- **Catches:** Giving up, or turning the grain
- **Why:** 3 strips of up to 11 give 33 >= 30.5; 3x10.5+0.25=31.75 &lt;= 48, one board.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $9.
- **Status:** cost confirmed. Source: O-035, S-057, O-241.

### SC-093: Turned fit misses by 0.1

- **Pieces:** 1 × Panel 10.6 × 30 × 0.75, no glue
- **Stock:** 1x12x4 (dimensional) 48 × 11 × 0.75, $9
- **Expected:** nothing can be made, $0, 0 boards. Checks: Panel unassigned.
- **Catches:** Checking the turned piece without cut margin
- **Why:** Turned width 11.1 > 11; unturned 30.5 > 11.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-036.

### SC-094: Rotation allowed for one piece only

- **Pieces:** 1 × Free 47 × 31 × 0.75, no glue; 2 × Locked 47 × 31 × 0.75, no glue, grain locked
- **Stock:** Ply (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $100, 2 boards. Checks: Locked panels are not rotated.
- **Catches:** Applying one piece's grain flag to the whole job
- **Why:** Two Locked use 95.125 x 31.5 of a sheet; left is 16.375 wide, too small for Free (31.5). The two Locked must sit end to end, since side by side they need 63.125 > 48.
- **At other cut margins:** 0 → $100; 0.25 → $100; 1 → $100.
- **Status:** cost confirmed. Source: O-039.

### SC-095: Square piece with grain locked

- **Pieces:** 1 × Tile 10 × 10 × 0.75, no glue, grain locked
- **Stock:** 1x12 (dimensional) 12 × 11 × 0.75, $3
- **Expected:** everything is made, $3, 1 board. Checks: Tile not marked rotated.
- **Catches:** Treating a square rotation as harmless or reporting a false rotation
- **Why:** Cut 10.5x10.5 fits 12x11.
- **At other cut margins:** 0 → $3; 0.25 → $3; 1 → $3.
- **Status:** cost confirmed. Source: O-040, S-060.

### SC-096: Free piece is turned to save a board

- **Pieces:** 5 × Block 10 × 5 × 0.75, no glue
- **Stock:** 1x12 (dimensional) 30 × 10.5 × 0.75, $6
- **Expected:** everything is made, $6, 1 board. Checks: all 5 on one board; blocks are rotated.
- **Catches:** Turning only when the normal layout fails
- **Why:** Cut 10.5x5.5. Turned: 5 along need 28 &lt;= 30, across 10.5. Unturned: 2 along x 1 across = 2 per board.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → $18.
- **Status:** cost confirmed. Source: O-042.

### SC-097: Same blocks with grain locked

- **Pieces:** 5 × Block 10 × 5 × 0.75, no glue, grain locked
- **Stock:** 1x12 (dimensional) 30 × 10.5 × 0.75, $6
- **Expected:** everything is made, $18, 3 boards. Checks: no block rotated.
- **Catches:** Silently turning to hit the lower price
- **Why:** 2 along (21.125) x 1 across (2 need 11.125) = 2 per board; 5 need 3 boards.
- **At other cut margins:** 0 → $12; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: O-043.

### SC-098: Grain locked panel cannot rotate

- **Pieces:** 1 × p 30 × 80 × 0.75, no glue, grain locked
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** nothing can be made, 0 boards. Checks: unassigned.
- **Catches:** Rotates grain-sensitive part
- **Why:** Width 80.5>48.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-053, O-034.

### SC-099: Mix of rotated and unrotated on one sheet

- **Pieces:** 1 × a 60 × 30 × 0.75, no glue; 1 × b 30 × 34 × 0.75, no glue; 1 × c 90 × 16 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: one sheet.
- **Catches:** Single orientation per layout
- **Why:** c 90.5x16.5 across the top leaves 31.375. a 60.5x30.5 plus b rotated to 34.5x30.5: 60.5+0.125+34.5=95.125. b unrotated is 34.5 wide and does not fit.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $90.
- **Status:** cost confirmed. Source: S-059.

### SC-100: Same grain part with joint cap 8

- **Pieces:** 1 × p 20 × 90 × 0.75, grain locked
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Settings:** maximum joints 8
- **Expected:** everything is made, $54, 3 boards. Checks: 9 strips, 8 joints, 3 boards.
- **Catches:** Cap boundary with grain
- **Why:** 9x11.25=101.25; 4 strips of 20.5 per board (82.375) -> 3 boards.
- **At other cut margins:** 0 → $36; 0.25 → $54; 1 → $54.
- **Status:** cost confirmed. Source: S-290.

### SC-480: A turned part as long as the board is wide

- **Pieces:** 1 × Block 3.5 × 20 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: the block is turned; no rip cut.
- **Catches:** Checking the full-size rule only on the part width
- **Why:** Turned, its 3.5 length lies across the 3.5 board and 20.5 runs along it. Grain is not locked.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → $5.5.
- **Status:** cost confirmed, added for the board-size rule. Source: R-005.

## Glue-ups from one board size

### SC-101: Three strips spill onto a second board

- **Pieces:** 1 × Panel 45 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: 3 strips of 45.5; 2 boards.
- **Catches:** Assuming all strips come from one board
- **Why:** Two 45.5 strips per board (91.125). 14.5 needs 3 strips.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-043, S-063.

### SC-102: Widest panel five strips allow

- **Pieces:** 1 × Panel 18 × 26 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: 5 strips, 4 joints.
- **Catches:** Allowing 4 strips instead of 4 joints
- **Why:** 5*5.5-4*0.125=27 covers 26.5. 5*18.5+0.5=93 on one board.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-044, S-066, H-058.

### SC-103: Panel needing a sixth strip

- **Pieces:** 1 × Panel 18 × 27.25 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** nothing can be made, 0 boards. Checks: Panel is unassigned; no plan with 6 strips.
- **Catches:** Exceeding the joint limit
- **Why:** 27.75 is over 5*5.5=27.5.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-045, S-064, H-032, S-289.

### SC-104: Two panels share boards evenly

- **Pieces:** 2 × Panel 29 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: 6 strips in total, 3 per board.
- **Catches:** Rounding up boards per panel
- **Why:** 3 strips of 29.5 take 88.75. Six strips of 29.5 = 177 need 2 boards.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-047, S-070.

### SC-105: Panel glued only from rail offcuts

- **Pieces:** 3 × Rail 60 × 5 × 0.75; 1 × Panel 34 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $24, 3 boards. Checks: each board holds 1 Rail and 1 panel strip.
- **Catches:** Buying new boards for a panel whose strips fit in leftovers of three boards
- **Why:** 60.5+0.125+34.5=95.125. Rails need 3 boards anyway (two rails take 121).
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $40.
- **Status:** cost confirmed. Source: F-048, S-271.

### SC-106: Short panel from one short wide board

- **Pieces:** 1 × Square 20 × 20 × 0.75
- **Stock:** 1x12 4ft (dimensional) 48 × 11.25 × 0.75, $10
- **Expected:** everything is made, $10, 1 board. Checks: 2 strips from the same board.
- **Catches:** Thinking glue needs more than one board
- **Why:** 20.5 wide: 2*11.25-0.125=22.375. Lengths 41.125 under 48.
- **At other cut margins:** 0 → $10; 0.25 → $10; 1 → $10.
- **Status:** cost confirmed. Source: F-049, S-072, S-082, O-080.

### SC-107: Same two panels, shared board just fails

- **Pieces:** 2 × Panel 24 × 7.75 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $20, 4 boards. Checks: strip widths respect 5.5 per board including kerf.
- **Catches:** Ignoring kerf when sharing the third board
- **Why:** Cut 8.25, two need 16.5 = three full boards, but sharing one needs a 0.125 cut. So 4. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $20.
- **Status:** cost confirmed. Source: O-045.

### SC-108: Two panels share the third board exactly

- **Pieces:** 2 × Panel 24 × 7.6875 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $15, 3 boards. Checks: the shared board is ripped into two 2.6875 strips.
- **Catches:** Off-by-one kerf at the boundary of sharing
- **Why:** Cut 8.1875=5.5+2.6875; 2x2.6875+0.125=5.5 exactly. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **If joints use up wood:** $20.00 instead.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $20.
- **Status:** cost confirmed. Source: O-046, O-044.

### SC-109: Three panels from four boards with chained offcuts

- **Pieces:** 3 × Panel 24 × 6.2 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $20, 4 boards. Checks: one panel is made of two offcut strips; every strip at least 2 wide.
- **Catches:** Missing the plan where one panel is made only from offcuts
- **Why:** Cut 6.7. Two panels are 4.7+2.0. The two boards that gave the 2.0 strips keep 3.375 each: 6.75 >= 6.7. Needed 20.1 > 16.5, so 4 is the minimum. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **If joints use up wood:** $25.00 instead.
- **At other cut margins:** 0 → $20; 0.25 → $20; 1 → $25.
- **Status:** cost confirmed. Source: O-047.

### SC-110: Three panels, chained offcuts short by 0.05

- **Pieces:** 3 × Panel 24 × 6.3 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $25, 5 boards. Checks: every strip at least 2 wide.
- **Catches:** Claiming the chained plan when it no longer works
- **Why:** Cut 6.8. With 4 boards: split boards give strips of at most 3.375, so a two-strip panel without an unsplit board reaches only 6.75. 6 strips: 2 unsplit boards serve 2 panels, the third fails. 7 or 8 strips: some two-strip panel lacks an unsplit board. 5 boards work. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $20; 0.25 → $20; 1 → $25.
- **Status:** cost confirmed. Source: O-048.

### SC-111: Third strip would be a sliver

- **Pieces:** 1 × Panel 24 × 11 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** everything is made, $12, 3 boards. Checks: no strip under 2; strips sum to 11.5 or more.
- **Catches:** Full strips plus a 0.5 in remainder, or declaring failure
- **Why:** Cut 11.5 > 11, so 3 strips, e.g. 5.5+4+2. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $8; 0.25 → $12; 1 → $12.
- **Status:** cost confirmed. Source: O-049, S-104, S-081.

### SC-112: Five strips, exactly the joint limit

- **Pieces:** 1 × Panel 24 × 17 × 0.75
- **Stock:** 1x4 (dimensional) 30 × 3.5 × 0.75, $3
- **Expected:** everything is made, $15, 5 boards. Checks: exactly 5 strips and 4 joints.
- **Catches:** Off by one between strips and joints
- **Why:** Cut 17.5 = 5x3.5. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-050, S-065, H-034, S-109.

### SC-113: Whole panel from one long board

- **Pieces:** 1 × Panel 24 × 16 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: 3 strips from the same board.
- **Catches:** Counting strips as boards bought
- **Why:** Cut 16.5=3x5.5; 3x24.5+0.25=73.75 &lt;= 96.
- **If joints use up wood:** $16.00 instead.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: O-051.

### SC-114: Panel wider by a hair needs a fourth strip and a second board

- **Pieces:** 1 × Panel 24 × 16.1 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: at least 4 strips.
- **Catches:** Rounding strip count down
- **Why:** 16.6 > 16.5. A board yields three 24.5 lengths (four need 98.375), at most 16.5 of width.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: O-052, S-262.

### SC-115: Panel glued although a single board is as long and wide enough

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9
- **Expected:** everything is made, $9, 1 board. Checks: Panel has zero joints.
- **Catches:** Gluing for no reason
- **Why:** Cut 10.5 fits solid in 11.25.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $9.
- **Status:** cost confirmed. Source: O-053, S-067, H-059.

### SC-116: Panels of two lengths fill boards together

- **Pieces:** 1 × A 40 × 10.5 × 0.75; 1 × B 24 × 21.5 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: each board holds one A strip and two B strips.
- **Catches:** Cutting strips for each panel separately
- **Why:** A: 2 strips of 40.5; B: 4 strips of 24.5. 40.5+24.5+24.5+0.25=89.75. Solving alone gives 1+2=3 boards. One board cannot hold 179 in of strips.
- **If joints use up wood:** $24.00 instead.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $24.
- **Status:** cost confirmed. Source: O-249, S-325.

### SC-117: Panels of two lengths, longer strips need a third board

- **Pieces:** 1 × A 40 × 10.5 × 0.75; 1 × B 30 × 21.5 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $24, 3 boards. Checks: no board holds more than 96 in including kerf.
- **Catches:** Counting strips without checking the length on each board
- **Why:** Strips 2x40.5 and 4x30.5 = 203 > 192, so 3 boards: 3x30.5, 30.5+40.5, 40.5.
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $24.
- **Status:** cost confirmed. Source: O-250.

### SC-118: Tabletop from identical boards

- **Pieces:** 1 × top 48 × 20 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $32, 4 boards. Checks: 4 boards, 3 joints.
- **Catches:** Basic glue-up
- **Why:** 48.5 long: only one per board length (97.125). 20.5/5.5 -> 4 strips; 1 per board along length, widths can't stack. So 4 boards $32.
- **At other cut margins:** 0 → $32; 0.25 → $32; 1 → $32.
- **Status:** cost confirmed. Source: S-062, S-258.

### SC-119: Two glue strips plus a solid piece just exceed one board

- **Pieces:** 1 × a 30 × 6 × 0.75; 1 × b 60 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $11, 2 boards. Checks: 2 boards.
- **Catches:** Ignores strip lengths when sharing a board
- **Why:** a: two 30.5 strips 3.5 wide: 61.125 + b 60.5 =121.75>96, so 2 boards.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → 1 of 2 not made, $5.5.
- **Status:** cost confirmed. Source: S-071.

### SC-120: Four short shelves glued, strips pooled

- **Pieces:** 4 × p 14 × 6 × 0.75
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $11, 2 boards. Checks: 2 boards, cost 11; all 4 shelves made.
- **Catches:** Rounds boards up per piece
- **Why:** 8 strips of 14.5: 6 per board (6x14.5+0.625=87.625), so 2 boards $11. One board cannot hold 4x6.5 = 26 width-inches of 14.5.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → $11.
- **Status:** cost confirmed. Source: S-264.

### SC-479: A glued panel still needs cut margin when its strips are full boards

- **Pieces:** 1 × Panel 24 × 11 × 0.75
- **Stock:** 1x6 short (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** everything is made, $12, 3 boards. Checks: three strips, two joints; strips total at least 11.5.
- **Catches:** Dropping cut margin on a panel because its strips match the board width
- **Why:** The panel is not the size of any board, so it needs 11.5. Two strips give 11.0, so a third is needed. Each board gives one strip length.
- **At other cut margins:** 0 → $8; 0.25 → $12; 1 → $12.
- **Status:** cost confirmed, added for the board-size rule. Source: R-004.

## Glue-ups from mixed widths

### SC-121: A 1x4 and a 1x6 beat every single width

- **Pieces:** 1 × Panel 90 × 8 × 0.75
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14
- **Expected:** everything is made, $13.5, 2 boards. Checks: strips from one 1x4 and one 1x6.
- **Catches:** Only same-width glue-ups
- **Why:** 3.5+5.5-0.125=8.875 covers 8.5. 13.50 against 14 (1x10), 16 (two 1x6), 16.50 (three 1x4).
- **At other cut margins:** 0 → $13.5; 0.25 → $13.5; 1 → $13.5.
- **Status:** cost confirmed. Source: F-050, S-268, H-036, S-076.

### SC-122: Three different widths in one panel

- **Pieces:** 1 × Panel 90 × 15.25 × 0.75
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 1 available; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11
- **Expected:** everything is made, $24.5, 3 boards. Checks: one strip each of 3.5, 5.5 and 7.25.
- **Catches:** Recipes with at most two widths
- **Why:** 16.25-0.25=16 covers 15.75. Others: 2x7.25+3.5=27.50; 5.5+3x3.5 reaches 15.625 only; 5x3.5=27.50.
- **At other cut margins:** 0 → $24.5; 0.25 → $24.5; 1 → $24.5.
- **Status:** cost confirmed. Source: F-051, O-062, S-077, H-037.

### SC-123: Two panels share one ripped board

- **Pieces:** 2 × Panel 40 × 14 × 0.75
- **Stock:** Board 10x48 (dimensional) 48 × 10 × 0.75, $12
- **Expected:** everything is made, $36, 3 boards. Checks: third board is ripped into one strip for each panel; every strip at least 2 wide.
- **Catches:** Using only full-width strips, never ripping a board into two narrower strips
- **Why:** Each panel: 10+4.75-0.125=14.625 covers 14.5. 4.75*2+0.125=9.625 fits 10. Needed width 29 is over 20, so 3 boards minimum.
- **At other cut margins:** 0 → $36; 0.25 → $36; 1 → $48.
- **Status:** cost confirmed. Source: F-052.

### SC-124: Two 60 inch wide tops from one sheet

- **Pieces:** 2 × Top 30 × 60 × 0.75, grain locked
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: each Top is a 48 strip plus a strip of about 12.75; both narrow strips share one row.
- **Catches:** Full-sheet-width strips double the sheets bought
- **Why:** Rows: 48, 48, and 12.75+12.75 side by side. 3*30.5+0.25=91.75. 48+12.75-0.125=60.625 covers 60.5.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Question:** Is edge gluing sheet goods wanted? The rules do not exclude it.
- **Status:** cost confirmed. Source: F-053.

### SC-125: Third piece glued from two offcuts

- **Pieces:** 3 × Shelf 44 × 6 × 0.75
- **Stock:** 1x12 4ft (dimensional) 48 × 11.25 × 0.75, $9.5
- **Expected:** everything is made, $19, 2 boards. Checks: 2 solid shelves, 1 glued from the two offcuts.
- **Catches:** Ignoring side offcuts as glue strips
- **Why:** Each board: 6.5 shelf leaves 4.625. Two offcuts give 9.125, over 6.5. Needed 19.5 wide is over 11.25, so 2 boards.
- **At other cut margins:** 0 → $19; 0.25 → $19; 1 → $19.
- **Status:** cost confirmed. Source: F-054, O-075, O-234.

### SC-126: Two panels from three boards with strips trimmed to stay legal

- **Pieces:** 2 × Panel 90 × 6 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $24, 3 boards. Checks: every strip at least 2 wide; third board ripped in two.
- **Catches:** Taking a full strip plus a sliver under the minimum, or buying a fourth board
- **Why:** Full 5.5 would need a 1.125 sliver (illegal). Use 4.4+2.25-0.125=6.525 for each; 2.25*2+0.125=4.625 on board 3. 13 wide needed is over 11.
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $24.
- **Status:** cost confirmed. Source: F-055.

### SC-127: Offcut of a direct board completes another panel

- **Pieces:** 1 × A 90 × 7 × 0.75, no glue; 1 × B 90 × 8 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $15
- **Expected:** everything is made, $23, 2 boards. Checks: 1x12 gives A and a strip for B; B = 1x6 + that strip.
- **Catches:** Not using a wide board for both a solid piece and a glue strip
- **Why:** 11.25-7.5-0.125=3.625. 5.5+3.625-0.125=9 covers 8.5. 15+8=23. 16 wide is needed, over 11.25 and over 2x5.5, so no cheaper pair.
- **At other cut margins:** 0 → $23; 0.25 → $23; 1 → $30.
- **Status:** cost confirmed. Source: F-056, O-065, S-084, S-266.

### SC-128: Three narrow boards beat wide plus narrow

- **Pieces:** 1 × A 90 × 7 × 0.75; 1 × B 90 × 8 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $24, 3 boards. Checks: one 1x6 is ripped into a strip for A and a strip for B.
- **Catches:** Not ripping a narrow board into strips for two different panels
- **Why:** A=5.5+2.125-0.125=7.5; B=5.5+3.125-0.125=8.5; 2.125+3.125+0.125=5.375. 24 beats 18+8=26; two 1x6 are only 11 of 16 wide.
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $32.
- **Status:** cost confirmed. Source: F-057, S-265.

### SC-129: Strips from an 8ft and a 4ft board

- **Pieces:** 1 × Panel 40 × 15 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x6 4ft (dimensional) 48 × 5.5 × 0.75, $5
- **Expected:** everything is made, $13, 2 boards. Checks: 3 strips, two from the 8ft board and one from the 4ft.
- **Catches:** Requiring all strips from one stock length
- **Why:** 8ft gives 2 strips (81.125), 4ft gives 1. 8+5=13 against 15 and 16. 16.5-0.25 covers 15.5.
- **At other cut margins:** 0 → $13; 0.25 → $13; 1 → $13.
- **Status:** cost confirmed. Source: F-058, O-248.

### SC-130: Mixed widths miss by 0.05

- **Pieces:** 1 × Panel 24 × 10.3 × 0.75
- **Stock:** 1x8 (dimensional) 30 × 7.25 × 0.75, $7; 1x4 (dimensional) 30 × 3.5 × 0.75, $3
- **Expected:** everything is made, $12, 4 boards. Checks: strips sum to at least 10.8.
- **Catches:** Accepting a short sum of strips
- **Why:** 7.25+3.5=10.75 &lt; 10.8. Next: four 1x4=12; 1x8+two 1x4=13; two 1x8=14. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $9; 0.25 → $10; 1 → $12.
- **Status:** cost confirmed. Source: O-056.

### SC-131: Wide strip must be trimmed so the narrow one is legal

- **Pieces:** 1 × Panel 24 × 11 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $14, 2 boards. Checks: narrow strip at least 2; wide strip at most 9.5 if the sum is exactly 11.5.
- **Catches:** Using the full wide board plus an illegal sliver
- **Why:** Cut 11.5: 9.5+2 from wide+narrow = 14. Three narrow = 15, two wide = 18, two narrow give only 11. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $14.
- **Status:** cost confirmed. Source: O-057.

### SC-132: Mixing beats both pure plans across two panels

- **Pieces:** 2 × Panel 24 × 10.25 × 0.75
- **Stock:** 1x8 (dimensional) 30 × 7.25 × 0.75, $7, 1 available; 1x4 (dimensional) 30 × 3.5 × 0.75, $3
- **Expected:** everything is made, $22, 6 boards. Checks: only one 1x8 used; the two panels have different recipes.
- **Catches:** Choosing one recipe for every copy
- **Why:** One panel 7.25+3.5 (10), the other four 1x4 (12). Without the 1x8, 8x3=24. Total width 21.5: 1x8 + four 1x4=21.25, too little, so five are needed. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $22.
- **Status:** cost confirmed. Source: O-058.

### SC-133: Strips from different lengths of board

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6 40in (dimensional) 40 × 5.5 × 0.75, $6, 1 available; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5, 1 available
- **Expected:** everything is made, $11, 2 boards. Checks: one strip from each length, both cut to 24.5.
- **Catches:** Requiring all strips to come from the same stock length
- **Why:** 11.0 needs 5.5 from each board; each board gives one 24.5 length and only one of each exists.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-059, S-088.

### SC-134: Sheet offcut glued to solid lumber

- **Pieces:** 1 × Panel 24 × 10.25 × 0.75
- **Stock:** 1x8 (dimensional) 30 × 7.25 × 0.75, $7, 1 available; Ply strip (sheet) 30 × 3.5 × 0.75, $3, 1 available
- **Expected:** everything is made, $10, 2 boards. Checks: strips from two stock types.
- **Catches:** Inconsistent rule for mixing stock types in one panel
- **Why:** The only way: 7.25+3.5=10.75.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $10; 0.25 → $10; 1 → nothing can be made.
- **Question:** Nothing forbids gluing plywood to solid lumber, but few would want it. Should a panel mix stock types?
- **Status:** cost confirmed. Source: O-060, S-270.

### SC-135: Two wood species in one panel

- **Pieces:** 1 × Top 24 × 10.5 × 1
- **Stock:** Walnut (hardwood) 30 × 5.5 × 1, $12/bf, 1 available; Pine (dimensional) 30 × 5.5 × 1, $4, 1 available
- **Expected:** everything is made, $17.75, 2 boards. Checks: one walnut and one pine strip.
- **Catches:** Mixing hardwood and construction lumber without warning
- **Why:** Walnut 12*30*5.5/144=13.75, plus 4. Each is limited to 1, and 11.0 needs both.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $17.75; 0.25 → $17.75; 1 → nothing can be made.
- **Question:** The app has no species match. Should it refuse or warn when a panel mixes stocks?
- **Status:** cost confirmed. Source: O-061, F-059, S-269.

### SC-136: Two panels of different width swap offcuts

- **Pieces:** 1 × P9 24 × 8.5 × 0.75; 1 × P12 24 × 12 × 0.75
- **Stock:** 1x8 (dimensional) 30 × 7.25 × 0.75, $7; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5.2
- **Expected:** everything is made, $20.8, 4 boards. Checks: four 1x6 boards, three of them ripped in two; every strip at least 2 wide; strips from one board plus kerf stay within 5.5.
- **Catches:** Each panel solved with its own best recipe
- **Why:** Cuts 9.0 and 12.5. Rip three boards: 2.25+3.125, 3.375+2, 3.375+2. P9=2.25+3.375+3.375=9.0; P12=3.125+2+2+5.375=12.5. Cost 4x5.2=20.80. Needed width 21.5: every cheaper set is too narrow (2x 1x8 + 1x6 = 20.0 for 19.20; 1x8 + two 1x6 = 18.25). The obvious plan, 1x8 + three 1x6, costs 22.60. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **If joints use up wood:** $22.60 instead.
- **At other cut margins:** 0 → $20.8; 0.25 → $20.8; 1 → $22.6.
- **Status:** cost confirmed. Source: O-233.

### SC-137: Offcut pair misses by 0.05: buy one narrow board

- **Pieces:** 2 × Solid 24 × 7.9 × 0.75, no glue; 1 × Panel 24 × 5 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $23, 3 boards. Checks: Panel solid from a 1x6.
- **Catches:** Gluing offcuts that fall short
- **Why:** Solid 8.4 leaves 2.725; two give 5.45 &lt; 5.5. 18 for the Solids plus the cheapest board, 5. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $23.
- **Status:** cost confirmed. Source: O-235.

### SC-138: End offcut and side offcut in one panel

- **Pieces:** 1 × Long 66 × 5 × 0.75, no glue; 1 × Wide 24 × 8 × 0.75, no glue; 1 × Panel 24 × 7.5 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $9, 1 available; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $10, 1 available
- **Expected:** everything is made, $19, 2 boards. Checks: Panel joins the end of the 1x6 and the side of the 1x12.
- **Catches:** Pooling only one kind of offcut
- **Why:** 1x6: 66.5+0.125+24.5=91.125, full 5.5. 1x12: 11.25-8.5-0.125=2.625. 5.5+2.5=8.0. Both boards are needed and no others exist.
- **At other cut margins:** 0 → $19; 0.25 → $19; 1 → 1 of 3 not made, $19.
- **Status:** cost confirmed. Source: O-236.

### SC-139: 1x12 takes over when 2x1x6 is 0.01 short

- **Pieces:** 1 × p 90 × 10.51 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: one 1x12 or $18 equivalent.
- **Catches:** Rounding lets 11.0 cover 11.01
- **Why:** Need 11.01>11. Sets under 18 reaching it: none (1x10+1x2 illegal/short, 1x8+1x4=10.75).
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $18.5.
- **Status:** cost confirmed. Source: S-074.

### SC-140: Four 1x4 beat a 1x12 plus 1x4

- **Pieces:** 1 × p 90 × 12 × 0.75
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $22, 4 boards. Checks: four 1x4, 3 joints.
- **Catches:** Prefers fewer boards over cost
- **Why:** Need 12.5. 4x3.5=14, $22. 11.25+3.5=14.75, $23.50. 3x3.5=10.5 short.
- **At other cut margins:** 0 → $22; 0.25 → $22; 1 → $22.
- **Status:** cost confirmed. Source: S-083, S-275.

### SC-141: Scraps of unequal width glued

- **Pieces:** 1 × p 30 × 11 × 0.75
- **Stock:** s1 (dimensional) 31 × 6 × 0.75, $0, 1 available, 1 owned; s2 (dimensional) 31 × 3.5 × 0.75, $0, 1 available, 1 owned; s3 (dimensional) 31 × 2 × 0.75, $0, 1 available, 1 owned; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $0, 3 boards. Checks: uses the three scraps.
- **Catches:** Only purchasable stock considered for recipes
- **Why:** Need 11.5: 6+3.5+2=11.5 exactly.
- **If joints use up wood:** $18.00 instead.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $18.
- **Status:** cost confirmed. Source: S-085, F-105, S-170.

### SC-142: Five distinct scrap widths

- **Pieces:** 1 × p 30 × 16 × 0.75
- **Stock:** a (dimensional) 31 × 2 × 0.75, $0, 1 available, 1 owned; b (dimensional) 31 × 2.5 × 0.75, $0, 1 available, 1 owned; c (dimensional) 31 × 3 × 0.75, $0, 1 available, 1 owned; d (dimensional) 31 × 4 × 0.75, $0, 1 available, 1 owned; e (dimensional) 31 × 5 × 0.75, $0, 1 available, 1 owned
- **Expected:** everything is made, $0, 5 boards. Checks: uses all five, 4 joints.
- **Catches:** Recipe enumeration capped too low
- **Why:** 2+2.5+3+4+5=16.5 exactly.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-086.

### SC-143: Six scraps would be needed

- **Pieces:** 1 × p 30 × 16 × 0.75
- **Stock:** a (dimensional) 31 × 2 × 0.75, $0, 1 available, 1 owned; b (dimensional) 31 × 2.25 × 0.75, $0, 1 available, 1 owned; c (dimensional) 31 × 2.5 × 0.75, $0, 1 available, 1 owned; d (dimensional) 31 × 3 × 0.75, $0, 1 available, 1 owned; e (dimensional) 31 × 3.25 × 0.75, $0, 1 available, 1 owned; f (dimensional) 31 × 3.5 × 0.75, $0, 1 available, 1 owned
- **Expected:** nothing can be made, 0 boards. Checks: unassigned.
- **Catches:** Exceeds joint limit using scraps
- **Why:** Best five: 3.5+3.25+3+2.5+2.25=14.5&lt;16.5 so not possible.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-087.

### SC-144: Scrap cannot be used twice in one panel

- **Pieces:** 1 × p 30 × 10 × 0.75
- **Stock:** scrap (dimensional) 31 × 6 × 0.75, $0, 1 available, 1 owned
- **Expected:** nothing can be made, 0 boards. Checks: unassigned.
- **Catches:** Same physical board reused beyond quantity
- **Why:** 6&lt;10.5; only one strip position.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-272.

### SC-145: Two identical scraps as separate rows

- **Pieces:** 2 × p 30 × 11 × 0.75
- **Stock:** scrap (dimensional) 31 × 6 × 0.75, $0, 1 available, 1 owned; scrap (dimensional) 31 × 6 × 0.75, $0, 1 available, 1 owned
- **Expected:** only part can be made, $0, 2 boards. Checks: one panel made, one unassigned.
- **Catches:** Duplicate rows merged or double counted
- **Why:** 11.5: 6+6=12 uses both.
- **At other cut margins:** 0 → 1 of 2 not made, $0; 0.25 → 1 of 2 not made, $0; 1 → 1 of 2 not made, $0.
- **Status:** cost confirmed. Source: S-273.

### SC-146: Three narrow strips per panel beat using the one wider board

- **Pieces:** 2 × p 40 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 1 available; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 3 available
- **Expected:** everything is made, $16.5, 3 boards. Checks: both panels made from three 1x4; 1x6 unused.
- **Catches:** Reaches for the wider board first and overpays or runs out
- **Why:** Need 9.5 per 40.5 panel; each board gives two 40.5 lengths. Three 1x4 give six 3.5 strips = 10.5 per panel for 16.50. Using the 1x6 costs at least 19.
- **At other cut margins:** 0 → $13.5; 0.25 → $16.5; 1 → $16.5.
- **Status:** cost confirmed. Source: S-326.

## Gluing versus one wide board

### SC-147: Two narrow boards just cheaper than a wide one

- **Pieces:** 1 × Top 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $16, 2 boards. Checks: cheapest option is the glue-up at 16; an option without glue at 18 is also shown.
- **Catches:** Preferring solid wood in the cheapest option
- **Why:** 5.5*2-0.125=10.875 covers 9.5. 16 against 18.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-060, O-063, S-091, S-093, S-073, H-038.

### SC-148: Wide board one cent cheaper than gluing

- **Pieces:** 1 × Top 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $15.99
- **Expected:** everything is made, $15.99, 1 board. Checks: solid board is the first option.
- **Catches:** Preferring glue once it was enumerated
- **Why:** 15.99 &lt; 16.
- **At other cut margins:** 0 → $15.99; 0.25 → $15.99; 1 → $15.99.
- **Status:** cost confirmed. Source: F-061, O-064, S-090, S-263.

### SC-149: One wide board ripped replaces two narrow boards

- **Pieces:** 2 × Rail 90 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $15
- **Expected:** everything is made, $15, 1 board. Checks: one 1x12 ripped in two.
- **Catches:** Never ripping wide stock for narrow pieces
- **Why:** 5.5*2+0.125=11.125. 15 &lt; 16.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $23.
- **Status:** cost confirmed. Source: F-062, O-257.

### SC-150: Glue forbidden, so the expensive board is right

- **Pieces:** 1 × Top 90 × 9 × 0.75, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: no glue-up in any option.
- **Catches:** Ignoring canGlueWidth=false
- **Why:** Only the 1x12 is at least 9.5 wide.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: F-063, S-002, H-039.

### SC-151: Identical pieces made by different methods

- **Pieces:** 3 × Top 45 × 10 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 1 available; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $26, 2 boards. Checks: 2 tops solid from the 1x12, 1 top glued from the 1x6.
- **Catches:** Forcing one method for all copies of a piece
- **Why:** 1x12 holds 2 (91.125). The 1x6 gives 2 strips, one top (10.875 covers 10.5). 18+8=26 against 36.
- **At other cut margins:** 0 → $26; 0.25 → $26; 1 → $26.
- **Status:** cost confirmed. Source: F-064.

### SC-152: Cheap narrow board: glue wins by reusing length

- **Pieces:** 1 × Top 45 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $8, 1 board. Checks: 2 strips from one 1x6.
- **Catches:** Costing a glue-up as one board per strip
- **Why:** Both 45.5 strips fit one 1x6 (91.125). 8 is the cheapest single board.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-065, S-261, S-267, H-040.

### SC-153: Extra shelf makes the wide board the better buy

- **Pieces:** 1 × Top 60 × 9 × 0.75; 1 × Shelf 30 × 9 × 0.75
- **Stock:** 1x6 6ft (dimensional) 72 × 5.5 × 0.75, $7; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: one 1x12 makes both.
- **Catches:** Deciding glue or solid per piece instead of for the whole project
- **Why:** 1x12: 60.5+0.125+30.5=91.125. 1x6 6ft: Top needs 2 boards (14), Shelf strips (30.5) do not fit the 11 inch rests, so 1 more = 21. Top alone would be 14.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: F-066.

### SC-154: Same pair, slightly smaller panel flips to all narrow

- **Pieces:** 1 × Solid 24 × 8 × 0.75; 1 × Panel 24 × 7.25 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $12; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $15, 3 boards. Checks: three 1x6, one of them ripped for both parts.
- **Catches:** Keeping the wide board after it stops being best
- **Why:** Cuts 8.5=5.5+3 and 7.75=5.5+2.25; 3+2.25+0.125=5.375 &lt;= 5.5. 15 &lt; 17. Two boards at 10 or one at 12 are too narrow in total (16.25). A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **If joints use up wood:** $17.00 instead.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $20.
- **Status:** cost confirmed. Source: O-066.

### SC-155: Same pair, first part may not be glued

- **Pieces:** 1 × Solid 24 × 8 × 0.75, no glue; 1 × Panel 24 × 7.25 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $12; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $17, 2 boards. Checks: Solid has no joint; Panel is glued from the wide offcut and a 1x6.
- **Catches:** Applying the no-glue flag too broadly or not at all
- **Why:** Solid needs the wide board (12). Panel 7.75=5.5+2.25, offcut is 2.625. 12 alone is too little, next is 17. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $17; 0.25 → $17; 1 → $22.
- **Status:** cost confirmed. Source: O-067.

### SC-156: Ripping a wide board into rails beats narrow boards

- **Pieces:** 3 × Rail 24 × 3 × 0.75, no glue
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9; 1x4 (dimensional) 30 × 3.5 × 0.75, $4
- **Expected:** everything is made, $9, 1 board. Checks: 3 rails ripped from one 1x12.
- **Catches:** Matching board width to piece width
- **Why:** 3x3.5+0.25=10.75 &lt;= 11.25. Three 1x4 = 12; 1 or 2 narrow (4, 8) make too few.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $18.
- **Status:** cost confirmed. Source: O-068.

### SC-157: Fourth rail: add a narrow board, not a second wide one

- **Pieces:** 4 × Rail 24 × 3 × 0.75, no glue
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9; 1x4 (dimensional) 30 × 3.5 × 0.75, $4
- **Expected:** everything is made, $13, 2 boards. Checks: one 1x12 and one 1x4.
- **Catches:** Buying a second wide board for the remainder
- **Why:** Wide holds 3 (4 need 14.375). 9+4=13; 4 narrow=16; 2 wide=18.
- **At other cut margins:** 0 → $13; 0.25 → $13; 1 → $18.
- **Status:** cost confirmed. Source: O-069.

### SC-158: Rails: wide price at the tipping point

- **Pieces:** 3 × Rail 24 × 3 × 0.75, no glue
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $12.01; 1x4 (dimensional) 30 × 3.5 × 0.75, $4
- **Expected:** everything is made, $12, 3 boards. Checks: three 1x4 in the cheapest option; fewer-boards option: one 1x12 at 12.01.
- **Catches:** Wrong comparison near the crossover
- **Why:** 3x4=12 &lt; 12.01.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → $24.02.
- **Status:** cost confirmed. Source: O-070.

### SC-159: Lumber glue-up, wide board and sheet compared; lumber wins

- **Pieces:** 1 × Top 24 × 24 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $11; Half ply (sheet) 48 × 48 × 0.75, $30
- **Expected:** everything is made, $20, 5 boards. Checks: five 1x6 strips.
- **Catches:** Leaving one stock type out of the comparison
- **Why:** Cut 24.5. Narrow: 5 strips (4 give 22) = 20. Wide: 3 = 33. Wide+narrow: 2W+1N=26, 1W+3N=23 (4 strips, 27.75). Sheet 30. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $20; 0.25 → $20; 1 → $20.
- **Status:** cost confirmed. Source: O-071, S-097.

### SC-160: Same top, cheaper sheet wins

- **Pieces:** 1 × Top 24 × 24 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $11; Half ply (sheet) 48 × 48 × 0.75, $19.5
- **Expected:** everything is made, $19.5, 1 board. Checks: solid sheet part, no joints.
- **Catches:** Preferring lumber for panels
- **Why:** 19.5 &lt; 20, the best lumber plan. Cheaper sets (up to 4 narrow, or 1 wide + 2 narrow = 22.25 wide) are too narrow.
- **At other cut margins:** 0 → $19.5; 0.25 → $19.5; 1 → $19.5.
- **Status:** cost confirmed. Source: O-072.

### SC-161: Top needs six narrow strips, so joint limit pushes to a mix

- **Pieces:** 1 × Top 24 × 28 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $11
- **Expected:** everything is made, $27, 5 boards. Checks: at most 5 strips; one 1x12 and four 1x6.
- **Catches:** Ignoring the joint limit when it is the cheaper plan
- **Why:** Cut 28.5. Six narrow = 24 but 5 joints. With 5 strips: 5N=27.5 too narrow; 1W+4N=33.25 = 27; 1W+3N=27.75 too narrow; 2W+1N=28 too narrow; 2W+2N=30. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $26; 0.25 → $27; 1 → $27.
- **Status:** cost confirmed. Source: O-073.

### SC-162: Same top with five joints allowed

- **Pieces:** 1 × Top 24 × 28 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $11
- **Settings:** maximum joints 5
- **Expected:** everything is made, $24, 6 boards. Checks: 6 strips, 5 joints.
- **Catches:** Limit not read from settings
- **Why:** 6x5.5=33 >= 28.5 costs 24. Cheaper sets: 5N=27.5, 1W+3N=27.75 (23), 2W=22.5: all too narrow.
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $24.
- **Status:** cost confirmed. Source: O-074.

### SC-163: Length offcut of a long board becomes a glue strip

- **Pieces:** 1 × Long 30 × 5 × 0.75, no glue; 1 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6x5 (dimensional) 60 × 5.5 × 0.75, $8; 1x6 short (dimensional) 28 × 5.5 × 0.75, $4
- **Expected:** everything is made, $12, 2 boards. Checks: one Panel strip comes from the end of the 60 in board.
- **Catches:** Reusing side offcuts but not end offcuts
- **Why:** 60 in board: 30.5+0.125+24.5=55.125. Second strip from the 28 in board. Long needs the 60 in board (8); alone it lacks a third section (79.75).
- **If joints use up wood:** $16.00 instead.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → 1 of 2 not made, $12.
- **Status:** cost confirmed. Source: O-076.

### SC-164: Two long narrow boards versus one wide, by yield

- **Pieces:** 3 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $10; 1x12x8 (dimensional) 96 × 11.25 × 0.75, $19
- **Expected:** everything is made, $19, 1 board. Checks: all 3 panels solid from one 1x12x8.
- **Catches:** Comparing price per board instead of price per panel
- **Why:** 1x12x8 holds 3 (73.75) at 19. 1x6x8 gives 3 strips each, 6 needed, 2 boards=20; one (10) gives half.
- **At other cut margins:** 0 → $19; 0.25 → $19; 1 → $29.
- **Status:** cost confirmed. Source: O-077, S-096.

### SC-165: Same yields, fourth panel changes the winner

- **Pieces:** 4 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $10; 1x12x8 (dimensional) 96 × 11.25 × 0.75, $19
- **Expected:** everything is made, $29, 2 boards. Checks: one 1x12x8 and one 1x6x8.
- **Catches:** Extending a good plan past its capacity
- **Why:** Width needed 4x11=44. 1x12x8 makes 3, 1x6x8 makes 1 (2 strips): 29. Three 1x6x8=30 (9 strips). Cheaper: 20 gives 33 of width, 19 gives 33.75.
- **At other cut margins:** 0 → $29; 0.25 → $29; 1 → $29.
- **Status:** cost confirmed. Source: O-078.

### SC-166: Cost of gluing is not priced

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4.49; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9
- **Expected:** everything is made, $8.98, 2 boards. Checks: cheapest option is the glued one; a no-glue option at 9 is also offered.
- **Catches:** Hidden glue penalty
- **Why:** 2x4.49=8.98 &lt; 9 by 2 cents.
- **At other cut margins:** 0 → $8.98; 0.25 → $8.98; 1 → $8.98.
- **Question:** Is a 2 cent saving worth a glue-up? By the rule cheapest wins, but should labour count?
- **Status:** cost confirmed. Source: O-079.

### SC-167: Free-grain version fits solid by turning

- **Pieces:** 1 × Panel 10 × 20 × 0.75
- **Stock:** 1x12x3 (dimensional) 23 × 11 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: preferably one solid turned part, zero joints.
- **Catches:** Gluing when a turned solid cut exists
- **Why:** 20.5 along, 10.5 across.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Question:** On equal cost and board count, should solid win over glued?
- **Status:** cost confirmed. Source: O-242.

### SC-168: Panel from two lengths of one wide board, offcut makes a second part

- **Pieces:** 1 × Panel 24 × 14 × 0.75; 1 × Part 24 × 7 × 0.75, no glue
- **Stock:** 1x12x4 (dimensional) 50 × 11.25 × 0.75, $15; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $8
- **Expected:** everything is made, $15, 1 board. Checks: Panel and Part all from the 50 in board.
- **Catches:** Buying a second wide board for a 3 in strip
- **Why:** Two 24.5 lengths (49.125). First gives 11.25, second 3.25 + kerf + 7.5 = 10.875. Panel 14.5=11.25+3.25. One 30 in board (8) has 11.25 of the 22 needed; two cost 16.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $24.
- **Status:** cost confirmed. Source: O-251.

### SC-169: Side strip and end piece of one board build the panel

- **Pieces:** 1 × Solid 60 × 8 × 0.75, no glue; 1 × Panel 24 × 15 × 0.75
- **Stock:** 1x12x8 (dimensional) 96 × 11.25 × 0.75, $20; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $20, 1 board. Checks: Panel has 3 strips: one from the end, two from the strip beside Solid.
- **Catches:** Using only one leftover rectangle after the solid part
- **Why:** Solid 60.5x8.5. End left 35.375x11.25; side left 60.5x2.625 gives two 24.5 lengths. 10.5+2.5+2.5=15.5. Solid needs the 1x12x8, so 20 is the minimum.
- **At other cut margins:** 0 → $20; 0.25 → $20; 1 → $25.
- **Status:** cost confirmed. Source: O-252.

### SC-170: Side strip and end piece just too small

- **Pieces:** 1 × Solid 60 × 8 × 0.75, no glue; 1 × Panel 24 × 16.1 × 0.75
- **Stock:** 1x12x8 (dimensional) 96 × 11.25 × 0.75, $20; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $25, 2 boards. Checks: one 1x6 added for a strip.
- **Catches:** Overcounting leftover width
- **Why:** Cut 16.6. Leftovers give at most 11.25+2.625+2.625=16.5; a 2.625 rip along the full board gives 8.5+3x2.625=16.375. Cheapest extra board is 5.
- **At other cut margins:** 0 → $20; 0.25 → $20; 1 → $25.
- **Status:** cost confirmed. Source: O-253.

### SC-171: Best for one piece is not best for project

- **Pieces:** 1 × p 90 × 10 × 0.75; 1 × rail 90 × 4 × 0.75, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $24, 3 boards. Checks: total 24 or less.
- **Catches:** Per-piece greedy recipe choice
- **Why:** Rail needs 4.5. 1x12 holds p(10.5) only with 0.625 left. Options: 1x12+1x6 = $26; three 1x6 = $24 (2 for p, 1 for rail).
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $24.
- **Status:** cost confirmed. Source: S-094.

### SC-172: Two 1x6 beat ripping one 1x12 for two narrow parts

- **Pieces:** 1 × a 90 × 5 × 0.75, no glue; 1 × b 90 × 4.75 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: two 1x6 at $16, not 1x12 $18.
- **Catches:** Buys separate boards instead of ripping one wide
- **Why:** a 5.5, b 5.25: 10.875 fits one 1x12 $18; two 1x6 $16.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $36.
- **Status:** cost confirmed. Source: S-095.

## Glue limits

### SC-173: A 1x2 is too narrow to be a strip

- **Pieces:** 1 × Shelf 90 × 6 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: no 1.5 wide strip used.
- **Catches:** Using strips under 2 inches because they are cheap
- **Why:** 1x6+1x2=11 would cover 6.5 but 1.5 &lt; 2. Next is two 1x6.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-067, S-078, O-085, S-079.

### SC-174: Lower minimum makes the 1x2 legal

- **Pieces:** 1 × Shelf 90 × 6 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** minimum strip 1.5
- **Expected:** everything is made, $11, 2 boards. Checks: strips 5.5 and 1.5.
- **Catches:** Hard-coded 2 inch minimum
- **Why:** 5.5+1.5-0.125=6.875 covers 6.5. 11 &lt; 15 (five 1x2, 7.0 wide) and &lt; 16.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → $11.
- **Status:** cost confirmed. Source: F-068, S-080, O-086, S-243.

### SC-175: Strip exactly at the minimum width

- **Pieces:** 1 × Shelf 90 × 5 × 0.75
- **Stock:** Strip 2in (dimensional) 96 × 2 × 0.75, $2
- **Expected:** everything is made, $6, 3 boards. Checks: 3 strips of 2.0.
- **Catches:** Strict comparison at the limit
- **Why:** 3*2-0.25=5.75 covers 5.5; two give 4.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → $6.
- **Status:** cost confirmed. Source: F-069, O-087, H-074.

### SC-176: Zero joints means no glue-ups

- **Pieces:** 1 × Panel 30 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** maximum joints 0
- **Expected:** nothing can be made, 0 boards. Checks: Panel is unassigned.
- **Catches:** Reading 0 as unset and using 4
- **Why:** 14.5 needs 3 strips; no joints allowed.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-070, O-084, S-101, H-031.

### SC-177: One joint forces wider boards

- **Pieces:** 1 × Panel 90 × 13.5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $14
- **Settings:** maximum joints 1
- **Expected:** everything is made, $28, 2 boards. Checks: exactly 1 joint; two 1x8.
- **Catches:** Ignoring a lowered joint limit
- **Why:** 2*7.25-0.125=14.375 covers 14. 7.25+5.5=12.75 does not. Three 1x6 would be 24 but need 2 joints.
- **At other cut margins:** 0 → $28; 0.25 → $28; 1 → $28.
- **Status:** cost confirmed. Source: F-071, S-099, O-212.

### SC-178: More joints allowed make a six-strip panel possible

- **Pieces:** 1 × Panel 18 × 27.25 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** maximum joints 8
- **Expected:** everything is made, $16, 2 boards. Checks: 6 strips.
- **Catches:** Hard cap of 5 strips
- **Why:** 6*5.5-0.625=32.375 covers 27.75. Five 18.5 strips per board (93), so 2 boards.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-072, S-100.

### SC-179: Cheapest recipe hidden behind many two-board recipes

- **Pieces:** 1 × Panel 90 × 11.5 × 0.75
- **Stock:** Cheap 3.5 (dimensional) 96 × 3.5 × 0.75, $2; Board 5.5 (dimensional) 96 × 5.5 × 0.75, $20; Board 6 (dimensional) 96 × 6 × 0.75, $21; Board 6.5 (dimensional) 96 × 6.5 × 0.75, $22; Board 7.25 (dimensional) 96 × 7.25 × 0.75, $23; Board 7.5 (dimensional) 96 × 7.5 × 0.75, $24; Board 8 (dimensional) 96 × 8 × 0.75, $25; Board 8.5 (dimensional) 96 × 8.5 × 0.75, $26; Board 9 (dimensional) 96 × 9 × 0.75, $27; Board 9.25 (dimensional) 96 × 9.25 × 0.75, $28; Board 10 (dimensional) 96 × 10 × 0.75, $29; Board 11.25 (dimensional) 96 × 11.25 × 0.75, $30
- **Expected:** everything is made, $8, 4 boards. Checks: 4 strips from four Cheap 3.5 boards.
- **Catches:** A cap on the number of recipes drops the four-strip one that is far cheaper
- **Why:** 4*3.5-0.375=13.625 covers 12; three give 10.25. 4*2=8. Any other board costs 20 or more.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-073.

### SC-180: Strip minimum above every narrow board

- **Pieces:** 1 × Panel 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Settings:** minimum strip 6
- **Expected:** everything is made, $18, 1 board. Checks: no glue-up with 5.5 strips.
- **Catches:** Minimum compared with the panel instead of the strip
- **Why:** Strips must be 6 or more, so 1x6 is out. One 1x12 is 11.25 wide, solid.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: F-074, S-102.

### SC-181: One strip more than allowed

- **Pieces:** 1 × Panel 24 × 17.01 × 0.75
- **Stock:** 1x4 (dimensional) 30 × 3.5 × 0.75, $3
- **Expected:** nothing can be made, $0, 0 boards. Checks: Panel unassigned.
- **Catches:** Exceeding the joint limit quietly
- **Why:** 17.51 > 5x3.5=17.5.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-081, S-110.

### SC-182: Same panel with one more joint allowed

- **Pieces:** 1 × Panel 24 × 17.01 × 0.75
- **Stock:** 1x4 (dimensional) 30 × 3.5 × 0.75, $3
- **Settings:** maximum joints 5
- **Expected:** everything is made, $18, 6 boards. Checks: 6 strips, each at least 2.
- **Catches:** maxGlueJoints setting ignored
- **Why:** 6 strips, 1 per board. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $18.
- **Status:** cost confirmed. Source: O-082, H-033.

### SC-183: Zero joints means no gluing

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9
- **Settings:** maximum joints 0
- **Expected:** everything is made, $9, 1 board. Checks: zero joints in every option.
- **Catches:** Zero treated as default 4
- **Why:** Two narrow (8) need a joint.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $9.
- **Status:** cost confirmed. Source: O-083.

### SC-184: Offcut exactly at the minimum strip width

- **Pieces:** 1 × A 24 × 8.625 × 0.75, no glue; 1 × B 24 × 7 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $10; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $15, 2 boards. Checks: B uses a 2.0 in strip from the 1x12.
- **Catches:** Losing a legal 2.0 in offcut
- **Why:** A 9.125; 11.25-9.125-0.125=2.0. B 7.5=5.5+2.0. A needs the wide board (10), which alone is too narrow for both (16.625). A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **If joints use up wood:** $20.00 instead.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $20.
- **Status:** cost confirmed. Source: O-088, F-180, O-214.

### SC-185: Offcut just under the minimum strip width

- **Pieces:** 1 × A 24 × 8.7 × 0.75, no glue; 1 × B 24 × 7 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $10; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $20. Checks: no strip under 2; B does not use the offcut beside A.
- **Catches:** Gluing a 1.925 in strip
- **Why:** A 9.2 leaves 1.925 &lt; 2. Then B needs 7.5 from new stock: one 1x12 or two 1x6, both 10. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $20.
- **Status:** cost confirmed. Source: O-089, F-181.

### SC-186: Narrow panel whose two legal strips are wider than needed

- **Pieces:** 1 × Rail 24 × 3 × 0.75
- **Stock:** Strip (dimensional) 30 × 3.25 × 0.75, $2
- **Expected:** everything is made, $4, 2 boards. Checks: no strip narrower than 2 is used; the glued blank is at least 3.5 wide before trimming.
- **Catches:** Two 1.75 in strips glued
- **Why:** Cut width 3.5 is over the 3.25 board, and 3.0 is not the board width. Two 2.0 strips make 4.0, trimmed to 3.5. One board gives only one 2.0 strip, so 2 boards at $2.
- **At other cut margins:** 0 → $2; 0.25 → $2; 1 → $4.
- **Question:** May strips be glued oversize (4.0) and trimmed to 3.5? If yes the answer is 2 boards at 4 dollars.
- **Status:** cost confirmed, corrected during the merge, updated for the board-size rule. Source: O-091, H-026, H-075.

### SC-187: Large minimum strip rules out the cheap mix

- **Pieces:** 1 × Panel 24 × 10.25 × 0.75
- **Stock:** 1x8 (dimensional) 30 × 7.25 × 0.75, $7; 1x4 (dimensional) 30 × 3.5 × 0.75, $3
- **Settings:** minimum strip 4
- **Expected:** everything is made, $14, 2 boards. Checks: two strips from 1x8, each at least 4.
- **Catches:** Minimum strip checked only on uniform glue-ups
- **Why:** With minimum 4 the 1x4 is unusable. 10.75 from two 1x8 = 14.
- **At other cut margins:** 0 → $14; 0.25 → $14; 1 → $14.
- **Status:** cost confirmed. Source: O-092.

### SC-188: Joint limit counts per panel, not per job

- **Pieces:** 3 × Panel 24 × 17 × 0.75
- **Stock:** 1x4 (dimensional) 30 × 3.5 × 0.75, $3
- **Expected:** everything is made, $45, 15 boards. Checks: each panel has 5 strips.
- **Catches:** Spending the joint limit across all panels
- **Why:** Each panel needs exactly 5 full boards. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-093.

### SC-189: Max joints 1 allows only two strips

- **Pieces:** 1 × p 30 × 12 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** maximum joints 1
- **Expected:** nothing can be made, 0 boards. Checks: unassigned.
- **Catches:** Custom maxGlueJoints ignored
- **Why:** Need 12.5; two strips give 11.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-098, H-035.

### SC-190: Min strip width 4 must not block narrow solid parts

- **Pieces:** 1 × a 30 × 2 × 0.75, no glue; 1 × b 30 × 2 × 0.75
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** minimum strip 4
- **Expected:** everything is made, $5.5, 1 board. Checks: both from one board, no glue.
- **Catches:** Min strip applied to solid parts
- **Why:** Neither part is a glue strip. 30.5+0.125+30.5=61.125 on one 1x4.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → $5.5.
- **Status:** cost confirmed. Source: S-103.

### SC-191: Strip exactly min width

- **Pieces:** 1 × p 90 × 9.25 × 0.75
- **Stock:** a (dimensional) 96 × 7.75 × 0.75, $5, 1 available; b (dimensional) 96 × 2 × 0.75, $2, 1 available; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $7, 2 boards. Checks: uses the 2.0 strip.
- **Catches:** Strict greater-than on min strip
- **Why:** 7.75+2=9.75 = 9.25+0.5.
- **If joints use up wood:** $18.00 instead.
- **At other cut margins:** 0 → $7; 0.25 → $7; 1 → $18.
- **Status:** cost confirmed. Source: S-105.

### SC-192: Strip just under min width

- **Pieces:** 1 × p 90 × 9.24 × 0.75
- **Stock:** a (dimensional) 96 × 7.75 × 0.75, $5, 1 available; b (dimensional) 96 × 1.99 × 0.75, $2, 1 available; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: 1.99 strip unused.
- **Catches:** Rounding admits 1.99
- **Why:** 1.99&lt;2; 1x12 solid.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: S-106.

### SC-193: Min strip zero

- **Pieces:** 1 × p 90 × 6 × 0.75
- **Stock:** a (dimensional) 96 × 5.5 × 0.75, $5; b (dimensional) 96 × 1 × 0.75, $1
- **Settings:** minimum strip 0
- **Expected:** everything is made, $6, 2 boards. Checks: 5.5+1 glued.
- **Catches:** Zero min strip breaks enumeration
- **Why:** Need 6.5; 5.5+1=6.5 $6; 7x1 needs 6 joints.
- **If joints use up wood:** $7.00 instead.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → $7.
- **Status:** cost confirmed. Source: S-107, O-215, H-024.

### SC-194: Min strip larger than every board

- **Pieces:** 1 × p 30 × 10 × 0.75; 1 × q 30 × 3 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** minimum strip 12
- **Expected:** only part can be made, $8, 1 board. Checks: p unassigned; q made solid.
- **Catches:** Crash when no strip qualifies
- **Why:** No strip >=12.
- **At other cut margins:** 0 → 1 of 2 not made, $8; 0.25 → 1 of 2 not made, $8; 1 → 1 of 2 not made, $8.
- **Status:** cost confirmed. Source: S-108.

### SC-195: Max joints 2 turns four narrow boards into two wide

- **Pieces:** 1 × p 90 × 11.5 × 0.75
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** maximum joints 2
- **Expected:** everything is made, $23.5, 2 boards. Checks: at most 2 joints.
- **Catches:** Joint cap ignored when cheaper
- **Why:** Cut width 12. Four 1x4 would need 3 joints. 1x12 plus 1x4 gives 14.75 for $23.50; two 1x12 cost $36. The part is 11.5 wide so it does not match the 1x12 itself.
- **At other cut margins:** 0 → $23.5; 0.25 → $23.5; 1 → $23.5.
- **Status:** cost confirmed, updated for the board-size rule. Source: S-276.

## Hardwood pricing

### SC-196: Hardwood is charged by the board-foot

- **Pieces:** 1 × Rail 90 × 5 × 1
- **Stock:** Oak 4/4 (hardwood) 96 × 6 × 1, $8/bf
- **Expected:** everything is made, $32, 1 board. Checks: cost is 32, not 8.
- **Catches:** Using the price as a per-board price
- **Why:** 96*6*1/144=4 bf at $8.
- **At other cut margins:** 0 → $32; 0.25 → $32; 1 → $32.
- **Status:** cost confirmed. Source: F-075, O-094, S-111, H-044, S-299.

### SC-197: Higher board-foot price but cheaper board

- **Pieces:** 1 × Rail 60 × 5 × 1
- **Stock:** Maple wide (hardwood) 96 × 8 × 1, $6/bf; Maple short (hardwood) 72 × 6 × 1, $9/bf
- **Expected:** everything is made, $27, 1 board. Checks: Maple short is bought.
- **Catches:** Comparing unit prices instead of board prices
- **Why:** 96*8/144*6=32; 72*6/144*9=27.
- **At other cut margins:** 0 → $27; 0.25 → $27; 1 → $27.
- **Status:** cost confirmed. Source: F-076, O-098, S-114, H-046, S-297, H-098.

### SC-198: Fractional board-feet on three boards

- **Pieces:** 3 × Slat 36 × 4 × 0.75
- **Stock:** Cherry (hardwood) 37 × 5.25 × 0.75, $7.35/bf
- **Expected:** everything is made, $22.31, 3 boards. Checks: total shown as 22.31.
- **Catches:** Rounding each board before adding, or rounding board-feet
- **Why:** 37*5.25*0.75/144=1.01171875 bf, $7.43613 each; times 3 = 22.3084. 36.5x4.5, one per board.
- **At other cut margins:** 0 → $22.31; 0.25 → $22.31; 1 → $22.31.
- **Question:** A yard may round each board (3*7.44=22.32). The rule gives no rounding step.
- **Status:** cost confirmed. Source: F-077, S-117, O-103.

### SC-199: Hardwood board against a fixed-price board

- **Pieces:** 1 × Rail 90 × 5 × 0.75
- **Stock:** Poplar hw (hardwood) 96 × 6 × 0.75, $5/bf; Poplar S4S (dimensional) 96 × 5.5 × 0.75, $14
- **Expected:** everything is made, $14, 1 board. Checks: Poplar S4S is bought.
- **Catches:** Comparing $4 per board-foot with $14 per board directly
- **Why:** 96*6*0.75/144=3 bf*5=15, more than 14, although 5 &lt; 14.
- **At other cut margins:** 0 → $14; 0.25 → $14; 1 → $15.
- **Status:** cost confirmed. Source: F-078, O-097, S-119.

### SC-200: Random-width boards joined into one panel

- **Pieces:** 1 × Panel 40 × 16 × 1
- **Stock:** Walnut 5 (hardwood) 48 × 5 × 1, $10/bf, 1 available; Walnut 6 (hardwood) 48 × 6 × 1, $10/bf, 1 available; Walnut 7 (hardwood) 48 × 7 × 1, $10/bf, 1 available
- **Expected:** everything is made, $60, 3 boards. Checks: all three boards used.
- **Catches:** Needing equal widths; costing only part of a board
- **Why:** 18-0.25=17.75 covers 16.5; any two reach 13. 48*18/144=6 bf*10.
- **At other cut margins:** 0 → $60; 0.25 → $60; 1 → $60.
- **Status:** cost confirmed. Source: F-079.

### SC-201: Thick stock doubles the board-feet

- **Pieces:** 4 × Leg 28 × 2 × 2
- **Stock:** Ash 8/4 (hardwood) 96 × 6 × 2, $5/bf
- **Expected:** everything is made, $40, 1 board. Checks: 4 legs on one board.
- **Catches:** Leaving thickness out of board-feet
- **Why:** 96*6*2/144=8 bf*5=40. Two columns of 2.5, up to 3 legs each (85.75).
- **At other cut margins:** 0 → $40; 0.25 → $40; 1 → $40.
- **Status:** cost confirmed. Source: F-080, O-095, S-112, S-113.

### SC-202: Long and short hardwood boards mixed

- **Pieces:** 5 × Rail 28 × 5 × 1
- **Stock:** Oak 96 (hardwood) 96 × 6 × 1, $8/bf; Oak 60 (hardwood) 60 × 6 × 1, $8/bf
- **Expected:** everything is made, $52, 2 boards. Checks: one of each length.
- **Catches:** Ignoring board length in hardwood cost
- **Why:** 96 holds 3 for 32; 60 holds 2 (57.125) for 20. 52 against 64 and 60.
- **At other cut margins:** 0 → $52; 0.25 → $52; 1 → $52.
- **Status:** cost confirmed. Source: F-081, S-116.

### SC-203: Three-quarter stock uses 0.75 in the formula

- **Pieces:** 1 × Part 24 × 4 × 0.75, no glue
- **Stock:** Oak 3/4 (hardwood) 96 × 6 × 0.75, $8/bf
- **Expected:** everything is made, $24, 1 board. Checks: 3 board feet.
- **Catches:** Rounding thickness up to 1
- **Why:** 96x6x0.75/144=3; 3x8=24.
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $24.
- **Question:** Lumber yards bill 3/4 surfaced stock as 4/4 (4 bf, 32 dollars). Should the app?
- **Status:** cost confirmed. Source: O-096, S-124.

### SC-204: Same board-foot price: wide board has less waste

- **Pieces:** 1 × Panel 24 × 10 × 1
- **Stock:** Narrow (hardwood) 30 × 5.5 × 1, $8/bf; Wide (hardwood) 30 × 10.5 × 1, $8/bf
- **Expected:** everything is made, $17.5, 1 board. Checks: solid panel.
- **Catches:** Assuming narrow hardwood is cheaper to glue
- **Why:** Wide 30x10.5/144=2.1875 bf = 17.50. Two narrow 2.2917 bf = 18.33.
- **At other cut margins:** 0 → $17.5; 0.25 → $17.5; 1 → $18.33.
- **Status:** cost confirmed. Source: O-099.

### SC-205: Narrow hardwood discount tips to gluing

- **Pieces:** 1 × Panel 24 × 10 × 1
- **Stock:** Narrow (hardwood) 30 × 5.5 × 1, $7.2/bf; Wide (hardwood) 30 × 10.5 × 1, $8/bf
- **Expected:** everything is made, $16.5, 2 boards. Checks: two narrow strips.
- **Catches:** Crossover by board feet computed wrongly
- **Why:** 2x(30x5.5/144)x7.2=16.50 &lt; 17.50.
- **At other cut margins:** 0 → $16.5; 0.25 → $16.5; 1 → $16.5.
- **Status:** cost confirmed. Source: O-100.

### SC-206: Random-width boards, limited to one each

- **Pieces:** 1 × Top 24 × 13 × 1
- **Stock:** W6 (hardwood) 30 × 6 × 1, $10/bf, 1 available; W7.5 (hardwood) 30 × 7.5 × 1, $10/bf, 1 available; W9 (hardwood) 30 × 9 × 1, $10/bf, 1 available
- **Expected:** everything is made, $28.125, 2 boards. Checks: 6 and 7.5 wide boards used.
- **Catches:** Treating different hardwood widths as one price
- **Why:** Cut 13.5=6+7.5 exactly: 30x13.5/144x10=28.125. Cost is proportional to width, so 13.5 is the least possible.
- **If joints use up wood:** $31.25 instead.
- **At other cut margins:** 0 → $28.13; 0.25 → $28.13; 1 → $31.25.
- **Status:** cost confirmed. Source: O-101, S-121.

### SC-207: Random widths, one hair wider

- **Pieces:** 1 × Top 24 × 13.1 × 1
- **Stock:** W6 (hardwood) 30 × 6 × 1, $10/bf, 1 available; W7.5 (hardwood) 30 × 7.5 × 1, $10/bf, 1 available; W9 (hardwood) 30 × 9 × 1, $10/bf, 1 available
- **Expected:** everything is made, $31.25, 2 boards. Checks: 6 and 9 wide boards used.
- **Catches:** Near-miss accepted on random widths
- **Why:** 13.6 > 13.5; next total width is 15 (6+9): 15x30/144x10=31.25.
- **At other cut margins:** 0 → $28.13; 0.25 → $28.13; 1 → $31.25.
- **Status:** cost confirmed. Source: O-102.

### SC-208: Hardwood against plywood for a cabinet side

- **Pieces:** 1 × Side 30 × 20 × 0.75
- **Stock:** Birch solid (hardwood) 36 × 7 × 0.75, $10/bf; Birch ply (sheet) 48 × 48 × 0.75, $42
- **Expected:** everything is made, $39.375, 3 boards. Checks: three solid strips.
- **Catches:** Mixing per-board-foot and per-sheet prices
- **Why:** Cut 20.5: 3x7=21. Each 36x7x0.75/144=1.3125 bf=13.125; three 39.375 &lt; 42.
- **At other cut margins:** 0 → $39.38; 0.25 → $39.38; 1 → $39.38.
- **Status:** cost confirmed. Source: O-104.

### SC-209: Wide hardwood carries a premium

- **Pieces:** 1 × Top 40 × 19 × 1
- **Stock:** Oak 5 (hardwood) 48 × 5 × 1, $6/bf; Oak 10 (hardwood) 48 × 10 × 1, $7/bf
- **Expected:** everything is made, $40, 4 boards. Checks: four 5 in strips.
- **Catches:** Flat price across hardwood widths
- **Why:** Cut 19.5. Oak 5: 1.6667 bf=10 each, 4 give 20 = 40. Oak 10: 23.33 each, two = 46.67; one + two Oak 5 = 43.33. Three Oak 5 or 10+5 are too narrow.
- **At other cut margins:** 0 → $40; 0.25 → $40; 1 → $40.
- **Status:** cost confirmed. Source: O-237, S-298.

### SC-210: Short hardwood strips from a long board cost less than a wide short board

- **Pieces:** 1 × Panel 24 × 10.5 × 1
- **Stock:** Long 5.5 (hardwood) 50 × 5.5 × 1, $6/bf; Short 11.5 (hardwood) 26 × 11.5 × 1, $6/bf
- **Expected:** everything is made, $11.4583, 1 board. Checks: two strips from the long board.
- **Catches:** Ignoring that both strips can come from one length
- **Why:** 50x5.5/144x6=11.4583 (49.125 used). 26x11.5/144x6=12.4583.
- **If joints use up wood:** $12.46 instead.
- **At other cut margins:** 0 → $11.46; 0.25 → $11.46; 1 → $12.46.
- **Status:** cost confirmed. Source: O-238.

### SC-211: Hardwood bought by piece size instead of whole board

- **Pieces:** 1 × Peg 5.5 × 1.5 × 1, no glue
- **Stock:** Oak (hardwood) 144 × 6 × 1, $10/bf
- **Expected:** everything is made, $60, 1 board. Checks: cost 60, not the 0.83 of the used area.
- **Catches:** Charging only the used part
- **Why:** 144x6/144=6 bf x 10.
- **At other cut margins:** 0 → $60; 0.25 → $60; 1 → $60.
- **Status:** cost confirmed. Source: O-239.

### SC-212: Large board cheaper than several small

- **Pieces:** 10 × p 20 × 5 × 1, no glue
- **Stock:** big (hardwood) 120 × 12 × 1, $6/bf; small (hardwood) 24 × 6 × 1, $9/bf
- **Expected:** everything is made, $60, 1 board. Checks: one big board.
- **Catches:** Prefers small boards
- **Why:** big =6*1440/144=60, holds 5 lengths x 2 rows =10 (5x20.5+0.5=103,11.125). small holds 1 each: 90.
- **At other cut margins:** 0 → $60; 0.25 → $60; 1 → $90.
- **Status:** cost confirmed. Source: S-115.

### SC-213: Fractional price times fraction

- **Pieces:** 7 × p 40 × 3 × 1, no glue
- **Stock:** ash (hardwood) 48 × 4 × 1, $5.99/bf, 10 available
- **Expected:** everything is made, $55.91, 7 boards. Checks: cost 55.91 +/- 0.02.
- **Catches:** Float cost formatting and summation
- **Why:** 48*4/144=1.3333 bf; 7.9867 each; x7=55.9067.
- **At other cut margins:** 0 → $55.91; 0.25 → $55.91; 1 → $55.91.
- **Status:** cost confirmed. Source: S-118.

### SC-214: Hardwood cheaper than dimensional after bf math

- **Pieces:** 1 × p 40 × 5 × 0.75, no glue
- **Stock:** poplar rough (hardwood) 48 × 6 × 0.75, $4/bf; premium (dimensional) 48 × 6 × 0.75, $8
- **Expected:** everything is made, $6, 1 board. Checks: uses hardwood $6.
- **Catches:** Compares raw prices
- **Why:** 4*1.5=6 &lt;8.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → $6.
- **Status:** cost confirmed. Source: S-120.

### SC-215: Glued top: fewer joints vs cheapest

- **Pieces:** 1 × top 60 × 15 × 1
- **Stock:** w8 (hardwood) 96 × 8 × 1, $6/bf; w4 (hardwood) 96 × 4 × 1, $6/bf
- **Expected:** everything is made, $64, 2 boards. Checks: two 8in boards = 64.
- **Catches:** Fewer-boards option wrong
- **Why:** Need 15.5: 8+8=16 (64); 8+4+4=16 (64), 4x4=16 (64). Equal cost, so 2 boards preferred.
- **At other cut margins:** 0 → $64; 0.25 → $64; 1 → $64.
- **Question:** Tie between three recipes at $64; should fewest boards win?
- **Status:** cost confirmed. Source: S-122.

### SC-216: Board quoted in feet-sized lengths with random widths

- **Pieces:** 2 × p 70 × 5.25 × 1, no glue
- **Stock:** qswo (hardwood) 73.5 × 11.875 × 1, $11.4/bf
- **Expected:** everything is made, $69.1, 1 board. Checks: cost 69.10 +/- 0.01; both parts side by side.
- **Catches:** Handles fractional dimensions in bf
- **Why:** 11.875: 5.75x2+0.125=11.625 fits. 11.4*73.5*11.875/144=69.10.
- **At other cut margins:** 0 → $69.1; 0.25 → $69.1; 1 → $138.2.
- **Status:** cost confirmed. Source: S-125.

### SC-217: Wide 8/4 slab vs narrow boards by bf

- **Pieces:** 1 × top 40 × 14 × 2
- **Stock:** slab (hardwood) 48 × 16 × 2, $10/bf, 1 available; narrow (hardwood) 48 × 8 × 2, $8/bf, 3 available
- **Expected:** everything is made, $85.33, 2 boards. Checks: two narrow glued.
- **Catches:** Unit price not normalized by thickness
- **Why:** slab 10*48*16*2/144=106.67. two narrow: 2x8*48*8*2/144=85.33. need 14.5: one narrow gives one position (40.5 of 48).
- **At other cut margins:** 0 → $85.33; 0.25 → $85.33; 1 → $85.33.
- **Status:** cost confirmed. Source: S-296.

## Sheet goods

### SC-218: Two 24 inch rips do not come out of a 48 inch sheet

- **Pieces:** 2 × Side 90 × 23.5 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $90, 2 boards. Checks: one Side per sheet.
- **Catches:** Dividing 48 by 24
- **Why:** 24*2+0.125=48.125 over 48. 90.5 cannot be rotated into 48.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $90.
- **Status:** cost confirmed. Source: F-082, S-134.

### SC-219: One panel: half sheet is cheaper

- **Pieces:** 1 × Panel 40 × 20 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45; 3/4 Plywood 2x4 (sheet) 48 × 24 × 0.75, $28
- **Expected:** everything is made, $28, 1 board. Checks: half sheet bought.
- **Catches:** Always buying full sheets
- **Why:** 40.5x20.5 fits 48x24.
- **At other cut margins:** 0 → $28; 0.25 → $28; 1 → $28.
- **Status:** cost confirmed. Source: F-083, O-108, S-127.

### SC-220: Two panels: full sheet is cheaper

- **Pieces:** 2 × Panel 40 × 20 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45; 3/4 Plywood 2x4 (sheet) 48 × 24 × 0.75, $28
- **Expected:** everything is made, $45, 1 board. Checks: one full sheet bought.
- **Catches:** Repeating the best single-piece choice
- **Why:** Two fit side by side (41.125). 45 &lt; 56.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Status:** cost confirmed. Source: F-084, O-109, S-129.

### SC-221: Sheet entered 48 long and 96 wide with grain-locked part

- **Pieces:** 1 × Side 90 × 20 × 0.75, no glue, grain locked
- **Stock:** Plywood crossed (sheet) 48 × 96 × 0.75, $45
- **Expected:** nothing can be made, 0 boards. Checks: Side is unassigned.
- **Catches:** Assuming the longer side is the length
- **Why:** Length 90.5 is over the 48 inch length; rotation is forbidden.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Question:** Should the app warn or swap when a sheet is wider than long? By the rules grain follows the length field.
- **Status:** outcome matches. Source: F-085, O-120, S-287, H-052.

### SC-222: Only a 5x5 sheet is big enough

- **Pieces:** 1 × Top 55 × 50 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45; Baltic birch 5x5 (sheet) 60 × 60 × 0.75, $60
- **Expected:** everything is made, $60, 1 board. Checks: 5x5 bought.
- **Catches:** Assuming 4x8 always works
- **Why:** 55.5x50.5: both sides over 48.
- **At other cut margins:** 0 → $60; 0.25 → $60; 1 → $60.
- **Status:** cost confirmed. Source: F-086, S-131, S-130.

### SC-223: Ten drawer bottoms, only the rotated layout fits them

- **Pieces:** 10 × Drawer bottom 18 × 20 × 0.25
- **Stock:** 1/4 Plywood (sheet) 96 × 48 × 0.25, $25
- **Expected:** everything is made, $25, 1 board. Checks: 10 on one sheet.
- **Catches:** Counting by one direction only
- **Why:** 18 along the sheet: two columns of 20.5 (41.125), five rows of 18.5 (93). The other direction gives 8.
- **At other cut margins:** 0 → $25; 0.25 → $25; 1 → $25.
- **Status:** cost confirmed. Source: F-087.

### SC-224: Nine 12x24 shelves from one sheet

- **Pieces:** 9 × Shelf 24 × 12 × 0.75, no glue
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $50, 1 board. Checks: all 9 on one sheet.
- **Catches:** Under-filling sheets
- **Why:** Cut 24.5x12.5: 3 along (73.75) x 3 across (37.75).
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → $50.
- **Status:** cost confirmed. Source: O-105.

### SC-225: Sixteen 12x24 shelves do not fit one sheet

- **Pieces:** 16 × Shelf 24 × 12 × 0.75, no glue
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $100, 2 boards. Checks: parts on each sheet do not overlap; every shelf made.
- **Catches:** Dividing nominal areas (4608/288=16)
- **Why:** 16 x 24.5 x 12.5 = 4900 > 4608. Two sheets hold 9 each.
- **At other cut margins:** 0 → $100; 0.25 → $100; 1 → $100.
- **Status:** cost confirmed. Source: O-106.

### SC-226: L-shaped leftover used by two different parts

- **Pieces:** 1 × A 24 × 24 × 0.75, no glue; 1 × B 47 × 22.5 × 0.75, no glue; 1 × C 22.5 × 24 × 0.75, no glue
- **Stock:** Half ply (sheet) 48 × 48 × 0.75, $30
- **Expected:** everything is made, $30, 1 board. Checks: A and C sit side by side, B fills the other band.
- **Catches:** Only cutting a sheet into equal rows
- **Why:** A 24.5x24.5, C 23x24.5 side by side: 47.625. B 47.5x23 below: 24.5+0.125+23=47.625.
- **At other cut margins:** 0 → $30; 0.25 → $30; 1 → $60.
- **Status:** cost confirmed. Source: O-107.

### SC-227: Three parts: one full and one half sheet

- **Pieces:** 3 × Top 40 × 40 × 0.75, no glue
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $40; Half ply (sheet) 48 × 48 × 0.75, $25
- **Expected:** everything is made, $65, 2 boards. Checks: one full and one half.
- **Catches:** One sheet size for the whole job
- **Why:** Full holds 2, half holds 1. 2 full=80, 3 half=75.
- **At other cut margins:** 0 → $65; 0.25 → $65; 1 → $65.
- **Status:** cost confirmed. Source: O-110, S-303.

### SC-228: Sheet part of 47.5 uses the full width

- **Pieces:** 1 × Back 95.5 × 47.5 × 0.75, no glue
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $50, 1 board. Checks: one part covers the whole sheet.
- **Catches:** Edge trim added to sheets
- **Why:** 96x48 exactly.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-112.

### SC-229: Oversize panel from two sheets by edge gluing

- **Pieces:** 1 × Table 50 × 50 × 0.75
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $100, 2 boards. Checks: strips 50.5 long, widths sum to 50.5.
- **Catches:** Inconsistent handling of glue on sheets
- **Why:** 50.5 > 48. One sheet: one 50.5 length only, width 48; turned strips need 50.5 across. Second sheet adds at least 2.5.
- **At other cut margins:** 0 → $100; 0.25 → $100; 1 → $100.
- **Question:** Is edge gluing plywood allowed by default, or only for solid wood?
- **Status:** cost confirmed. Source: O-113.

### SC-230: Sheet with one long thin part

- **Pieces:** 29 × Strip 95 × 1 × 0.75, no glue, grain locked
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $50, 1 board. Checks: 29 strips side by side.
- **Catches:** Assuming sheet parts are wide
- **Why:** Cut 1.5: 29x1.5+28x0.125=47 &lt;= 48.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → $100.
- **Status:** cost confirmed. Source: O-116.

### SC-231: One thin strip too many

- **Pieces:** 30 × Strip 95 × 1 × 0.75, no glue, grain locked
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $100, 2 boards. Checks: at most 29 strips per sheet.
- **Catches:** Kerf lost over many rips is ignored
- **Why:** 30x1.5+29x0.125=48.625 > 48 although 30x1.5=45 fits. Strips are 95.5 long.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → $100.
- **Status:** cost confirmed. Source: O-117.

### SC-232: Sheet offcut replaces a lumber purchase

- **Pieces:** 1 × Side 70 × 40 × 0.75, no glue; 1 × Rail 60 × 4 × 0.75, no glue
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50; 1x6x6 (dimensional) 72 × 5.5 × 0.75, $8
- **Expected:** everything is made, $50, 1 board. Checks: Rail cut from the sheet offcut; no lumber bought.
- **Catches:** Solving sheet and lumber parts separately
- **Why:** Side 70.5x40.5 leaves 48-40.5-0.125=7.375 of width; Rail 60.5x4.5 fits. Side needs the sheet.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → $50.
- **Question:** Should the user be able to say a rail must be solid wood?
- **Status:** cost confirmed. Source: O-118, H-097.

### SC-233: Square sheet entered width first

- **Pieces:** 1 × Side 90 × 20 × 0.75, no glue
- **Stock:** Ply (sheet) 48 × 96 × 0.75, $50
- **Expected:** everything is made, $50, 1 board. Checks: part placed along the 96 in side.
- **Catches:** Assuming length is the longer side
- **Why:** 90.5 fits only along the 96 in width, so the part is turned.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → $50.
- **Status:** cost confirmed. Source: O-119, H-051.

### SC-234: Plywood ripped into strips to undercut lumber

- **Pieces:** 13 × Rail 94 × 3 × 0.75, no glue
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50; 1x4x8 (dimensional) 96 × 3.5 × 0.75, $4
- **Expected:** everything is made, $50, 1 board. Checks: 13 rails from one sheet.
- **Catches:** Never using sheets for narrow parts
- **Why:** 13x3.5+12x0.125=47 &lt;= 48. 13 lumber boards=52; fewer than 13 lumber boards make too few.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → $100.
- **Status:** cost confirmed. Source: O-246, F-183.

### SC-235: One rail fewer and lumber wins

- **Pieces:** 12 × Rail 94 × 3 × 0.75, no glue
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50; 1x4x8 (dimensional) 96 × 3.5 × 0.75, $4
- **Expected:** everything is made, $48, 12 boards. Checks: 12 lumber boards; fewer-boards option: one sheet at 50.
- **Catches:** Sheet kept past the crossover
- **Why:** 12x4=48 &lt; 50.
- **At other cut margins:** 0 → $48; 0.25 → $48; 1 → $100.
- **Status:** cost confirmed. Source: O-247.

### SC-236: Two half sheets beat one full when priced lower

- **Pieces:** 2 × p 40 × 30 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $60; half (sheet) 48 × 48 × 0.75, $25
- **Expected:** everything is made, $50, 2 boards. Checks: two halves.
- **Catches:** Assumes full is better
- **Why:** Full holds 2 (81.125) $60; halves 1 each $50.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → $50.
- **Status:** cost confirmed. Source: S-128.

### SC-237: Four drawer fronts on 60x60

- **Pieces:** 4 × p 29 × 29 × 0.5, no glue
- **Stock:** BB (sheet) 60 × 60 × 0.5, $40
- **Expected:** everything is made, $40, 1 board. Checks: one sheet 2x2.
- **Catches:** Square sheet layouts
- **Why:** 29.5*2+0.125=59.125.
- **At other cut margins:** 0 → $40; 0.25 → $40; 1 → $160.
- **Status:** cost confirmed. Source: S-132.

### SC-238: Guillotine strip plan for 12in cabinet sides

- **Pieces:** 12 × side 30 × 11.5 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made. Checks: 12 sides made, at most 2 sheets.
- **Catches:** Yield across sheet width with kerf
- **Why:** Cut 30.5x12. Unrotated grid: 3 x 3 = 9. Seven rotated plus three unrotated below = 10. Twelve would need 95% of the area with kerfs, not reachable. Two sheets hold 9+3.
- **Status:** outcome matches. Source: S-133.

### SC-239: Four 23.4375 strips fit exactly two sheets

- **Pieces:** 4 × s 95 × 23.4375 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $90, 2 boards. Checks: 2 sheets.
- **Catches:** Exact width fit on sheet
- **Why:** 23.9375x2+0.125=48.
- **At other cut margins:** 0 → $90; 0.25 → $90; 1 → $180.
- **Status:** cost confirmed. Source: S-135.

### SC-240: Panel wider than a sheet with grain fixed

- **Pieces:** 1 × p 40 × 60 × 0.75, grain locked
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: if made: one sheet, two strips each 40.5 long summing to >=60.5, cost 45; if sheets are not glued: unassigned.
- **Catches:** Glues plywood edge to edge
- **Why:** Width 60.5>48. Two 40.5 long strips (for example 48 and 12.5) fit end to end on one sheet (81.125).
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Question:** Should sheet goods be edge-glued at all? The rules do not exclude it.
- **Status:** cost confirmed. Source: S-136, H-048.

### SC-241: Cheaper MDF vs plywood same thickness

- **Pieces:** 1 × p 40 × 20 × 0.75, no glue
- **Stock:** ply (sheet) 96 × 48 × 0.75, $45; mdf (sheet) 96 × 48 × 0.75, $38
- **Expected:** everything is made, $38, 1 board. Checks: mdf.
- **Catches:** Treats all 3/4 sheets as same
- **Why:** 38&lt;45.
- **At other cut margins:** 0 → $38; 0.25 → $38; 1 → $38.
- **Question:** The app has no species/material field on pieces: is picking MDF for a plywood project acceptable?
- **Status:** cost confirmed. Source: S-138.

### SC-242: Offcut half sheet on hand used first

- **Pieces:** 2 × p 40 × 30 × 0.75, no glue
- **Stock:** leftover half (sheet) 48 × 48 × 0.75, $25, 1 available, 1 owned; 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45. Checks: one full sheet $45 or half+full.
- **Catches:** On-hand sheet ignored
- **Why:** Half holds 1 free; second needs a sheet. Full alone holds both $45; half(free)+full $45 as well.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Question:** Tie at $45: use owned half or not?
- **Status:** cost confirmed. Source: S-140.

### SC-243: Owned half sheet plus a bought half

- **Pieces:** 2 × p 40 × 30 × 0.75, no glue
- **Stock:** half (sheet) 48 × 48 × 0.75, $25, 1 owned; 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $25, 2 boards. Checks: one owned half, one bought half.
- **Catches:** Free sheet not combined
- **Why:** free+25=25 &lt;45.
- **At other cut margins:** 0 → $25; 0.25 → $25; 1 → $25.
- **Status:** cost confirmed. Source: S-141.

### SC-244: Many drawer bottoms nest on one 1/4 sheet

- **Pieces:** 24 × bottom 15 × 11 × 0.25, no glue
- **Stock:** 0.25 ply 4x8 (sheet) 96 × 48 × 0.25, $25
- **Expected:** everything is made, $25, 1 board. Checks: 1 sheet.
- **Catches:** Large quantity sheet nesting
- **Why:** 15.5x11.5: 11.5 along length: 8 columns (8*11.5+7*.125=92.875)?, across 48: 3 rows of 15.5 (46.75). 24 exactly.
- **At other cut margins:** 0 → $25; 0.25 → $25; 1 → $50.
- **Status:** cost confirmed. Source: S-142.

### SC-245: One more bottom than a sheet holds

- **Pieces:** 25 × bottom 15 × 11 × 0.25, no glue
- **Stock:** 0.25 ply 4x8 (sheet) 96 × 48 × 0.25, $25
- **Expected:** everything is made. Checks: 25 made, no overlaps, kerf respected, cost &lt;=50.
- **Catches:** Overfills a sheet
- **Why:** Grid holds 24; check mixed orientation: 25*15.5*11.5=4456 &lt;4608, but mixed guillotine layouts must be checked.
- **Question:** Can a mixed-orientation guillotine layout fit 25? Verify by hand before trusting boards=2.
- **Status:** outcome matches. Source: S-143.

### SC-246: Narrow ripped sheet stock from shop

- **Pieces:** 4 × shelf 23 × 11 × 0.75, no glue
- **Stock:** 12x96 ripped shelf blank (sheet) 96 × 12 × 0.75, $12
- **Expected:** everything is made, $12, 1 board. Checks: one blank.
- **Catches:** Non 4x8 sheet sizes
- **Why:** 11.5&lt;=12; 4x23.5+0.375=94.375.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → $24.
- **Status:** cost confirmed. Source: S-144.

### SC-247: Priced per sheet not per square foot

- **Pieces:** 1 × p 20 × 20 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: cost 45.
- **Catches:** Applies bf to sheet goods
- **Why:** per sheet.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Status:** cost confirmed. Source: S-300, H-047.

### SC-248: Dimensional priced per board even if thick

- **Pieces:** 1 × p 20 × 3 × 4, no glue
- **Stock:** 4x4 post (dimensional) 96 × 3.5 × 4, $12
- **Expected:** everything is made, $12, 1 board. Checks: cost 12.
- **Catches:** Applies bf to dimensional
- **Why:** per board.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-301.

### SC-249: Many cabinet parts force three sheets

- **Pieces:** 3 × p 47 × 47 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $90, 2 boards. Checks: 2 sheets per layout.
- **Catches:** Yield across multiple sheets
- **Why:** 47.5 square: 2 per sheet (95.125). 3 -> 2 sheets.
- **At other cut margins:** 0 → $90; 0.25 → $90; 1 → $135.
- **Status:** cost confirmed. Source: S-302.

## Thickness

### SC-250: No stock of the right thickness

- **Pieces:** 1 × Shelf 30 × 5 × 0.75
- **Stock:** 2x6 (dimensional) 96 × 5.5 × 1.5, $1; 1/2 board (dimensional) 96 × 5.5 × 0.5, $1
- **Expected:** nothing can be made, 0 boards. Checks: Shelf is unassigned; nothing bought.
- **Catches:** Using thicker stock and planing it
- **Why:** 0.75 matches neither 1.5 nor 0.5.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-088, O-121, S-145, H-060, H-045.

### SC-251: Two thicknesses in one project

- **Pieces:** 1 × Shelf 30 × 5 × 0.75; 1 × Leg 30 × 3 × 1.5
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4
- **Expected:** everything is made, $12, 2 boards. Checks: Shelf on 1x6, Leg on 2x4.
- **Catches:** Mixing thicknesses on one board
- **Why:** One board per thickness is the minimum.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → $12.
- **Status:** cost confirmed. Source: F-089, O-124, H-061, S-139, S-154.

### SC-252: Two thin boards are not stacked

- **Pieces:** 1 × Leg 30 × 3 × 1.5
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** nothing can be made, 0 boards. Checks: Leg is unassigned.
- **Catches:** Face laminating
- **Why:** 0.75 is not 1.5; glue only adds width.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-090, O-123, S-153.

### SC-253: 18 mm plywood is not 3/4 inch

- **Pieces:** 1 × Side 30 × 20 × 0.75
- **Stock:** 18mm ply (sheet) 96 × 48 × 0.7087, $40
- **Expected:** nothing can be made, 0 boards. Checks: Side is unassigned.
- **Catches:** Loose thickness tolerance
- **Why:** Difference 0.0413 inch is real, not rounding noise.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Question:** Many users treat 18 mm as 3/4. Should the app say a near thickness exists?
- **Status:** outcome matches. Source: F-091, S-147, H-062.

### SC-254: Thickness with floating-point noise

- **Pieces:** 1 × Inlay 30 × 5 × 0.3
- **Stock:** Thin board (dimensional) 96 × 5.5 × 0.30000000000000004, $6
- **Expected:** everything is made, $6, 1 board. Checks: Inlay is made.
- **Catches:** Exact equality on decimals
- **Why:** 0.1+0.2 noise is the same thickness.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → $6.
- **Status:** cost confirmed. Source: F-092, S-148.

### SC-255: Panel strips of the wrong thickness

- **Pieces:** 1 × Panel 30 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 5/4x12 (dimensional) 96 × 11.25 × 1, $3
- **Expected:** everything is made, $8, 1 board. Checks: all strips are 0.75 thick from the 1x6.
- **Catches:** Glue recipe taking widths from another thickness
- **Why:** Cheaper 1.0 stock does not match. Three 30.5 strips fit one 1x6.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-093, S-152.

### SC-256: Thicker stock is not planed down

- **Pieces:** 1 × Shelf 24 × 5 × 0.75
- **Stock:** 5/4 (dimensional) 30 × 5.5 × 1, $4
- **Expected:** nothing can be made, $0, 0 boards. Checks: Shelf unassigned.
- **Catches:** Using thicker boards
- **Why:** Thickness must match exactly.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-122, S-146.

### SC-257: Glue strips of different thickness

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4, 1 available; 5/4 (dimensional) 30 × 5.5 × 1, $2
- **Expected:** nothing can be made, $0, 0 boards. Checks: Panel unassigned.
- **Catches:** Mixing thickness inside a panel
- **Why:** One 0.75 board gives 5.5 of 10.5; the 1 in board may not be used.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-126.

### SC-258: Tiny decimal difference in thickness

- **Pieces:** 1 × Shelf 24 × 5 × 0.30000000000000004; 1 × Other 24 × 5 × 0.31
- **Stock:** Veneer board (dimensional) 30 × 5.5 × 0.3, $4
- **Expected:** only part can be made, $4, 1 board. Checks: Shelf (0.1+0.2) matches 0.3; Other (0.31) does not.
- **Catches:** Exact floating comparison, or tolerance that is too wide
- **Why:** 0.30000000000000004 is meant to be 0.3.
- **At other cut margins:** 0 → 1 of 2 not made, $4; 0.25 → 1 of 2 not made, $4; 1 → 1 of 2 not made, $8.
- **Question:** What tolerance should thickness matching have?
- **Status:** cost confirmed. Source: O-127.

### SC-259: Nominal one inch entered for a 0.75 board

- **Pieces:** 1 × Shelf 24 × 5 × 1
- **Stock:** 1x6 (nominal) (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** nothing can be made, $0, 0 boards. Checks: message names the needed and available thickness.
- **Catches:** Silent mismatch with no help
- **Why:** 1 is not 0.75.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Question:** Should the app explain nominal versus actual thickness here?
- **Status:** cost confirmed. Source: O-128.

### SC-260: 1/3 typed with different precision

- **Pieces:** 1 × p 20 × 3 × 0.3333, no glue
- **Stock:** b (sheet) 24 × 12 × 0.33333, $5
- **Expected:** everything is made, $5, 1 board. Checks: the 0.3333 piece is cut from the 0.33333 board.
- **Catches:** Tolerance on thickness
- **Why:** The values differ by 0.00003 in, far below anything a saw or a caliper can show.
- **At other cut margins:** 0 → $5; 0.25 → $5; 1 → $5.
- **Question:** What tolerance should thickness matching have?
- **Status:** cost confirmed, corrected during the merge. Source: S-149.

### SC-261: Same cross section, thickness and width swapped

- **Pieces:** 1 × p 20 × 0.75 × 3.5, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** nothing can be made, 0 boards. Checks: unassigned.
- **Catches:** Uses board on edge
- **Why:** thickness 3.5 has no stock.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-151.

## Limited stock

### SC-262: Sale boards run out

- **Pieces:** 5 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 sale (dimensional) 96 × 5.5 × 0.75, $5, 2 available; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $34, 5 boards. Checks: 2 sale boards and 3 regular.
- **Catches:** Ignoring the quantity limit of the cheap stock
- **Why:** One shelf per board: 2*5+3*8.
- **At other cut margins:** 0 → $34; 0.25 → $34; 1 → $42.
- **Status:** cost confirmed. Source: F-094, O-129, S-156, S-331, O-245.

### SC-263: Too few boards for all pieces

- **Pieces:** 5 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 last ones (dimensional) 96 × 5.5 × 0.75, $8, 3 available
- **Expected:** only part can be made, $24, 3 boards. Checks: 3 Shelf assigned; 2 Shelf unassigned.
- **Catches:** Reporting everything as impossible instead of making what fits
- **Why:** One shelf per board, three boards exist.
- **At other cut margins:** 0 → 2 of 5 not made, $24; 0.25 → 2 of 5 not made, $24; 1 → 3 of 5 not made, $24.
- **Question:** Cost assumes the app makes as many pieces as possible.
- **Status:** cost confirmed. Source: F-095, O-132, S-155, S-257, H-063, S-164.

### SC-264: Sold-out stock listed with quantity 0

- **Pieces:** 1 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 sold out (dimensional) 96 × 5.5 × 0.75, $1, 0 available; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: sold-out board not used.
- **Catches:** Reading 0 as unlimited
- **Why:** 0 available, so the $8 board.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-096, O-133, S-157, H-064, S-183.

### SC-265: The single wide board must go to the piece that cannot be glued

- **Pieces:** 1 × Glue ok 90 × 9 × 0.75; 1 × Solid only 90 × 9 × 0.75, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 last one (dimensional) 96 × 11.25 × 0.75, $10, 1 available
- **Expected:** everything is made, $26, 3 boards. Checks: Solid only comes from the 1x12; Glue ok is glued from two 1x6.
- **Catches:** Giving scarce stock to the wrong piece
- **Why:** 10+16=26. 9.5 wide in both cases; 11.25 holds only one.
- **At other cut margins:** 0 → $26; 0.25 → $26; 1 → $26.
- **Status:** cost confirmed. Source: F-097, O-131.

### SC-266: Same-size pieces but only one can be solved

- **Pieces:** 1 × Solid 90 × 9 × 0.75, no glue; 1 × Panel 90 × 10 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 2 available
- **Expected:** only part can be made, $16, 2 boards. Checks: Panel is made; Solid is unassigned.
- **Catches:** Partial result picks the impossible piece and drops the possible one
- **Why:** Panel: 5.5*2-0.125=10.875 covers 10.5. Solid 9.5 does not fit 5.5.
- **At other cut margins:** 0 → 1 of 2 not made, $16; 0.25 → 1 of 2 not made, $16; 1 → 1 of 2 not made, $16.
- **Status:** cost confirmed. Source: F-098.

### SC-267: Limited stock supplies strips for one panel only

- **Pieces:** 2 × Panel 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 3 available; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $34, 3 boards. Checks: one panel from two 1x6, one from a 1x12.
- **Catches:** Counting strips, not boards, against the limit
- **Why:** Panels need 2 boards of 1x6 each (19 wide over 16.5), so with 3 available at most one: 16+18=34. Third 1x6 plus 1x12 strip: 1x12+1x6 = 26 gives 16.75 wide, under 19.
- **At other cut margins:** 0 → $34; 0.25 → $34; 1 → $34.
- **Status:** cost confirmed. Source: F-099, S-163, O-240.

### SC-268: The only long board is reserved for the long piece

- **Pieces:** 1 × Short 40 × 3 × 0.75, no glue; 1 × Long 80 × 3 × 0.75, no glue
- **Stock:** Long sale (dimensional) 96 × 3.5 × 0.75, $3, 1 available; 1x4x4 (dimensional) 48 × 3.5 × 0.75, $4
- **Expected:** everything is made, $7, 2 boards. Checks: Long on the 96 in board; Short on the 48 in board.
- **Catches:** Giving the scarce board to the wrong piece
- **Why:** Long only fits the 96 in board; both need 121.125 > 96.
- **At other cut margins:** 0 → $7; 0.25 → $7; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-130, S-159.

### SC-269: Limited narrow stock forces a mixed panel

- **Pieces:** 1 × Panel 24 × 15 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4, 2 available; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $10
- **Expected:** everything is made, $14, 2 boards. Checks: at most two 1x6.
- **Catches:** Limits not applied to strips
- **Why:** Cut 15.5. Three narrow (12) not available. Wide+narrow=16.75 wide for 14. Two narrow=11 too narrow; wide alone too narrow. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $14; 0.25 → $14; 1 → $14.
- **Status:** cost confirmed. Source: O-134.

### SC-270: Panel quantity limited by strips, not by boards

- **Pieces:** 3 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4, 5 available
- **Expected:** only part can be made, $16, 4 boards. Checks: 2 panels made, 1 unassigned; the fifth board is not bought.
- **Catches:** Counting a leftover single strip as a panel
- **Why:** 2 boards per panel, 5 boards make 2 panels.
- **If joints use up wood:** $20.00 instead.
- **At other cut margins:** 0 → 1 of 3 not made, $16; 0.25 → 1 of 3 not made, $16; 1 → 1 of 3 not made, $20.
- **Status:** cost confirmed. Source: O-135, S-162.

### SC-271: Which piece to drop when stock runs out

- **Pieces:** 1 × Big 40 × 5 × 0.75, no glue; 2 × Small 20 × 5 × 0.75, no glue
- **Stock:** 1x6x4 (dimensional) 48 × 5.5 × 0.75, $6, 1 available
- **Expected:** only part can be made, $6, 1 board. Checks: both Small made, Big unassigned.
- **Catches:** Undefined choice of dropped pieces
- **Why:** Big alone (40.5) leaves 7.4. Two Small: 41.125. Most pieces wins.
- **At other cut margins:** 0 → 1 of 3 not made, $6; 0.25 → 1 of 3 not made, $6; 1 → nothing can be made.
- **Question:** Is the goal most pieces, most area, or listed order?
- **Status:** cost confirmed. Source: O-136, S-160.

### SC-272: Exactly enough stock

- **Pieces:** 3 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4, 3 available
- **Expected:** everything is made, $12, 3 boards. Checks: all three boards used.
- **Catches:** Off by one at the limit
- **Why:** One per board.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-137.

### SC-273: Full use of scarce long boards mixed with short

- **Pieces:** 2 × L 50 × 3 × 0.75, no glue; 2 × M 44 × 3 × 0.75, no glue
- **Stock:** 1x4x8 (dimensional) 96 × 3.5 × 0.75, $9, 2 available; 1x4x6 (dimensional) 72 × 3.5 × 0.75, $8
- **Expected:** everything is made, $18, 2 boards. Checks: each 96 in board holds one L and one M.
- **Catches:** Filling the cheap scarce board badly
- **Why:** 50.5+44.5+0.125=95.125. Two Ms together (89.125) would leave the Ls needing 9+8=26 in total. Total length 190 needs at least 2 boards; one 96+one 72=168 is too short.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-138.

### SC-274: All stock quantity zero

- **Pieces:** 1 × p 20 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 0 available
- **Expected:** nothing can be made, 0 boards. Checks: unassigned.
- **Catches:** Zero read as unlimited
- **Why:** no stock.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-158, H-065.

### SC-275: Mix of two limited cheap boards and one unlimited wide board

- **Pieces:** 10 × p 45 × 3 × 0.75, no glue
- **Stock:** a (dimensional) 96 × 3.5 × 0.75, $4, 2 available; b (dimensional) 48 × 3.5 × 0.75, $3, 3 available; c (dimensional) 96 × 7.25 × 0.75, $11
- **Expected:** everything is made, $25. Checks: cost 25: two a, one c, two b; a used at most 2.
- **Catches:** Fills with one stock type then gives up on mixing
- **Why:** 45.5x3.5 parts. a holds 2 for $4 (max 2), b holds 1 for $3 (max 3), c holds 4 for $11. 4+4+2 = 8+11+6 = 25. Next best 26 (one a, two c).
- **At other cut margins:** 0 → $25; 0.25 → $25; 1 → $55.
- **Status:** cost confirmed. Source: S-304.

### SC-276: Limited cheap offcuts beat one long board

- **Pieces:** 4 × p 20 × 3 × 0.75, no glue
- **Stock:** off (dimensional) 21 × 3.5 × 0.75, $2, 4 available; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: one 1x4.
- **Catches:** Takes all offcuts even when long board cheaper
- **Why:** 4x2=8 > 5.5.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-305.

### SC-277: Offcuts plus one board cheaper than two boards

- **Pieces:** 3 × p 45 × 3 × 0.75, no glue
- **Stock:** off (dimensional) 46 × 3.5 × 0.75, $2, 1 available; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $7.5, 2 boards. Checks: one offcut + one 1x4.
- **Catches:** All-or-nothing stock choice
- **Why:** 2+5.5 &lt; 11.
- **At other cut margins:** 0 → $7.5; 0.25 → $7.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-306.

### SC-278: Huge piece quantity against five boards

- **Pieces:** 1000000 × Spacer 10 × 2 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8, 5 available
- **Expected:** only part can be made, $40, 5 boards. Checks: 45 pieces made; 999955 unassigned; five boards bought.
- **Catches:** A million pieces with only five boards: 45 are made, 999955 are unassigned, cost 40
- **Why:** Five boards at nine each = 45. Cost 40.
- **Question:** Maximum pieces made is 45; confirm the solver maximises pieces made before minimising cost.
- **Status:** not searched. Source: H-082.

## Boards already owned

### SC-279: One owned board is enough

- **Pieces:** 1 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 1 owned
- **Expected:** everything is made, $0, 1 board. Checks: board marked as owned; shopping list is empty.
- **Catches:** Charging for owned boards
- **Why:** Owned boards are free.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $8.
- **Status:** cost confirmed. Source: F-100, O-139, H-067, S-166.

### SC-280: Owned board used first, rest bought

- **Pieces:** 3 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 1 owned
- **Expected:** everything is made, $16, 3 boards. Checks: 1 owned, 2 bought.
- **Catches:** Either all free or all paid
- **Why:** 3 boards needed, 2 paid.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $24.
- **Status:** cost confirmed. Source: F-101, O-141, S-165, S-308.

### SC-281: Owned count is inside the quantity

- **Pieces:** 3 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 2 available, 2 owned
- **Expected:** only part can be made, $0, 2 boards. Checks: 2 made, 1 unassigned; nothing bought.
- **Catches:** Adding onHand on top of quantity
- **Why:** Total supply is 2, both owned.
- **At other cut margins:** 0 → 1 of 3 not made, $0; 0.25 → 1 of 3 not made, $0; 1 → 2 of 3 not made, $0.
- **Status:** cost confirmed. Source: F-102, H-068.

### SC-282: Owned wide board ripped instead of buying exact fits

- **Pieces:** 2 × Rail 90 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18, 1 owned
- **Expected:** everything is made, $0, 1 board. Checks: owned 1x12 ripped in two.
- **Catches:** Choosing tidy bought boards over free ones
- **Why:** 11.125 fits 11.25; cost 0.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $8.
- **Status:** cost confirmed. Source: F-103, S-167, O-140.

### SC-283: Owned scraps are too short

- **Pieces:** 1 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; Scrap (dimensional) 24 × 5.5 × 0.75, $2, 6 available, 6 owned
- **Expected:** everything is made, $8, 1 board. Checks: no Scrap used.
- **Catches:** Listing useless owned boards
- **Why:** 90.5 is over 24; length cannot be glued.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-104, O-149, S-173.

### SC-284: Owned board would lead to a dearer purchase

- **Pieces:** 1 × Top 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 1 owned; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $7
- **Expected:** everything is made, $7, 1 board. Checks: the 1x12 is bought, the owned 1x6 stays unused.
- **Catches:** Using owned stock first at any price
- **Why:** Owned 1x6 + bought 1x6 = 8; 1x12 alone = 7; owned 1x6 alone is too narrow.
- **At other cut margins:** 0 → $7; 0.25 → $7; 1 → $7.
- **Status:** cost confirmed. Source: F-106, O-145.

### SC-285: Owned and bought halves of one glue-up

- **Pieces:** 1 × Top 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 1 owned; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $8, 2 boards. Checks: one owned 1x6 and one bought 1x6.
- **Catches:** Requiring a panel to be all owned or all bought
- **Why:** 5.5*2-0.125=10.875 covers 9.5. 8 &lt; 18.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-107, O-144, S-171, S-307.

### SC-286: Owned hardwood board is free

- **Pieces:** 2 × Rail 90 × 5 × 1
- **Stock:** Oak 4/4 (hardwood) 96 × 6 × 1, $8/bf, 5 available, 1 owned
- **Expected:** everything is made, $32, 2 boards. Checks: 1 owned at 0, 1 bought at 32.
- **Catches:** Charging board-feet on owned hardwood
- **Why:** 4 bf*8=32 for the second board.
- **At other cut margins:** 0 → $32; 0.25 → $32; 1 → $32.
- **Status:** cost confirmed. Source: F-108, O-151, S-126, S-330.

### SC-287: Free boards do not lead to extra pieces

- **Pieces:** 1 × Panel 30 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 10 available, 10 owned
- **Expected:** everything is made, $0, 1 board. Checks: exactly 1 Panel assigned; 1 board used, not more.
- **Catches:** Producing more than asked because it costs nothing
- **Why:** Three 30.5 strips fit one board.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $0.
- **Question:** With free boards, should the app still use as few as possible? Assumed yes.
- **Status:** cost confirmed. Source: F-109, S-310.

### SC-288: Owned boards count inside the quantity

- **Pieces:** 4 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4, 3 available, 1 owned
- **Expected:** only part can be made, $8, 3 boards. Checks: 3 made, 1 unassigned; at most 3 boards of this line.
- **Catches:** Adding owned on top of the quantity
- **Why:** Quantity 3 includes the owned one.
- **At other cut margins:** 0 → 1 of 4 not made, $8; 0.25 → 1 of 4 not made, $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-142, S-168, H-066.

### SC-289: Owned wide board saved for the solid part

- **Pieces:** 1 × Gluable 24 × 10 × 0.75; 1 × Solid 24 × 10 × 0.75, no glue
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $12, 1 owned; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** everything is made, $8, 3 boards. Checks: owned 1x12 makes Solid.
- **Catches:** Greedy use of the free board
- **Why:** Gluable from 2x4=8. The other way round Solid costs 12. One new 1x6 (4) is not enough.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: O-146, S-309.

### SC-290: Three owned narrow boards cost nothing

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** Owned 1x4 (dimensional) 30 × 3.5 × 0.75, $3, 3 available, 3 owned; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $2
- **Expected:** everything is made, $0, 3 boards. Checks: three owned strips; a fewer-boards option with one 1x12 at 2 may be offered.
- **Catches:** Preferring one new board over more owned ones
- **Why:** 3x3.5=10.5 exactly.
- **If joints use up wood:** $2.00 instead.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $2.
- **Status:** cost confirmed. Source: O-147.

### SC-291: Three owned narrow boards, short by 0.1

- **Pieces:** 1 × Panel 24 × 10.1 × 0.75
- **Stock:** Owned 1x4 (dimensional) 30 × 3.5 × 0.75, $3, 3 available, 3 owned; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $2
- **Expected:** everything is made, $2, 1 board. Checks: one new 1x12.
- **Catches:** Near miss on owned stock
- **Why:** 10.5 &lt; 10.6; the cheapest purchase is 2 and it is enough alone.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $2.
- **Status:** cost confirmed. Source: O-148.

### SC-292: Owned sheet offcut avoids a full sheet

- **Pieces:** 2 × Side 30 × 20 × 0.75, no glue
- **Stock:** Ply offcut (sheet) 48 × 31 × 0.75, $50, 1 available, 1 owned; Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $0, 1 board. Checks: both sides from the offcut.
- **Catches:** Sheets on hand ignored
- **Why:** Turned: 20.5+0.125+20.5=41.125 &lt;= 48, 30.5 &lt;= 31.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $0.
- **Status:** cost confirmed. Source: O-150.

### SC-293: Owned board cuts the purchase to a shorter size

- **Pieces:** 3 × Rail 40 × 3 × 0.75, no glue
- **Stock:** Owned 1x4x8 (dimensional) 96 × 3.5 × 0.75, $10, 1 available, 1 owned; 1x4x4 (dimensional) 48 × 3.5 × 0.75, $6; 1x4x8 new (dimensional) 96 × 3.5 × 0.75, $10
- **Expected:** everything is made, $6, 2 boards. Checks: owned board holds 2 rails; one 48 in board bought.
- **Catches:** Optimising the purchase before using owned stock
- **Why:** Owned holds 2. The third needs the cheapest board that fits: 6.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-152, H-069.

### SC-294: Same board owned and for sale on two lines

- **Pieces:** 2 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6 (dimensional) 30 × 5.5 × 0.75, $4, 1 available, 1 owned; 1x6 (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** everything is made, $4, 2 boards. Checks: one owned, one bought.
- **Catches:** Merging lines with the same size and losing the owned count
- **Why:** 2 boards, 1 free.
- **At other cut margins:** 0 → $4; 0.25 → $4; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-153.

### SC-295: Free narrow boards are capped by the joint limit

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** Owned slats (dimensional) 30 × 2 × 0.75, $1, 6 available, 6 owned; 1x4 (dimensional) 30 × 3.5 × 0.75, $3; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9
- **Expected:** everything is made, $3, 5 boards. Checks: one 1x4 and four owned slats; at most 5 strips.
- **Catches:** Using six free strips, or none of them
- **Why:** Cut 10.5. Six slats = 12 but 5 joints. Five slats = 10, too narrow. Four slats + 1x4 = 11.5 for 3, the cheapest board on sale.
- **At other cut margins:** 0 → $0; 0.25 → $3; 1 → $3.
- **Status:** cost confirmed. Source: O-254.

### SC-296: Owned scraps must not force extra joints if free boards equal

- **Pieces:** 1 × p 20 × 10 × 0.75
- **Stock:** strip (dimensional) 24 × 2.25 × 0.75, $0, 5 available, 5 owned; board (dimensional) 24 × 11 × 0.75, $0, 1 available, 1 owned
- **Expected:** everything is made, $0, 1 board. Checks: single board, no glue.
- **Catches:** Uses five free slivers over one free board
- **Why:** Both free; solid wins.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $0.
- **Status:** cost confirmed. Source: S-172.

### SC-297: Owned board saves one purchase only if packed right

- **Pieces:** 1 × long 90 × 3 × 0.75, no glue; 4 × short 20 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 1 owned
- **Expected:** everything is made, $5.5, 2 boards. Checks: one bought.
- **Catches:** Free board filled with wrong part
- **Why:** 90.5 + 4x20.5 > 96 so 2 boards.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-174.

### SC-298: Owned board of wrong thickness is not free material

- **Pieces:** 1 × p 20 × 3 × 0.75, no glue
- **Stock:** owned exotic (hardwood) 96 × 6 × 1, $50/bf, 1 available, 1 owned; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $5.5, 1 board. Checks: exotic not usable: 1 vs 0.75.
- **Catches:** Uses free stock despite thickness mismatch
- **Why:** Piece is 0.75; the owned 1in board cannot be used.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-175.

### SC-299: Owned sheet plus owned lumber for a mixed job

- **Pieces:** 2 × side 30 × 12 × 0.75, no glue; 2 × rail 30 × 3 × 0.75, no glue
- **Stock:** 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45, 1 owned; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5, 1 owned
- **Expected:** everything is made, $0, 1 board. Checks: cost 0.
- **Catches:** On-hand applied to only one stock row
- **Why:** All fit on the owned sheet alone.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $0.
- **Question:** Both owned: one sheet or sheet plus board?
- **Status:** cost confirmed. Source: S-329.

## Jobs that cannot be made

### SC-300: Piece longer than every board

- **Pieces:** 1 × Beam 100 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** nothing can be made, 0 boards. Checks: Beam is unassigned.
- **Catches:** Gluing or joining end to end
- **Why:** 100.5 over 96 and width glue adds no length.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-110, O-154, H-071, S-068, S-137, H-087.

### SC-301: One impossible piece must not block the others

- **Pieces:** 1 × Shelf 36 × 5 × 0.75; 1 × Beam 100 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** only part can be made, $8, 1 board. Checks: Shelf is made; only Beam is unassigned.
- **Catches:** An all-or-nothing model drops the good pieces
- **Why:** Shelf fits one 1x6. Beam is too long.
- **At other cut margins:** 0 → 1 of 2 not made, $8; 0.25 → 1 of 2 not made, $8; 1 → 1 of 2 not made, $8.
- **Status:** cost confirmed. Source: F-111, O-155, S-256, H-076.

### SC-302: Wrong-thickness piece beside a good one

- **Pieces:** 1 × Shelf 36 × 5 × 0.75; 1 × Leg 30 × 3 × 1.5
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** only part can be made, $8, 1 board. Checks: Shelf is made; Leg is unassigned.
- **Catches:** A missing thickness wiping the whole plan
- **Why:** No 1.5 stock.
- **At other cut margins:** 0 → 1 of 2 not made, $8; 0.25 → 1 of 2 not made, $8; 1 → 1 of 2 not made, $8.
- **Status:** cost confirmed. Source: F-112, O-125, S-150, H-070.

### SC-303: Too wide and glue forbidden

- **Pieces:** 1 × Top 30 × 14 × 0.75, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** nothing can be made, 0 boards. Checks: Top is unassigned; no board is bought.
- **Catches:** Gluing anyway
- **Why:** 14.5 over 11.25; rotated 30.5 is wider still.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-113, S-069, H-041, O-157, O-114.

### SC-304: No stock at all

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** none
- **Expected:** nothing can be made, 0 boards. Checks: Shelf is unassigned; no crash.
- **Catches:** Crash on an empty stock list
- **Why:** Nothing to cut from.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-114, O-156, S-234, H-077.

### SC-305: Only part of a panel can be supplied

- **Pieces:** 1 × Panel 90 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 2 available
- **Expected:** nothing can be made, 0 boards. Checks: Panel is unassigned; the two boards are not bought.
- **Catches:** Buying strips for a panel that cannot be finished
- **Why:** Three strips needed, two boards exist.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: F-115, O-159, S-161.

### SC-306: Shortage where small pieces still fit

- **Pieces:** 2 × Big 90 × 5 × 0.75; 2 × Small 40 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8, 2 available
- **Expected:** only part can be made, $16, 2 boards. Checks: 3 pieces made: 1 Big and 2 Small; 1 Big unassigned.
- **Catches:** Dropping small pieces with the big one
- **Why:** One board for Big, one for two Small (81.125). Two Big would leave both Small out.
- **At other cut margins:** 0 → 1 of 4 not made, $16; 0.25 → 1 of 4 not made, $16; 1 → 2 of 4 not made, $16.
- **Question:** What should a partial plan maximise: piece count, area, or the user order? Assumed piece count.
- **Status:** cost confirmed. Source: F-116.

### SC-307: Glued width reachable only with strips too short

- **Pieces:** 1 × Panel 40 × 10 × 0.75
- **Stock:** Long 1x6 (dimensional) 48 × 5.5 × 0.75, $6, 1 available; Short 1x6 (dimensional) 36 × 5.5 × 0.75, $3
- **Expected:** nothing can be made, $0, 0 boards. Checks: Panel unassigned; short boards not used.
- **Catches:** Counting width from boards that are too short
- **Why:** Strips need 40.5. Only one board is long enough and gives 5.5 of 10.5.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-158, S-089.

## The one to three options

### SC-308: Cheapest uses three boards, one board costs a dollar more

- **Pieces:** 3 × Shelf 30 × 5 × 0.75
- **Stock:** 1x6 3ft (dimensional) 36 × 5.5 × 0.75, $3; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $10
- **Expected:** everything is made, $9, 3 boards. Checks: first option 9 with 3 boards; another option 10 with 1 board.
- **Catches:** The fewer-boards option never appearing because it is only a tiebreak
- **Why:** One 30.5 per 36 board: 9. 8ft holds 3 (91.75) for 10.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $12.
- **Status:** cost confirmed. Source: F-117, S-179.

### SC-309: No-glue option when a rail has the size of a glue strip

- **Pieces:** 1 × Panel 40 × 9 × 0.75; 1 × Rail 40 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $16, 2 boards. Checks: cheapest 16 with the panel glued; a no-glue option at 18 with one 1x12; Rail is never shown as a glue strip.
- **Catches:** A solid rail labelled as a strip, which removes the no-glue option
- **Why:** Three 40.5x5.5 parts: 2 per 1x6, 2 boards = 16. 1x12 holds Panel and Rail in line (81.125) = 18.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-118.

### SC-310: Only one possible way gives one option

- **Pieces:** 1 × Shelf 35 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: exactly 1 option.
- **Catches:** Duplicate options
- **Why:** One board type, one board.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-119, O-161, S-177.

### SC-311: Glue is the only way

- **Pieces:** 1 × Panel 44 × 20 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: no option claims to be without glue.
- **Catches:** Offering an empty or wrong no-glue option
- **Why:** 20.5 needs 4 strips (21.625). Two 44.5 strips per board.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-120, O-162.

### SC-312: Fewest boards is also glue-free but dear

- **Pieces:** 2 × Top 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; Wide 24in (dimensional) 96 × 24 × 0.75, $60
- **Expected:** everything is made, $32, 4 boards. Checks: first option 32; one option uses a single Wide board at 60 without glue.
- **Catches:** Options that do not differ, or hiding an expensive valid one
- **Why:** Four 1x6 (19 wide needs 4: 16.5 from three is short) = 32. Wide: 9.5*2+0.125=19.125.
- **At other cut margins:** 0 → $32; 0.25 → $32; 1 → $32.
- **Status:** cost confirmed. Source: F-121, S-313.

### SC-313: Shorter total: every option must be complete

- **Pieces:** 1 × Top 90 × 9 × 0.75; 1 × Panel 40 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made. Checks: every option makes both pieces; options are sorted by cost; no option with glue is labelled as glue-free.
- **Catches:** An alternative that leaves pieces out to look cheaper
- **Why:** Panel can only be glued (14.5 over 11.25), so there is no glue-free plan at all.
- **Status:** outcome matches. Source: F-122, S-181.

### SC-314: All three options differ

- **Pieces:** 2 × Panel 24 × 10 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x6 100in (dimensional) 100 × 5.5 × 0.75, $20; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $15
- **Expected:** everything is made, $16, 4 boards. Checks: cheapest: 16 with 4 boards; fewer boards: 20 with 1 board; no glue-ups: 30 with 2 boards.
- **Catches:** Showing the same plan three times or mislabelling
- **Why:** Cut 10.5, 4 strips needed. 4x4=16; less buys at most 3 narrow. The 100 in board gives 4 strips (98.375). Solid needs two 1x12.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: O-160, S-176, H-042.

### SC-315: No-glue option with a second part

- **Pieces:** 1 × Panel 24 × 10 × 0.75; 1 × Rail 24 × 3 × 0.75, no glue
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $11
- **Expected:** everything is made, $12, 3 boards. Checks: cheapest: 12, panel glued; no-glue: 15 with 2 boards (1x12 + 1x6).
- **Catches:** Calling a plan no-glue when one panel has a joint
- **Why:** Cuts 10.5 and 3.5. Three narrow=12. One 1x12 (11) holds 11.25 of 14.125 needed; two narrow hold 11. Solid: 11+4=15. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → $12.
- **Status:** cost confirmed. Source: O-163, S-178.

### SC-316: Fewer-boards option must not cost less than the cheapest

- **Pieces:** 2 × Panel 24 × 7.6 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $8.5
- **Expected:** everything is made, $13.5, 2 boards. Checks: no option is cheaper than the one labelled cheapest.
- **Catches:** Cheapest found by a weaker search than the others
- **Why:** Cut 8.1, total 16.2. W+N=16.75: wide gives 8.1 and 3.025, 3.025+5.1=8.125 ok: 13.5. 3N=15, 2W=17; 2N=10 (11 wide) and one W (11.25) too narrow. A 30 in board yields only one 24.5 in length (two need 49.125), so only widths matter.
- **At other cut margins:** 0 → $13.5; 0.25 → $13.5; 1 → $17.
- **Status:** cost confirmed. Source: O-164.

### SC-317: Fewer boards counts owned boards too

- **Pieces:** 1 × Panel 24 × 10 × 0.75
- **Stock:** Owned 1x4 (dimensional) 30 × 3.5 × 0.75, $3, 3 available, 3 owned; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9
- **Expected:** everything is made, $0, 3 boards. Checks: cheapest: 0 with 3 boards; fewer boards: 9 with 1 board.
- **Catches:** Ignoring free boards in the board count
- **Why:** 3x3.5=10.5 exactly; one 1x12 is enough alone.
- **If joints use up wood:** $9.00 instead.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $9.
- **Question:** Would users want an option that spends 9 dollars to use fewer boards they already own?
- **Status:** cost confirmed. Source: O-165, S-311.

### SC-318: Cheapest option is also fewest boards

- **Pieces:** 2 × p 45 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; short (dimensional) 48 × 3.5 × 0.75, $4
- **Expected:** everything is made, $5.5, 1 board. Checks: one 1x4; no option may be worse on both cost and boards.
- **Catches:** Fewer option inferior in both
- **Why:** 45.5x2+.125=91.125; two shorts $8.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-180.

### SC-319: Each option total equals the sum of its boards

- **Pieces:** 2 × a 50 × 9 × 0.75; 5 × b 25 × 4 × 0.75; 3 × c 70 × 2 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made. Checks: for every option cost = sum of prices of bought boards; no piece overlaps; kerf between neighbours.
- **Catches:** Reported cost disagrees with purchase list
- **Why:** General invariant on a mixed job.
- **If joints use up wood:** $45.50 instead.
- **Status:** outcome matches. Source: S-182.

### SC-320: No-glue option under limited wide stock is partial

- **Pieces:** 2 × p 90 × 10 × 0.75
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18, 1 available; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $32, 4 boards. Checks: cheapest makes both; any no-glue option reports one unassigned.
- **Catches:** No-glue option invents wide boards
- **Why:** Two glued panels: 4 x1x6=$32; 1x12+2x1x6=$34.
- **At other cut margins:** 0 → $32; 0.25 → $32; 1 → $32.
- **Status:** cost confirmed. Source: S-312.

### SC-321: Cheaper lumber option alongside a full sheet

- **Pieces:** 3 × p 30 × 10 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18; 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $18, 1 board. Checks: cost 18 on one 1x12.
- **Catches:** Fewer-boards option not offered
- **Why:** 1x12 holds all three (91.75) for $18.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: S-333.

## Ties

### SC-322: Equal cost, glue or solid

- **Pieces:** 1 × Top 90 × 9 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $9; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: first option is the solid 1x12.
- **Catches:** Choosing extra work for no saving
- **Why:** 2*9=18 equals the 1x12.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Question:** No written rule for ties. Assumed: fewer boards and no glue first.
- **Status:** cost confirmed. Source: F-161, O-217, S-092, H-043.

### SC-323: Equal cost, one board or two

- **Pieces:** 2 × Shelf 40 × 5 × 0.75
- **Stock:** 1x6 4ft (dimensional) 48 × 5.5 × 0.75, $4; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: first option uses the single 8ft board.
- **Catches:** Random choice between equal prices
- **Why:** 2*4=8 equals one 8ft, which holds both (81.125).
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $12.
- **Question:** No written rule for ties. Assumed fewer boards.
- **Status:** cost confirmed. Source: F-162, O-218, S-247.

### SC-324: Waste must never outweigh money

- **Pieces:** 1 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 tight (dimensional) 96 × 5.5 × 0.75, $8.01; 1x12 loose (dimensional) 96 × 11.25 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: 1x12 loose is bought.
- **Catches:** A waste penalty beating a small price difference
- **Why:** 8.00 &lt; 8.01 although it wastes more.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-163, F-005, O-007, S-010.

### SC-325: A bonus for packed items must not add cost

- **Pieces:** 60 × Peg 5 × 1 × 0.75
- **Stock:** 1x2 A (dimensional) 96 × 1.5 × 0.75, $3; 1x2 B (dimensional) 96 × 1.5 × 0.75, $3.01
- **Expected:** everything is made, $12, 4 boards. Checks: only 1x2 A is bought in the first option.
- **Catches:** An item-count bonus outweighing a one-cent price difference
- **Why:** 5.5 long: 17 per board (17*5.5+2=95.5). 60/17 rounds up to 4. 4*3.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → nothing can be made.
- **Status:** cost confirmed. Source: F-164.

### SC-326: Two boards free of charge, one is wasteful

- **Pieces:** 1 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** Owned 1x12 (dimensional) 30 × 11.25 × 0.75, $9, 1 available, 1 owned; Owned 1x6 (dimensional) 30 × 5.5 × 0.75, $4, 1 available, 1 owned
- **Expected:** everything is made, $0, 1 board. Checks: cost 0; one board only.
- **Catches:** Using a large owned board when a small one does
- **Why:** Both are free and both fit.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $0.
- **Question:** Should the less valuable owned board be used first?
- **Status:** cost confirmed. Source: O-219.

### SC-327: Same glue job with stock listed in another order

- **Pieces:** 1 × Panel 24 × 10.25 × 0.75
- **Stock:** 1x4 (dimensional) 30 × 3.5 × 0.75, $3; 1x8 (dimensional) 30 × 7.25 × 0.75, $7
- **Expected:** everything is made, $10, 2 boards. Checks: same cost as with 1x8 listed first.
- **Catches:** First stock line favoured
- **Why:** 7.25+3.5=10.75 for 10; four 1x4=12; two 1x8=14.
- **If joints use up wood:** $12.00 instead.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $12.
- **Status:** cost confirmed. Source: O-221, S-249, O-055.

### SC-328: Same price different width

- **Pieces:** 1 × p 30 × 3 × 0.75, no glue
- **Stock:** narrow (dimensional) 96 × 3.5 × 0.75, $8; wide (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: one $8 board, either.
- **Catches:** Picks wasteful tie unpredictably
- **Why:** Tie.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Question:** Prefer leaving the larger offcut?
- **Status:** cost confirmed. Source: S-246.

### SC-329: Deterministic rerun

- **Pieces:** 4 × a 40 × 5 × 0.75; 3 × b 20 × 8 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made. Checks: two runs give identical cost and boards.
- **Catches:** Different answer for same input
- **Why:** Invariant.
- **Status:** outcome matches. Source: S-248.

## Settings

### SC-330: Empty project

- **Pieces:** none
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $0, 0 boards. Checks: no boards; cost 0.
- **Catches:** Crash or a purchase for nothing
- **Why:** Nothing is needed.
- **Question:** Should an empty list show a message instead of a $0 plan?
- **Status:** not searched. Source: F-157, O-207, S-233, H-078.

### SC-331: Zero kerf, zero cut margin, perfect tiling

- **Pieces:** 8 × Tile 24 × 24 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Settings:** kerf 0, cut margin 0
- **Expected:** everything is made, $45, 1 board. Checks: 8 tiles on one sheet.
- **Catches:** Settings of 0 replaced by defaults
- **Why:** 2 across 4 along equals 48x96 exactly.
- **Status:** cost confirmed. Source: F-158, S-034.

### SC-332: Cut margin also applies to glued width

- **Pieces:** 1 × Panel 45 × 10 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 1.25
- **Expected:** everything is made, $16, 2 boards. Checks: 3 strips.
- **Catches:** Adding margin only to solid pieces
- **Why:** 10+1.25=11.25 is over the 11 that two strips reach, so 3 strips. Each is 46.25 long, two per board (92.625), so 2 boards.
- **Status:** cost confirmed. Source: F-159.

### SC-333: A very wide kerf changes which boards to buy

- **Pieces:** 4 × Shelf 23 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x6 4ft (dimensional) 48 × 5.5 × 0.75, $4.5
- **Settings:** kerf 1.25
- **Expected:** everything is made, $12.5, 2 boards. Checks: one 8ft board with 3 shelves and one 4ft board with 1.
- **Catches:** Choosing boards with the default kerf
- **Why:** Kerf 1.25: 8ft holds 3 (73; four need 97.75), 4ft holds 1 (two need 48.25). 8+4.5=12.50 against 16 and 18. With the default kerf one 8ft board would do.
- **At other cut margins:** 0 → $8; 0.25 → $9; 1 → $16.
- **Status:** cost confirmed. Source: F-160.

### SC-334: Bigger cut margin pushes a part to the next width

- **Pieces:** 1 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4; 1x12 30in (dimensional) 30 × 11.25 × 0.75, $9
- **Settings:** cut margin 1
- **Expected:** everything is made, $9, 1 board. Checks: 1x12 used.
- **Catches:** Default cut margin used whatever is set
- **Why:** With cut margin 1 the cut is 25x6, wider than 5.5.
- **Status:** cost confirmed. Source: O-210, S-042.

### SC-335: Zero kerf lets two panels share a board

- **Pieces:** 2 × Panel 24 × 7.75 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Settings:** kerf 0
- **Expected:** everything is made, $15, 3 boards. Checks: third board split 2.75 and 2.75.
- **Catches:** Zero kerf replaced by the default in glue-ups only
- **Why:** Cut 8.25=5.5+2.75; without kerf 2x2.75=5.5. A 30 in board yields one 24.5 length.
- **At other cut margins:** 0 → $15; 0.25 → $15; 1 → $20.
- **Status:** cost confirmed. Source: O-211.

### SC-336: Minimum strip raised above a needed offcut

- **Pieces:** 1 × A 24 × 8.5 × 0.75, no glue; 1 × B 24 × 7 × 0.75
- **Stock:** 1x12 30in (dimensional) 30 × 11.25 × 0.75, $10; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $5
- **Settings:** minimum strip 2.5
- **Expected:** everything is made, $20. Checks: no strip under 2.5.
- **Catches:** Setting ignored for offcut strips
- **Why:** A 9.0 leaves 2.125. B 7.5=5.5+2 or 5.375+2.125 is now barred; B needs 2 narrow or 1 wide, each 10.
- **At other cut margins:** 0 → $15; 0.25 → $20; 1 → $20.
- **Status:** cost confirmed. Source: O-213.

### SC-337: Strip minimum equal to the whole board

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4
- **Settings:** minimum strip 5.5
- **Expected:** everything is made, $8, 2 boards. Checks: two strips of exactly 5.5.
- **Catches:** Strict limit at the board width
- **Why:** 11.0=2x5.5, each at the minimum.
- **If joints use up wood:** $12.00 instead.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $12.
- **Status:** cost confirmed. Source: O-216.

### SC-338: Cut margin 0 glue-up exact

- **Pieces:** 1 × p 96 × 11 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin 0
- **Expected:** everything is made, $16, 2 boards. Checks: two strips.
- **Catches:** Cut margin still added to glue width
- **Why:** 5.5+5.5=11.
- **If joints use up wood:** $24.00 instead.
- **Status:** cost confirmed. Source: S-241.

### SC-339: Extreme max joints

- **Pieces:** 1 × p 20 × 40 × 0.75, grain locked
- **Stock:** 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5
- **Settings:** maximum joints 50
- **Expected:** everything is made, $22.5, 5 boards. Checks: 17 strips; 5 boards; finishes quickly.
- **Catches:** Enumeration blows up
- **Why:** 40.5/2.5=16.2 -> 17 strips; 4 per board -> 5 boards $22.5.
- **At other cut margins:** 0 → $18; 0.25 → $22.5; 1 → $22.5.
- **Status:** cost confirmed. Source: S-244.

### SC-340: Settings saved then changed back

- **Pieces:** 2 × p 47.5 × 3 × 0.75, no glue; 1 × q 10 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** kerf 0.125
- **Expected:** everything is made, $11, 2 boards. Checks: with default kerf: 2 boards even after an earlier kerf-0 run.
- **Catches:** Stale constraint between runs
- **Why:** Two 48 cuts cannot share; q (10.5) fits with one of them. Run after a kerf-0 run.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-314.

### SC-341: Huge cut margin rejects everything

- **Pieces:** 1 × a 20 × 3 × 0.75, no glue; 1 × b 30 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 20
- **Expected:** nothing can be made, 0 boards. Checks: both unassigned.
- **Catches:** Crash when nothing fits
- **Why:** cut width 23.
- **Status:** outcome matches. Source: S-315.

### SC-342: Fractional maximum glue joints

- **Pieces:** 1 × Top 20 × 10 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8; Pine 1x8 8ft (dimensional) 96 × 7 × 0.75, $12
- **Settings:** maximum joints 2.5
- **Expected:** input is refused. Checks: a non-integer joint limit is refused or flagged; the run does not silently use 2 joints.
- **Catches:** The number box is read with parseInt, so 2.5 becomes 2 with no message; the user gets a tighter rule than typed
- **Why:** maxGlueJoints is a count. readConstraints uses parseInt, so 2.5 becomes 2 and changes which glue-up is allowed.
- **Question:** Should the number box reject decimals in the UI, or should the app say it rounded?
- **Status:** not searched. Source: H-022, O-206, S-238.

### SC-343: Huge cut margin turns a solid piece into a glue-up

- **Pieces:** 1 × Shelf 10 × 3 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Settings:** cut margin 10
- **Expected:** everything is made, $8, 1 board. Checks: four strips, three joints; strips are 20 long and total at least 13 wide.
- **Catches:** An cut margin of 10 inches must be added to both length and width
- **Why:** Cut size is 20 x 13. Four 3.5 strips give 14. 4*20 + 3*0.125 = 80.375, so all four come from one 96 board.
- **Status:** cost confirmed, corrected during the merge. Source: H-027.

### SC-344: Zero kerf lets ten pieces fit exactly

- **Pieces:** 20 × Shelf 9.1 × 2 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Settings:** kerf 0
- **Expected:** everything is made, $16, 2 boards. Checks: two boards are used; no more than ten pieces on a board; exact 96.0 fit is accepted, not rejected by float rounding.
- **Catches:** With kerf 0 ten 9.6-inch cuts fill a 96-inch board exactly; a float sum may reject the tenth piece, so the boundary case tests that it is accepted
- **Why:** Cut length 9.1 + 0.5 = 9.6. Ten cuts: 10 * 9.6 = 96.0 with no kerf. 20 pieces need 2 boards at 10 each. Cost 2 * 8 = 16.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $24.
- **Question:** Is a cut that ends exactly at the board end allowed? Under the rule it should be, but the result depends on float comparison.
- **Status:** cost confirmed. Source: H-028.

### SC-345: Blank kerf field falls back to default

- **Pieces:** 20 × Shelf 9.1 × 2 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Settings:** kerf (blank)
- **Expected:** everything is made, $24, 3 boards. Checks: the kerf used is 0.125, not 0; the result matches the default-kerf scenario.
- **Catches:** readConstraints replaces a blank kerf with 0.125; the result should match H-029, not a zero-kerf result
- **Why:** A blank kerf becomes the default 0.125 in readConstraints, so nine per board and three boards, cost 24.
- **Question:** Should a blank kerf fall back to the default silently, or should the field be required?
- **Status:** not searched. Source: H-030, S-239.

## Fractions and rounding

### SC-346: Three thirds across a board

- **Pieces:** 3 × Slat 30 × 3.3333333333333335 × 0.75, no glue
- **Stock:** Board 11.75 (dimensional) 36 × 11.75 × 0.75, $9
- **Expected:** everything is made, $9, 1 board. Checks: 3 slats side by side.
- **Catches:** Floating-point sum rejecting an exact fit
- **Why:** 3.8333*3+0.25=11.75 exactly.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $18.
- **Status:** cost confirmed. Source: F-135.

### SC-347: Three metric widths that all print as 3.50

- **Pieces:** 1 × Panel 90 × 9 × 0.75
- **Stock:** 88.9 mm (dimensional) 96 × 3.5 × 0.75, $5, 2 available; 88.96 mm (dimensional) 96 × 3.5025 × 0.75, $6, 1 available; 89 mm (dimensional) 96 × 3.5045 × 0.75, $50, 1 available
- **Expected:** everything is made, $16, 3 boards. Checks: two 88.9 mm and one 88.96 mm.
- **Catches:** Recipes named by rounded width overwriting each other
- **Why:** Three strips cover 10.25, over 9.5; two reach 7. Cheapest three boards: 5+5+6.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-137.

### SC-348: Cents that do not add up in binary

- **Pieces:** 3 × Shelf 90 × 5 × 0.75
- **Stock:** Penny board (dimensional) 96 × 5.5 × 0.75, $0.1
- **Expected:** everything is made, $0.3, 3 boards. Checks: total is exactly 0.30.
- **Catches:** Showing 0.30000000000000004
- **Why:** 3*0.10.
- **At other cut margins:** 0 → $0.3; 0.25 → $0.3; 1 → $0.4.
- **Status:** cost confirmed. Source: F-138, S-215.

### SC-349: Many exact fits accumulate error

- **Pieces:** 20 × Block 4.1 × 5 × 0.75
- **Stock:** Board 94.375 (dimensional) 94.375 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: 20 blocks on one board.
- **Catches:** Small tolerance errors adding up over twenty pieces
- **Why:** 4.6*20=92 plus 19*0.125=2.375 is 94.375.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-139.

### SC-350: Tiny tolerances must not stack into a real overrun

- **Pieces:** 20 × Block 4.1 × 5 × 0.75
- **Stock:** Board 94.36 (dimensional) 94.36 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: no board holds 20 blocks.
- **Catches:** Giving each piece its own tolerance
- **Why:** 94.375 is 0.015 over 94.36.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $16.
- **Status:** cost confirmed. Source: F-140.

### SC-351: Three thirds make a whole

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** Third (dimensional) 30 × 3.6666666666666665 × 0.75, $3
- **Expected:** everything is made, $9, 3 boards. Checks: 3 strips.
- **Catches:** Float sum just over the limit
- **Why:** 3 x 3.666667 = 11.
- **If joints use up wood:** $12.00 instead.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $12.
- **Question:** What tolerance should fits use? 1/64 in would be far below saw accuracy.
- **Status:** cost confirmed. Source: O-183, O-187.

### SC-352: Sixteenths add up exactly

- **Pieces:** 1 × A 20.1875 × 3 × 0.75, no glue; 1 × B 26.6875 × 3 × 0.75, no glue
- **Stock:** Board (dimensional) 48 × 3.5 × 0.75, $4
- **Expected:** everything is made, $4, 1 board. Checks: both on one board.
- **Catches:** Rounding inputs to eighths
- **Why:** 20.6875+27.1875+0.125=48.0.
- **At other cut margins:** 0 → $4; 0.25 → $4; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-184.

### SC-353: One sixteenth too much

- **Pieces:** 1 × A 20.25 × 3 × 0.75, no glue; 1 × B 26.6875 × 3 × 0.75, no glue
- **Stock:** Board (dimensional) 48 × 3.5 × 0.75, $4
- **Expected:** everything is made, $8, 2 boards. Checks: one part per board.
- **Catches:** Rounding hides a real miss
- **Why:** 48.0625 > 48.
- **At other cut margins:** 0 → $4; 0.25 → $4; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-185.

### SC-354: Decimal kerf and cut margin add up in theory

- **Pieces:** 3 × A 8 × 1 × 0.75, no glue
- **Stock:** Board (dimensional) 24.5 × 1.1 × 0.75, $2
- **Settings:** cut margin 0.1, kerf 0.1
- **Expected:** everything is made, $2, 1 board. Checks: 3 parts on one board.
- **Catches:** 0.1+0.2 style errors turn a fit into a miss
- **Why:** With cut margin 0.1 and kerf 0.1: 3x8.1+0.2=24.5 exactly, width 1.1 exactly.
- **Status:** cost confirmed. Source: O-186.

### SC-355: Rounded down thirds

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75
- **Stock:** Third (dimensional) 30 × 3.66 × 0.75, $3
- **Expected:** everything is made, $12, 4 boards. Checks: strips sum to at least 11.
- **Catches:** Tolerance hides a 0.01 miss, or a harmless miss costs a board
- **Why:** 3x3.66=10.98 &lt; 11, so a fourth board by the strict rule.
- **At other cut margins:** 0 → $9; 0.25 → $9; 1 → $12.
- **Question:** Should 0.02 be forgiven, since cut margin is 0.5?
- **Status:** cost confirmed. Source: O-188.

### SC-356: Fraction of a cent between two plans

- **Pieces:** 3 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** A (dimensional) 30 × 5.5 × 0.75, $3.333; B (dimensional) 96 × 5.5 × 0.75, $10
- **Expected:** everything is made, $9.999, 3 boards. Checks: cheapest option is three A boards.
- **Catches:** Comparing rounded costs
- **Why:** 9.999 &lt; 10; both show as 10.00.
- **At other cut margins:** 0 → $10; 0.25 → $10; 1 → nothing can be made.
- **Question:** Should prices be limited to whole cents? Then this is a tie and the single board is nicer.
- **Status:** cost confirmed. Source: O-189.

### SC-357: Metric sizes typed as inches decimals

- **Pieces:** 2 × Shelf 23.622 × 5 × 0.75, no glue
- **Stock:** 1219 mm board (dimensional) 48.369 × 5.5 × 0.75, $6
- **Expected:** everything is made, $6, 1 board. Checks: both on one board.
- **Catches:** Losing precision on long decimals
- **Why:** 2x24.122+0.125=48.369 exactly.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-190, S-212.

### SC-358: Tenth-inch parts sum exactly to the board

- **Pieces:** 1 × p 0.1 × 2 × 0.75, no glue; 1 × q 0.2 × 2 × 0.75, no glue
- **Stock:** b (dimensional) 1.425 × 2.5 × 0.75, $1
- **Expected:** everything is made, $1, 1 board. Checks: both on one board.
- **Catches:** Float accumulation
- **Why:** (0.1+0.5)+(0.2+0.5)+0.125=1.425.
- **At other cut margins:** 0 → $1; 0.25 → $1; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-208.

### SC-359: Width sum 0.1+0.2 style

- **Pieces:** 1 × p 20 × 9.4 × 0.75
- **Stock:** a (dimensional) 24 × 3.3 × 0.75, $1, 1 available; b (dimensional) 24 × 6.6 × 0.75, $2, 1 available
- **Expected:** everything is made, $3, 2 boards. Checks: glued 3.3+6.6.
- **Catches:** Glue sum loses to float error
- **Why:** 3.3+6.6=9.899999999999999 vs 9.9.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $3; 0.25 → $3; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-209.

### SC-360: Millimetres typed as inches

- **Pieces:** 1 × side 600 × 300 × 18, no glue
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** nothing can be made, 0 boards. Checks: unassigned, no crash or hang.
- **Catches:** User enters mm by mistake
- **Why:** 18in thick.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-213.

### SC-361: Centimetres typed as inches with glue

- **Pieces:** 1 × top 180 × 90 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** nothing can be made, 0 boards. Checks: quick unassigned.
- **Catches:** Huge widths enumerate endlessly
- **Why:** 180>96.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Status:** outcome matches. Source: S-214.

### SC-362: Very small kerf

- **Pieces:** 2 × p 47.5 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** kerf 0.001
- **Expected:** everything is made, $11, 2 boards. Checks: 2 boards.
- **Catches:** Precision with 0.001 kerf
- **Why:** 48+48+.001>96.
- **At other cut margins:** 0 → $5.5; 0.25 → $5.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-216.

## Names and duplicates

### SC-363: Same name, two lengths, separate limits

- **Pieces:** 1 × Long 90 × 5 × 0.75; 4 × Short 40 × 5 × 0.75
- **Stock:** Oak (dimensional) 96 × 5.5 × 0.75, $8, 1 available; Oak (dimensional) 48 × 5.5 × 0.75, $5, 5 available
- **Expected:** everything is made, $28, 5 boards. Checks: one 96 board and four 48 boards.
- **Catches:** One shared limit for stocks with equal names
- **Why:** Long takes the only 96 board. Each 48 board holds one Short. 8+20.
- **At other cut margins:** 0 → $28; 0.25 → $28; 1 → 1 of 5 not made, $23.
- **Status:** cost confirmed. Source: F-165, O-224.

### SC-364: Names that differ only in punctuation

- **Pieces:** 4 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 A (dimensional) 96 × 5.5 × 0.75, $5, 1 available; 1x6-A (dimensional) 96 × 5.5 × 0.75, $8, 3 available
- **Expected:** everything is made, $29, 4 boards. Checks: one "1x6 A" and three "1x6-A".
- **Catches:** Limits merged after symbols are stripped from names
- **Why:** 5+3*8, one shelf per board.
- **At other cut margins:** 0 → $29; 0.25 → $29; 1 → 1 of 4 not made, $29.
- **Status:** cost confirmed. Source: F-166.

### SC-365: Two Persian names of equal length

- **Pieces:** 3 × Shelf 90 × 5 × 0.75
- **Stock:** بلوط (dimensional) 96 × 5.5 × 0.75, $5, 1 available; گردو (dimensional) 96 × 5.5 × 0.75, $9, 2 available
- **Expected:** everything is made, $23, 3 boards. Checks: one and two boards of the two stocks; names shown unchanged.
- **Catches:** Non-Latin names all becoming the same key
- **Why:** 5+2*9.
- **At other cut margins:** 0 → $23; 0.25 → $23; 1 → 1 of 3 not made, $23.
- **Status:** cost confirmed. Source: F-167.

### SC-366: Same name and price, different sizes

- **Pieces:** 1 × Long 90 × 5 × 0.75, no glue; 1 × Square 40 × 10 × 0.75, no glue
- **Stock:** Pine (dimensional) 96 × 5.5 × 0.75, $8; Pine (dimensional) 48 × 11.25 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: shopping list shows two separate lines with their sizes.
- **Catches:** Shopping list merging two different boards into 2x one of them
- **Why:** Long needs the 96, Square (10.5 wide) the 11.25 board.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → 1 of 2 not made, $8.
- **Status:** cost confirmed. Source: F-168, S-252.

### SC-367: Two parts of identical size with different names

- **Pieces:** 1 × Left side 30 × 5 × 0.75; 1 × Right side 30 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: the board shows one Left side and one Right side.
- **Catches:** Cut diagram labelling both with the first name
- **Why:** Two 30.5 parts take 61.125.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-169, H-100.

### SC-368: Two parts with one name, one impossible

- **Pieces:** 1 × Rail 40 × 5 × 0.75; 1 × Rail 100 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** only part can be made, $8, 1 board. Checks: the 40 inch Rail is made; the 100 inch Rail is unassigned.
- **Catches:** Matching unassigned pieces by name
- **Why:** 100.5 over 96.
- **At other cut margins:** 0 → 1 of 2 not made, $8; 0.25 → 1 of 2 not made, $8; 1 → 1 of 2 not made, $8.
- **Status:** cost confirmed. Source: F-170.

### SC-369: Nameless pieces and stock

- **Pieces:** 1 × (no name) 30 × 5 × 0.75; 1 × (no name) 20 × 5 × 0.75
- **Stock:** (no name) (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: both pieces listed with their sizes.
- **Catches:** Lost pieces when names are empty
- **Why:** 30.5+0.125+20.5=51.125.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → $8.
- **Status:** cost confirmed. Source: F-171, S-255, H-093.

### SC-370: Names that are JavaScript keywords

- **Pieces:** 2 × constructor 90 × 5 × 0.75
- **Stock:** __proto__ (dimensional) 96 × 5.5 × 0.75, $5, 1 available; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $13, 2 boards. Checks: one of each board.
- **Catches:** Object keys such as __proto__ breaking the limits
- **Why:** Limit 1 on the $5 board, then $8.
- **At other cut margins:** 0 → $13; 0.25 → $13; 1 → $21.
- **Status:** cost confirmed. Source: F-172.

### SC-371: Two entries of one name, one partly owned

- **Pieces:** 3 × Shelf 90 × 5 × 0.75
- **Stock:** 1x6 (dimensional) 96 × 5.5 × 0.75, $8, 1 available, 1 owned; 1x6 (dimensional) 96 × 5.5 × 0.75, $6, 2 available
- **Expected:** everything is made, $12, 3 boards. Checks: 1 owned and 2 bought at 6.
- **Catches:** Owned count leaking to the other entry
- **Why:** 0+6+6; supply is exactly 3.
- **At other cut margins:** 0 → $12; 0.25 → $12; 1 → 1 of 3 not made, $12.
- **Status:** cost confirmed. Source: F-173.

### SC-372: Same name, both owned, different lengths

- **Pieces:** 1 × Long 90 × 5 × 0.75; 2 × Short 40 × 5 × 0.75
- **Stock:** Scrap (dimensional) 96 × 5.5 × 0.75, $8, 1 available, 1 owned; Scrap (dimensional) 48 × 5.5 × 0.75, $5, 2 available, 2 owned
- **Expected:** everything is made, $0, 3 boards. Checks: all 3 owned boards used; nothing bought.
- **Catches:** Owned limits merged by name
- **Why:** One 96 and two 48 boards, all free.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → 1 of 3 not made, $0.
- **Status:** cost confirmed. Source: F-174.

### SC-373: Two different parts with the same name

- **Pieces:** 1 × Shelf 24 × 5 × 0.75, no glue; 1 × Shelf 40 × 5 × 0.75, no glue
- **Stock:** 1x6x6 (dimensional) 72 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: one 24 and one 40 long Shelf in the plan.
- **Catches:** Merging parts by name
- **Why:** 24.5+40.5+0.125=65.125 &lt;= 72.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-222, S-250, H-091.

### SC-374: Two stock lines with the same name, different price

- **Pieces:** 3 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6 (dimensional) 30 × 5.5 × 0.75, $3, 1 available; 1x6 (dimensional) 30 × 5.5 × 0.75, $5
- **Expected:** everything is made, $13, 3 boards. Checks: one board at 3 and two at 5.
- **Catches:** Looking up the price by name
- **Why:** 3+5+5=13.
- **At other cut margins:** 0 → $13; 0.25 → $13; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-223, S-251.

### SC-375: Names with markup and quotes

- **Pieces:** 1 × &lt;img src=x onerror=alert(1)> 24 × 5 × 0.75, no glue; 1 × Side "A" & 3/4" 24 × 5 × 0.75, no glue
- **Stock:** 1x6x6 (dimensional) 72 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: names shown as plain text; no script runs.
- **Catches:** Broken page or script injection
- **Why:** 49.125 &lt;= 72.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-225, S-254, H-094.

### SC-376: Names that look like internal keys

- **Pieces:** 1 × __proto__ 24 × 5 × 0.75, no glue; 1 × constructor 24 × 5 × 0.75, no glue
- **Stock:** toString (dimensional) 72 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: both parts listed.
- **Catches:** Object key collisions
- **Why:** 49.125 &lt;= 72.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-226.

### SC-377: Empty and non-English names

- **Pieces:** 1 × (no name) 24 × 5 × 0.75, no glue; 1 × قفسه 24 × 5 × 0.75, no glue
- **Stock:** چوب (dimensional) 72 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: both parts in the plan, each identifiable.
- **Catches:** Dropping unnamed parts
- **Why:** 49.125 &lt;= 72.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Question:** Is an empty name allowed, and what is shown?
- **Status:** cost confirmed. Source: O-227, H-092.

### SC-378: Copy number names collide with a real name

- **Pieces:** 2 × Leg 24 × 5 × 0.75, no glue; 1 × Leg 2 30 × 5 × 0.75, no glue
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $8, 1 board. Checks: two 24 in parts and one 30 in part.
- **Catches:** Generated name "Leg 2" confused with a part called "Leg 2"
- **Why:** 24.5x2+30.5+0.25=79.75 &lt;= 96.
- **At other cut margins:** 0 → $8; 0.25 → $8; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-228.

### SC-379: Identical pieces entered as two rows

- **Pieces:** 2 × leg 30 × 3 × 0.75, no glue; 2 × leg 30 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $11, 2 boards. Checks: 4 legs placed.
- **Catches:** Duplicate rows lose quantity
- **Why:** 3 per board.
- **At other cut margins:** 0 → $11; 0.25 → $11; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-253, H-090.

## Invalid input

### SC-380: Negative piece length

- **Pieces:** 1 × Shelf -36 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Negative size treated as tiny piece
- **Why:** A length must be above 0.
- **Status:** not searched. Source: F-141, H-001.

### SC-381: Negative piece quantity

- **Pieces:** 1 × Shelf 36 × 5 × 0.75; -2 × Ghost 36 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** A negative demand lowering the cost of other pieces
- **Why:** Quantity must be 1 or more.
- **Status:** not searched. Source: F-145.

### SC-382: Text in a dimension

- **Pieces:** 1 × Shelf abc × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** NaN spreading to a $0 plan
- **Why:** Not a number.
- **Status:** not searched. Source: F-146, S-220.

### SC-383: Missing thickness

- **Pieces:** 1 × Shelf 36 × 5 × (blank)
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Undefined matching anything
- **Why:** Thickness is required.
- **Status:** not searched. Source: F-147, O-195, S-222.

### SC-384: Negative stock price

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** Refund board (dimensional) 96 × 5.5 × 0.75, $-3
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** The solver buys endless boards to earn money
- **Why:** A price below 0 makes the minimum unbounded.
- **Status:** not searched. Source: F-148, O-199, S-226, H-017.

### SC-385: Unknown stock type

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** Mystery (veneer) 96 × 5.5 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Falling back to per-board price
- **Why:** Only dimensional, hardwood and sheet exist.
- **Status:** not searched. Source: F-149, O-201, S-232, H-015.

### SC-386: More owned than exist

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** 1x6 (dimensional) 96 × 5.5 × 0.75, $8, 2 available, 3 owned
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Owned count above quantity
- **Why:** onHand counts inside quantity.
- **Status:** not searched. Source: F-150, O-143, S-169, H-011.

### SC-387: Negative kerf

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** kerf -0.125
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Cuts that create wood
- **Why:** Kerf must be 0 or more.
- **Status:** not searched. Source: F-151, O-204, S-235, H-020.

### SC-388: Negative cut margin

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Settings:** cut margin -1
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Pieces cut smaller than asked
- **Why:** Cut margin must be 0 or more.
- **Status:** not searched. Source: F-152, O-205, S-236, H-023.

### SC-389: Zero-width stock

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** Line (dimensional) 96 × 0 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Division by zero or an endless loop
- **Why:** Width must be above 0.
- **Status:** not searched. Source: F-153, S-228, H-019.

### SC-390: Infinite board length

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** Endless (dimensional) Infinity × 5.5 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Endless packing loop
- **Why:** Length must be finite. JSON carries it as text.
- **Status:** not searched. Source: F-154.

### SC-391: Numbers typed as text

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** "36"+0.5 becoming "360.5"
- **Why:** Text added to a number joins instead of adding.
- **Question:** Convert clean numeric text, or reject? A wrong size must never result.
- **Status:** not searched. Source: F-155, O-194.

### SC-392: Fractional stock quantity

- **Pieces:** 1 × Shelf 36 × 5 × 0.75
- **Stock:** 1x6 (dimensional) 96 × 5.5 × 0.75, $8, 1.5 available
- **Expected:** input is refused. Checks: a clear error names the bad field; no plan is shown.
- **Catches:** Half a board
- **Why:** Boards are whole.
- **Status:** not searched. Source: F-156, O-203, S-231.

### SC-393: Negative width piece

- **Pieces:** 1 × X 24 × -5 × 0.75; 1 × Y 24 × 5 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** input is refused. Checks: message names width; no plan is shown.
- **Catches:** Negative area makes room for other parts
- **Why:** Width must be above 0.
- **Status:** not searched. Source: O-192, S-218.

### SC-394: Zero thickness on both sides

- **Pieces:** 1 × X 24 × 5 × 0
- **Stock:** Z (dimensional) 30 × 5.5 × 0, $4
- **Expected:** input is refused. Checks: message names thickness; no plan is shown.
- **Catches:** Matching thickness 0 to 0
- **Why:** 0 equals 0 but is not a board.
- **Status:** not searched. Source: O-193, S-219.

### SC-395: Negative on hand

- **Pieces:** 1 × X 24 × 5 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4, -1 owned
- **Expected:** input is refused. Checks: message names on hand; no plan is shown.
- **Catches:** Negative owned count raises the cost
- **Why:** Must be 0 or more.
- **Status:** not searched. Source: O-202, S-230, H-012.

### SC-396: Quantity beyond reason

- **Pieces:** 1000000000 × X 24 × 5 × 0.75
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4
- **Expected:** input is refused. Checks: a clear limit message, no freeze; no plan is shown.
- **Catches:** Browser freeze
- **Why:** A billion pieces cannot be expanded one by one.
- **Question:** What is the largest supported job?
- **Status:** not searched. Source: O-209, S-318, H-081.

### SC-397: Fraction typed as text

- **Pieces:** 1 × p 3 1/2 × 3 × 0.75
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** input is refused. Checks: refused with a message naming the field.
- **Catches:** Bad piece value accepted silently: imperial fraction string must be parsed or refused, never read as 3
- **Why:** imperial fraction string must be parsed or refused, never read as 3
- **Question:** Is an accepted parse of 3 1/2 = 3.5 preferable to refusing?
- **Status:** not searched. Source: S-221.

### SC-398: Negative stock quantity

- **Pieces:** 1 × p 20 × 3 × 0.75
- **Stock:** b (dimensional) 96 × 3.5 × 0.75, $5, -1 available
- **Expected:** input is refused. Checks: refused with a message.
- **Catches:** negative stock
- **Why:** negative stock
- **Status:** not searched. Source: S-229.

### SC-399: Negative max joints

- **Pieces:** 1 × p 20 × 3 × 0.75
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** maximum joints -1
- **Expected:** input is refused. Checks: refused or default applied, never used as typed.
- **Catches:** nonsense
- **Why:** nonsense
- **Question:** Refuse or fall back to default?
- **Status:** not searched. Source: S-237, H-021.

### SC-400: Scientific notation price

- **Pieces:** 1 × p 20 × 3 × 0.75
- **Stock:** b (dimensional) 96 × 3.5 × 0.75, $1e3
- **Expected:** everything is made, $1000, 1 board. Checks: price read as 1000 or refused, never 1.
- **Catches:** 1e3 price misread
- **Why:** 1e3=1000.
- **Question:** Accept or refuse?
- **Status:** not searched. Source: S-319.

### SC-401: Zero piece length

- **Pieces:** 1 × Shelf 0 × 3 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Expected:** input is refused. Checks: no board is bought for a zero-length piece; the same zero-length row gets the same treatment from typed input and from pasted input.
- **Catches:** Zero length is accepted by the table reader (only NaN is skipped) but the paste path drops it; the two paths should agree
- **Why:** A zero-length piece has no cut to make; parsePastedPieces filters length>0 while readPiecesFromTable only skips NaN.
- **Question:** Should a zero-length row be refused with a message, or silently ignored like a blank row?
- **Status:** not searched. Source: H-002, O-191, S-217, F-142.

### SC-402: Blank width cell in one of three piece rows

- **Pieces:** 2 × Side 30 × 11 × 0.75; 1 × Top 28 × (blank) × 0.75; 1 × Shelf 27 × 11 × 0.75
- **Stock:** Pine 1x12 8ft (dimensional) 96 × 12 × 0.75, $28
- **Expected:** input is refused. Checks: the user is told the Top row has no width; the result does not present the Top piece as made or ignored without a message.
- **Catches:** An empty number cell is parsed as NaN and the row is dropped without a message; the other rows must not be quietly reported as the whole job
- **Why:** readPiecesFromTable skips any row where width is NaN, so the Top piece disappears with no unassigned entry.
- **Question:** A silently dropped row can make a job look complete. Should the row be refused or shown as unassigned with a reason?
- **Status:** not searched. Source: H-003.

### SC-403: Pasted length with trailing text reads as a number

- **Pieces:** 1 × Shelf 12abc × 8 × 0.75
- **Stock:** Pine 1x12 8ft (dimensional) 96 × 12 × 0.75, $28
- **Expected:** input is refused. Checks: the pasted row is refused or flagged as not a number; the piece is not cut as 12 inches without notice.
- **Catches:** parseFloat accepts '12abc' as 12, so a typo in a pasted sheet silently cuts the wrong length
- **Why:** parseFloat('12abc') returns 12. The row would be cut as 12 inches while the user wrote something else.
- **Status:** not searched. Source: H-004.

### SC-404: Decimal comma from a locale is read as a whole number

- **Pieces:** 1 × Shelf 12,5 × 8 × 0.75
- **Stock:** Pine 1x12 8ft (dimensional) 96 × 12 × 0.75, $28
- **Expected:** input is refused. Checks: a decimal comma is either read as 12.5 or refused; the result never shows a 12-inch cut for a 12,5 entry.
- **Catches:** A pasted '12,5' (decimal comma, common in Spanish and Persian locales) must not become 12; a locale slip should not change the cut
- **Why:** parseFloat('12,5') returns 12. Accepting 12,5 as 12.5 would be a locale decision the app has not made.
- **Question:** Should the paste path accept a decimal comma, or refuse it and say so? Deciding this is a product choice.
- **Status:** not searched. Source: H-005, S-320.

### SC-405: Pasted Infinity becomes an endless piece

- **Pieces:** 1 × Shelf Infinity × 8 × 0.75
- **Stock:** Pine 1x12 8ft (dimensional) 96 × 12 × 0.75, $28
- **Expected:** input is refused. Checks: the job does not hang or loop on an infinite length; the row is refused with a message.
- **Catches:** parseFloat('Infinity') gives Infinity, which passes the length>0 filter and reaches the optimizer
- **Why:** Infinity > 0 is true, so the paste filter keeps it. No stock can hold it, but the run should end with a clear refusal, not a timeout.
- **Status:** not searched. Source: H-006, O-208, S-317.

### SC-406: Pasted NaN text row next to valid rows

- **Pieces:** 1 × Shelf 30 × 11 × 0.75; 1 × Bad NaN × 11 × 0.75
- **Stock:** Pine 1x12 8ft (dimensional) 96 × 12 × 0.75, $28
- **Expected:** input is refused. Checks: the user is told the row named Bad was not read; if the valid row is made, it is not counted as the whole requested job.
- **Catches:** A row that says NaN is dropped by the paste filter; the valid rows must still give the right result and the dropped row must be reported
- **Why:** NaN > 0 is false, so parsePastedPieces drops the row with no sign. The user asked for two pieces but would see one.
- **Question:** Should a partly readable paste succeed with a warning, or be refused until fixed?
- **Status:** not searched. Source: H-007.

### SC-407: Piece quantity typed as zero

- **Pieces:** 0 × Shelf 90 × 3 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Expected:** input is refused. Checks: no board is bought for a piece with quantity 0; the quantity 0 is not silently changed to 1.
- **Catches:** readPiecesFromTable turns quantity 0 into 1 (parseInt('0') \|\| 1), so a zero request buys a board
- **Why:** Zero pieces asked for should mean nothing to buy. The code's \|\| 1 makes it one piece, costing 8 for a board the user did not want.
- **Question:** Should quantity 0 be refused, or accepted as 'skip this row'? The brief's rule says quantity defaults to 1 only when missing.
- **Status:** not searched. Source: H-008, F-143, O-196, S-223.

### SC-408: Negative piece quantity

- **Pieces:** -2 × Shelf 90 × 3 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Expected:** input is refused. Checks: the job is refused for a negative quantity; no board is bought for -2 pieces.
- **Catches:** parseInt('-2') is truthy, so a negative quantity passes through to the optimizer
- **Why:** Quantity must be a whole number of at least 1 (or 0 at most). A negative count is not a valid request.
- **Status:** not searched. Source: H-009, O-198, S-224.

### SC-409: Fractional piece quantity is silently truncated

- **Pieces:** 2.7 × Shelf 90 × 3 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Expected:** input is refused. Checks: a fractional quantity is refused or flagged; if the job runs, it is not shown as 2.7 pieces.
- **Catches:** parseInt('2.7') returns 2 with no message; a user who typed 2.7 should be told
- **Why:** parseInt drops the .7 without notice. A count of pieces must be a whole number.
- **Status:** not searched. Source: H-010, F-144, O-197, S-225.

### SC-410: Fractional on-hand count

- **Pieces:** 1 × Shelf 90 × 3 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8, 1.5 owned
- **Expected:** input is refused. Checks: the stock is refused for a fractional onHand; the result does not show 1.5 owned boards.
- **Catches:** onHand 1.5 from a paste would be parsed by parseInt as 1; a fraction of an owned board is meaningless
- **Why:** stock-form rejects non-integer onHand, while readStockFromTable truncates it with parseInt. The two paths disagree.
- **Status:** not searched. Source: H-013.

### SC-411: Stock type with wrong capital letter

- **Pieces:** 1 × Top 40 × 5 × 1
- **Stock:** Walnut 6/4 (Hardwood) 48 × 6 × 1, $5
- **Expected:** input is refused. Checks: the stock is refused with the list of valid types; the board is not priced as $5 per board or per board-foot by guess.
- **Catches:** 'Hardwood' does not match the valid type 'hardwood'; a typed capital must not price the board as dimensional by accident
- **Why:** createStockItem requires an exact match against dimensional, hardwood or sheet. Priced as per-board-foot it would cost 10; as per-board it would cost 5.
- **Status:** not searched. Source: H-014.

### SC-412: Blank stock price row

- **Pieces:** 1 × Shelf 90 × 3 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $(blank)
- **Expected:** input is refused. Checks: the user is told the stock row has no price; the piece is not reported as made from a board with an invented price.
- **Catches:** A stock row with no price is parsed as NaN and silently dropped, so a cheaper board may be missing from the answer without notice
- **Why:** readStockFromTable skips the row when price is NaN, which leaves the piece with no stock at all. The result would be 'none' with no reason.
- **Question:** Should a row with no price be refused, or be shown as missing so the user can fix it?
- **Status:** not searched. Source: H-016, O-200, S-227.

### SC-413: Stock with blank name

- **Pieces:** 1 × Shelf 90 × 3 × 0.75
- **Stock:** (no name) (dimensional) 96 × 3.5 × 0.75, $8
- **Expected:** input is refused. Checks: a stock row with an empty name is refused or given a clear label; the shopping list does not show an unnamed line.
- **Catches:** stock-form requires a name but readStockFromTable accepts an empty one; an unnamed board cannot be shown on the shopping list
- **Why:** Stock name is required in the form. The table path allows blank names, which the rule does not allow.
- **Question:** Should an unnamed stock row be refused, or auto-named like 'Stock 1'?
- **Status:** not searched. Source: H-018.

### SC-414: Empty job: no pieces and no stock

- **Pieces:** none
- **Stock:** none
- **Expected:** input is refused. Checks: the run is refused or shows an empty-state message; the optimizer is not run on nothing.
- **Catches:** Both lists empty is a job with nothing to do; the app should refuse or show an empty state, not run the optimizer
- **Why:** No input at all.
- **Question:** Should an empty job be refused or shown as an empty result?
- **Status:** not searched. Source: H-079.

## Large jobs

### SC-415: Two hundred slats

- **Pieces:** 200 × Slat 30 × 2 × 0.75
- **Stock:** 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5
- **Expected:** everything is made, $301.5, 67 boards. Checks: 200 assigned; 67 boards.
- **Catches:** Slow or wrong counting at large quantity
- **Why:** 3 per board (91.75). 200/3 rounds up to 67. 67*4.50.
- **At other cut margins:** 0 → $301.5; 0.25 → $301.5; 1 → $603.
- **Status:** cost confirmed. Source: F-130, S-202.

### SC-416: A thousand shelves

- **Pieces:** 1000 × Shelf 30 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $2672, 334 boards. Checks: 1000 assigned; answers in reasonable time.
- **Catches:** Time-out or rounding drift
- **Why:** 3 per board, 334 boards, times 8.
- **Status:** not searched. Source: F-131, O-176, H-080.

### SC-417: Twenty different parts on sheets and boards

- **Pieces:** 2 × Part 1 30 × 23 × 0.75, no glue; 1 × Part 2 34 × 22 × 0.75, no glue; 3 × Part 3 33 × 11 × 0.75, no glue; 2 × Part 4 28 × 15 × 0.75, no glue; 4 × Part 5 20 × 9 × 0.75, no glue; 4 × Part 6 18 × 7 × 0.75, no glue; 2 × Part 7 45 × 5 × 0.75, no glue; 2 × Part 8 60 × 11 × 0.75, no glue; 1 × Part 9 72 × 10 × 0.75, no glue; 3 × Part 10 12 × 12 × 0.75, no glue; 4 × Part 11 16 × 6 × 0.75, no glue; 2 × Part 12 24 × 14 × 0.75, no glue; 1 × Part 13 40 × 13 × 0.75, no glue; 2 × Part 14 36 × 8 × 0.75, no glue; 1 × Part 15 22 × 20 × 0.75, no glue; 2 × Part 16 50 × 4 × 0.75, no glue; 6 × Part 17 14 × 3 × 0.75, no glue; 1 × Part 18 26 × 17 × 0.75, no glue; 2 × Part 19 31 × 10 × 0.75, no glue; 1 × Part 20 44 × 19 × 0.75, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18; 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made. Checks: all 46 pieces assigned once; no overlap on any board; cost is at least 138.92.
- **Catches:** Pattern cap losing combinations or pieces
- **Why:** Parts with margin cover 14225.00 square inches. The cheapest stock per area is plywood at 45/4608, so no valid plan can cost less than 138.92. The best cost was not worked out by hand.
- **Status:** outcome matches. Source: F-133.

### SC-418: Many sheets, each holding a mixed set

- **Pieces:** 20 × Tall door 60 × 23 × 0.75, no glue, grain locked; 30 × Small door 34 × 15 × 0.75, no glue, grain locked
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $450, 10 boards. Checks: 10 sheets, each 2 Tall and 3 Small.
- **Catches:** Repeating a pattern many times without leftover error
- **Why:** Tall doors: at most 2 per sheet (60.5 along, 23.5 across), so 10 sheets minimum. Each has room for 3 Small (95.125 long, 46.75 wide).
- **At other cut margins:** 0 → $450; 0.25 → $450; 1 → $900.
- **Status:** cost confirmed. Source: F-134.

### SC-419: Fifty panels at full strip width

- **Pieces:** 50 × Panel 24 × 10.5 × 0.75
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $272, 34 boards. Checks: every panel has 2 strips of 5.5.
- **Catches:** Heuristic fallback losing boards on large glue jobs
- **Why:** 50x11=550 of width / 16.5 per board = 33.33, so 34.
- **If joints use up wood:** $296.00 instead.
- **At other cut margins:** 0 → $272; 0.25 → $272; 1 → $304.
- **Status:** cost confirmed. Source: O-177, O-054.

### SC-420: Forty lines that are all the same size

- **Pieces:** 1 × Part 1 24 × 5 × 0.75, no glue; 1 × Part 2 24 × 5 × 0.75, no glue; 1 × Part 3 24 × 5 × 0.75, no glue; 1 × Part 4 24 × 5 × 0.75, no glue; 1 × Part 5 24 × 5 × 0.75, no glue; 1 × Part 6 24 × 5 × 0.75, no glue; 1 × Part 7 24 × 5 × 0.75, no glue; 1 × Part 8 24 × 5 × 0.75, no glue; 1 × Part 9 24 × 5 × 0.75, no glue; 1 × Part 10 24 × 5 × 0.75, no glue; 1 × Part 11 24 × 5 × 0.75, no glue; 1 × Part 12 24 × 5 × 0.75, no glue; 1 × Part 13 24 × 5 × 0.75, no glue; 1 × Part 14 24 × 5 × 0.75, no glue; 1 × Part 15 24 × 5 × 0.75, no glue; 1 × Part 16 24 × 5 × 0.75, no glue; 1 × Part 17 24 × 5 × 0.75, no glue; 1 × Part 18 24 × 5 × 0.75, no glue; 1 × Part 19 24 × 5 × 0.75, no glue; 1 × Part 20 24 × 5 × 0.75, no glue; 1 × Part 21 24 × 5 × 0.75, no glue; 1 × Part 22 24 × 5 × 0.75, no glue; 1 × Part 23 24 × 5 × 0.75, no glue; 1 × Part 24 24 × 5 × 0.75, no glue; 1 × Part 25 24 × 5 × 0.75, no glue; 1 × Part 26 24 × 5 × 0.75, no glue; 1 × Part 27 24 × 5 × 0.75, no glue; 1 × Part 28 24 × 5 × 0.75, no glue; 1 × Part 29 24 × 5 × 0.75, no glue; 1 × Part 30 24 × 5 × 0.75, no glue; 1 × Part 31 24 × 5 × 0.75, no glue; 1 × Part 32 24 × 5 × 0.75, no glue; 1 × Part 33 24 × 5 × 0.75, no glue; 1 × Part 34 24 × 5 × 0.75, no glue; 1 × Part 35 24 × 5 × 0.75, no glue; 1 × Part 36 24 × 5 × 0.75, no glue; 1 × Part 37 24 × 5 × 0.75, no glue; 1 × Part 38 24 × 5 × 0.75, no glue; 1 × Part 39 24 × 5 × 0.75, no glue; 1 × Part 40 24 × 5 × 0.75, no glue
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $5
- **Expected:** everything is made, $70, 14 boards. Checks: all 40 names appear exactly once.
- **Catches:** Symmetry slows the solver or parts go missing
- **Why:** 3 per board: 14 boards.
- **At other cut margins:** 0 → $70; 0.25 → $70; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-178.

### SC-421: Large job with a one-dollar trap

- **Pieces:** 61 × Rail 40 × 3 × 0.75, no glue
- **Stock:** 1x4x4 (dimensional) 48 × 3.5 × 0.75, $6; 1x4x8 (dimensional) 96 × 3.5 × 0.75, $10
- **Expected:** everything is made, $306, 31 boards. Checks: 30 long and 1 short board.
- **Catches:** Early stop leaves a dearer plan labelled cheapest
- **Why:** 60 rails on 30 long = 300, last one on a short = 6.
- **At other cut margins:** 0 → $306; 0.25 → $306; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-179.

### SC-422: Twenty stock lines, one best

- **Pieces:** 1 × Panel 24 × 9.9 × 0.75
- **Stock:** Width 2 (dimensional) 30 × 2 × 0.75, $4; Width 2.5 (dimensional) 30 × 2.5 × 0.75, $4; Width 3 (dimensional) 30 × 3 × 0.75, $4; Width 3.5 (dimensional) 30 × 3.5 × 0.75, $4; Width 4 (dimensional) 30 × 4 × 0.75, $4; Width 4.5 (dimensional) 30 × 4.5 × 0.75, $4; Width 5 (dimensional) 30 × 5 × 0.75, $4; Width 5.5 (dimensional) 30 × 5.5 × 0.75, $4; Width 6 (dimensional) 30 × 6 × 0.75, $4; Width 6.5 (dimensional) 30 × 6.5 × 0.75, $4.1; Width 7 (dimensional) 30 × 7 × 0.75, $4.2; Width 7.5 (dimensional) 30 × 7.5 × 0.75, $4.3; Width 8 (dimensional) 30 × 8 × 0.75, $4.4; Width 8.5 (dimensional) 30 × 8.5 × 0.75, $4.5; Width 9 (dimensional) 30 × 9 × 0.75, $4.6; Width 9.5 (dimensional) 30 × 9.5 × 0.75, $4.7; Width 10 (dimensional) 30 × 10 × 0.75, $4.8; Width 10.5 (dimensional) 30 × 10.5 × 0.75, $7.9; Width 11 (dimensional) 30 × 11 × 0.75, $8.5; Width 11.5 (dimensional) 30 × 11.5 × 0.75, $9
- **Expected:** everything is made, $7.9, 1 board. Checks: the 10.5 wide board is used.
- **Catches:** Dropping stock lines to save time
- **Why:** Cut width 10.4. Any two boards cost at least $8. Single boards need 10.4 of width: the cheapest is the 10.5 board at $7.90. The 10.0 board is too narrow and does not match the part width.
- **At other cut margins:** 0 → $4.8; 0.25 → $7.9; 1 → $8.
- **Status:** cost confirmed, updated for the board-size rule. Source: O-180, F-132.

### SC-423: Very large sheet order

- **Pieces:** 900 × Shelf 24 × 12 × 0.75, no glue, grain locked
- **Stock:** Ply 4x8 (sheet) 96 × 48 × 0.75, $50
- **Expected:** everything is made, $5000, 100 boards. Checks: 9 shelves on each sheet.
- **Catches:** Slow sheet packing
- **Why:** Grain locked: 3 along x 3 across = 9 per sheet (4 along need 98.375; 4 across need 50.375).
- **Status:** not searched. Source: O-181.

### SC-424: Tiny part, huge board

- **Pieces:** 100 × Plug 0.5 × 0.5 × 0.75, no glue
- **Stock:** 1x12x8 (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $18, 1 board. Checks: 100 plugs on one board.
- **Catches:** Too many cut positions
- **Why:** Cut 1x1; 10 across need 11.125, 10 along also 11.125.
- **At other cut margins:** 0 → $18; 0.25 → $18; 1 → $18.
- **Status:** cost confirmed. Source: O-182.

### SC-425: 40 different lengths

- **Pieces:** 1 × p0 10 × 3 × 0.75, no glue; 1 × p1 11.25 × 3 × 0.75, no glue; 1 × p2 12.5 × 3 × 0.75, no glue; 1 × p3 13.75 × 3 × 0.75, no glue; 1 × p4 15 × 3 × 0.75, no glue; 1 × p5 16.25 × 3 × 0.75, no glue; 1 × p6 17.5 × 3 × 0.75, no glue; 1 × p7 18.75 × 3 × 0.75, no glue; 1 × p8 20 × 3 × 0.75, no glue; 1 × p9 21.25 × 3 × 0.75, no glue; 1 × p10 22.5 × 3 × 0.75, no glue; 1 × p11 23.75 × 3 × 0.75, no glue; 1 × p12 25 × 3 × 0.75, no glue; 1 × p13 26.25 × 3 × 0.75, no glue; 1 × p14 27.5 × 3 × 0.75, no glue; 1 × p15 28.75 × 3 × 0.75, no glue; 1 × p16 30 × 3 × 0.75, no glue; 1 × p17 31.25 × 3 × 0.75, no glue; 1 × p18 32.5 × 3 × 0.75, no glue; 1 × p19 33.75 × 3 × 0.75, no glue; 1 × p20 35 × 3 × 0.75, no glue; 1 × p21 36.25 × 3 × 0.75, no glue; 1 × p22 37.5 × 3 × 0.75, no glue; 1 × p23 38.75 × 3 × 0.75, no glue; 1 × p24 40 × 3 × 0.75, no glue; 1 × p25 41.25 × 3 × 0.75, no glue; 1 × p26 42.5 × 3 × 0.75, no glue; 1 × p27 43.75 × 3 × 0.75, no glue; 1 × p28 45 × 3 × 0.75, no glue; 1 × p29 46.25 × 3 × 0.75, no glue; 1 × p30 47.5 × 3 × 0.75, no glue; 1 × p31 48.75 × 3 × 0.75, no glue; 1 × p32 50 × 3 × 0.75, no glue; 1 × p33 51.25 × 3 × 0.75, no glue; 1 × p34 52.5 × 3 × 0.75, no glue; 1 × p35 53.75 × 3 × 0.75, no glue; 1 × p36 55 × 3 × 0.75, no glue; 1 × p37 56.25 × 3 × 0.75, no glue; 1 × p38 57.5 × 3 × 0.75, no glue; 1 × p39 58.75 × 3 × 0.75, no glue
- **Stock:** 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made. Checks: all 40 placed, no overlaps, finishes in under a minute; boards >= 15.
- **Catches:** Pattern explosion with distinct sizes
- **Why:** Sum of cut lengths = 40*10.5+1.25*780=1395; /96 >14.5, so at least 15.
- **Status:** outcome matches. Source: S-203.

### SC-426: 30 glued panels of differing widths

- **Pieces:** 1 × w0 20 × 8 × 0.75; 1 × w1 20 × 8.5 × 0.75; 1 × w2 20 × 9 × 0.75; 1 × w3 20 × 9.5 × 0.75; 1 × w4 20 × 10 × 0.75; 1 × w5 20 × 10.5 × 0.75; 1 × w6 20 × 11 × 0.75; 1 × w7 20 × 11.5 × 0.75; 1 × w8 20 × 12 × 0.75; 1 × w9 20 × 12.5 × 0.75; 1 × w10 20 × 13 × 0.75; 1 × w11 20 × 13.5 × 0.75; 1 × w12 20 × 14 × 0.75; 1 × w13 20 × 14.5 × 0.75; 1 × w14 20 × 15 × 0.75; 1 × w15 20 × 15.5 × 0.75; 1 × w16 20 × 16 × 0.75; 1 × w17 20 × 16.5 × 0.75; 1 × w18 20 × 17 × 0.75; 1 × w19 20 × 17.5 × 0.75; 1 × w20 20 × 18 × 0.75; 1 × w21 20 × 18.5 × 0.75; 1 × w22 20 × 19 × 0.75; 1 × w23 20 × 19.5 × 0.75; 1 × w24 20 × 20 × 0.75; 1 × w25 20 × 20.5 × 0.75; 1 × w26 20 × 21 × 0.75; 1 × w27 20 × 21.5 × 0.75; 1 × w28 20 × 22 × 0.75; 1 × w29 20 × 22.5 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made. Checks: all 30 made; returns in reasonable time; each panel has at most 4 joints and no strip under 2.
- **Catches:** Glue recipe explosion
- **Why:** Max width 22.5+0.5=23 &lt;= 5x11.25.
- **If joints use up wood:** $184.00 instead.
- **Status:** outcome matches. Source: S-204.

### SC-427: Big inventory of 25 stock rows

- **Pieces:** 6 × a 34 × 9 × 1; 10 × b 22 × 5 × 1; 2 × c 60 × 14 × 1
- **Stock:** rack 0 (hardwood) 60 × 3 × 1, $5/bf, 2 available; rack 1 (hardwood) 64 × 4.25 × 1, $6/bf, 2 available; rack 2 (hardwood) 68 × 5.5 × 1, $7/bf, 2 available; rack 3 (hardwood) 72 × 6.75 × 1, $8/bf, 2 available; rack 4 (hardwood) 76 × 8 × 1, $9/bf, 2 available; rack 5 (hardwood) 80 × 9.25 × 1, $5/bf, 2 available; rack 6 (hardwood) 84 × 10.5 × 1, $6/bf, 2 available; rack 7 (hardwood) 88 × 3 × 1, $7/bf, 2 available; rack 8 (hardwood) 92 × 4.25 × 1, $8/bf, 2 available; rack 9 (hardwood) 96 × 5.5 × 1, $9/bf, 2 available; rack 10 (hardwood) 100 × 6.75 × 1, $5/bf, 2 available; rack 11 (hardwood) 104 × 8 × 1, $6/bf, 2 available; rack 12 (hardwood) 108 × 9.25 × 1, $7/bf, 2 available; rack 13 (hardwood) 112 × 10.5 × 1, $8/bf, 2 available; rack 14 (hardwood) 116 × 3 × 1, $9/bf, 2 available; rack 15 (hardwood) 120 × 4.25 × 1, $5/bf, 2 available; rack 16 (hardwood) 124 × 5.5 × 1, $6/bf, 2 available; rack 17 (hardwood) 128 × 6.75 × 1, $7/bf, 2 available; rack 18 (hardwood) 132 × 8 × 1, $8/bf, 2 available; rack 19 (hardwood) 136 × 9.25 × 1, $9/bf, 2 available; rack 20 (hardwood) 140 × 10.5 × 1, $5/bf, 2 available; rack 21 (hardwood) 144 × 3 × 1, $6/bf, 2 available; rack 22 (hardwood) 148 × 4.25 × 1, $7/bf, 2 available; rack 23 (hardwood) 152 × 5.5 × 1, $8/bf, 2 available; rack 24 (hardwood) 156 × 6.75 × 1, $9/bf, 2 available
- **Expected:** everything is made. Checks: finishes; no board used more than its quantity.
- **Catches:** Slow or drops stock with many types
- **Why:** Invariant test. Piece thickness corrected to 1 so it matches the stock.
- **Status:** outcome matches, corrected during the merge, updated for the board-size rule. Source: S-205.

### SC-428: Thousand-piece order

- **Pieces:** 1000 × shim 6 × 2 × 0.75, no glue
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made. Checks: completes or rejects with message; if completed: boards = 18.
- **Catches:** UI freeze on huge quantity
- **Why:** 6.5x2.5: 14 along length (92.625 - 14*6.5+13*.125=92.625), 4 across (10.375) = 56 per board; 1000/56 =18.
- **Status:** not searched. Source: S-206.

### SC-429: Huge boards and huge pieces

- **Pieces:** 1 × beam 1000 × 20 × 4, no glue
- **Stock:** glulam (dimensional) 1200 × 24 × 4, $500
- **Expected:** everything is made, $500, 1 board. Checks: one.
- **Catches:** Large dimensions break grid logic
- **Why:** fits.
- **At other cut margins:** 0 → $500; 0.25 → $500; 1 → $500.
- **Status:** cost confirmed. Source: S-207, H-086.

### SC-430: Tiny pieces counted with kerf in both directions

- **Pieces:** 1000 × Dust 0.001 × 0.001 × 0.75
- **Stock:** Pine 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: all 1000 pieces placed; two boards; no board holds more than its kerf-limited grid.
- **Catches:** Pieces of 0.001 inch cut 0.501 square: kerf pitch 0.626 gives 153 per row and 5 rows, 765 per board, so 1000 pieces need two boards
- **Why:** Row of 153: 153*0.501 + 152*0.125 = 95.65 &lt;= 96; 154 gives 96.28. Rows: 5 (6 rows need 3.63 > 3.5). 765 per board. 1000 needs two boards. Cost 16.
- **Question:** Guillotine cuts assumed; a non-guillotine layout could differ. Confirm the solver's cut model before relying on 765.
- **Status:** not searched. Source: H-085.

## Real projects

### SC-431: Bookcase with two sides and five shelves

- **Pieces:** 2 × Side 72 × 10.5 × 0.75; 5 × Shelf 34 × 10.5 × 0.75
- **Stock:** 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18; 1x12 10ft (dimensional) 120 × 11.25 × 0.75, $23
- **Expected:** everything is made, $69, 3 boards. Checks: three 10ft boards; two boards hold Side+Shelf, one holds 3 Shelf.
- **Catches:** Ignoring how shelves fill the rest of the side boards
- **Why:** 72.5+0.125+34.5=107.125; 3*34.5+0.25=103.75. Total 317.5 rules out 2 boards; with an 8ft among three the shelves do not fit; four boards cost at least 72.
- **At other cut margins:** 0 → $69; 0.25 → $69; 1 → $82.
- **Status:** cost confirmed. Source: F-123, S-184, H-095.

### SC-432: Workbench frame from 2x4s

- **Pieces:** 4 × Leg 34 × 3 × 1.5; 4 × Rail 60 × 3 × 1.5
- **Stock:** 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4
- **Expected:** everything is made, $16, 4 boards. Checks: each board holds one Rail and one Leg.
- **Catches:** Separate boards for legs and rails
- **Why:** 60.5+0.125+34.5=95.125. Each rail needs its own board.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $48.
- **Status:** cost confirmed. Source: F-124, O-175.

### SC-433: Solid table top from standard boards

- **Pieces:** 1 × Table top 60 × 30 × 0.75, grain locked
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $46, 5 boards. Checks: 5 strips or fewer; strips cover 30.5.
- **Catches:** Settling for five equal boards
- **Why:** 4x 1x6 + 1x10: 31.25-0.5=30.75, 32+14=46. Also 3x 1x6 + 2x 1x8 = 30.5 for 46. Five 1x8=55; 1x12,1x12,1x10=50; five 1x6 reach 27. Hand check of sets priced 43 to 45 found none reaching 30.5.
- **At other cut margins:** 0 → $46; 0.25 → $46; 1 → $46.
- **Status:** cost confirmed. Source: F-125.

### SC-434: Base cabinet from one sheet

- **Pieces:** 2 × Side 30 × 23.25 × 0.75, no glue; 1 × Bottom 34 × 23.25 × 0.75, no glue; 1 × Shelf 33.5 × 22 × 0.75, no glue; 2 × Stretcher 34 × 3.5 × 0.75, no glue
- **Stock:** 3/4 Plywood 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made, $45, 1 board. Checks: all 6 parts on one sheet.
- **Catches:** Too simple layouts buying a second sheet
- **Why:** Column 1: 30.5+30.5+34.5+0.25=95.75 at 23.75 wide. Column 2: Shelf 34, Stretchers side by side 34.5 (8.125 wide): 68.625. Width 47.625.
- **At other cut margins:** 0 → $45; 0.25 → $45; 1 → $45.
- **Status:** cost confirmed. Source: F-126, O-172, S-190.

### SC-435: Four-sided planter with glued sides and posts

- **Pieces:** 2 × Long side 40 × 10 × 0.75; 2 × Short side 16 × 10 × 0.75; 4 × Post 11 × 3 × 1.5
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4
- **Expected:** everything is made, $28, 4 boards. Checks: three 1x6 and one 2x4; each side is two strips.
- **Catches:** Mixed thickness, glue and offcuts in one plan
- **Why:** Strips: four 40.5 and four 16.5 = 228 long in total, over 2*96, so 3 boards: 40.5+40.5, 40.5+40.5, four 16.5 (66.375). Posts 4*11.5+0.375=46.375 on one 2x4. 24+4=28.
- **At other cut margins:** 0 → $28; 0.25 → $28; 1 → $32.
- **Status:** cost confirmed. Source: F-127.

### SC-436: Face frame with stiles and rails

- **Pieces:** 2 × Stile 30 × 1.5 × 0.75, no glue; 3 × Rail 21 × 1.5 × 0.75, no glue
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $6, 2 boards. Checks: all 5 parts come from two 1x2 boards; no rip cuts.
- **Catches:** Ripping a wider board when the narrow one already has the right width
- **Why:** The parts are as wide as the 1x2. Board one: 2 x 30.5 + 21.5 + 2 kerfs = 82.75. Board two: 2 x 21.5 + 1 kerf = 43.125. All five need 126 inches, more than one board. $6 beats one 1x6 at $8.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → $6.
- **Status:** cost confirmed, updated for the board-size rule. Source: F-128.

### SC-437: Walnut cutting board from short offcuts

- **Pieces:** 1 × Cutting board 18 × 12 × 1, grain locked
- **Stock:** Walnut (hardwood) 40 × 4 × 1, $12/bf
- **Expected:** everything is made, $26.67, 2 boards. Checks: 4 strips of 18.5, two per board.
- **Catches:** Board-foot cost with a multi-strip glue-up
- **Why:** 4*4-0.375=15.625 covers 12.5; three reach 11.75. 2 strips per board (37.125). 40*4/144=1.1111 bf*12=13.3333, twice = 26.67.
- **At other cut margins:** 0 → $26.67; 0.25 → $26.67; 1 → $26.67.
- **Status:** cost confirmed. Source: F-129.

### SC-438: Bookcase sides, shelves and plywood back

- **Pieces:** 2 × Side 47 × 10.5 × 0.75, no glue; 3 × Shelf 30.5 × 10.5 × 0.75, no glue; 1 × Back 47 × 32 × 0.25, no glue
- **Stock:** 1x12x8 (dimensional) 96 × 11.25 × 0.75, $18; 1/4 ply (sheet) 96 × 48 × 0.25, $22
- **Expected:** everything is made, $58, 3 boards. Checks: two 1x12 boards and one thin sheet.
- **Catches:** Groups of different thickness solved with leaks between them
- **Why:** Sides 2x47.5+0.125=95.125 on one board, shelves 3x31+0.25=93.25 on another. Total length 188 needs 2 boards. 36+22=58.
- **At other cut margins:** 0 → $58; 0.25 → $58; 1 → 5 of 6 not made, $22.
- **Status:** cost confirmed. Source: O-166, S-186.

### SC-439: Raised garden bed

- **Pieces:** 4 × Long side 72 × 5 × 1.5, no glue; 4 × End 36 × 5 × 1.5, no glue
- **Stock:** 2x6x8 (dimensional) 96 × 5.5 × 1.5, $8; 2x6x10 (dimensional) 120 × 5.5 × 1.5, $10.5
- **Expected:** everything is made, $42, 4 boards. Checks: each 120 in board holds one Long side and one End.
- **Catches:** Judging each board size alone
- **Why:** 72.5+36.5+0.125=109.125 fits 120. Each Long side needs its own board; an End shares only a 120 in one (extra 2.5). Ends alone: 2 per 96 in board, 4 each; 3 per 120 in board (109.75), 3.5 each. Sharing costs 2.5 per End, the cheapest for all 4: 32+10=42. Checks: 2 shared+1 extra 96=45, 0 shared+2 extra 96=48, 1 shared+1 extra 120=45.
- **At other cut margins:** 0 → $42; 0.25 → $42; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-167.

### SC-440: Cutting board from hardwood strips of two woods

- **Pieces:** 1 × Cutting board 17.5 × 11.5 × 1
- **Stock:** Maple (hardwood) 20 × 3 × 1, $9/bf, 2 available; Walnut (hardwood) 20 × 3 × 1, $15/bf, 2 available
- **Expected:** everything is made, $20, 4 boards. Checks: two maple and two walnut strips of 3.
- **Catches:** Many narrow strips, min strip setting and board feet
- **Why:** Cut 18x12 = 4x3, all stock needed. Board 20x3/144=0.41667 bf: maple 3.75, walnut 6.25; 2x3.75+2x6.25=20.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $20; 0.25 → $20; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-168.

### SC-441: Dining table top

- **Pieces:** 1 × Top 72 × 35.5 × 1.5
- **Stock:** 2x8x8 (dimensional) 96 × 7.25 × 1.5, $11; 2x10x8 (dimensional) 96 × 9.25 × 1.5, $15; 2x12x8 (dimensional) 96 × 11.25 × 1.5, $20
- **Expected:** everything is made, $55, 5 boards. Checks: five or fewer strips, sum at least 36.
- **Catches:** Long glue-up across realistic lumber
- **Why:** Cut 36. One strip length per board. 5x7.25=36.25 costs 55. 4x9.25=37 costs 60. Prices per inch of width: 1.517, 1.622, 1.778, and every set of up to 5 boards costing under 55 is too narrow: three 2x8 + 2x12 = 33.0 (53), two 2x8 + two 2x10 = 33.0 (52), 2x8 + two 2x12 = 29.75 (51).
- **If joints use up wood:** $59.00 instead.
- **At other cut margins:** 0 → $55; 0.25 → $55; 1 → $59.
- **Status:** cost confirmed. Source: O-169.

### SC-442: Dining table top one inch wider

- **Pieces:** 1 × Top 72 × 36 × 1.5
- **Stock:** 2x8x8 (dimensional) 96 × 7.25 × 1.5, $11; 2x10x8 (dimensional) 96 × 9.25 × 1.5, $15; 2x12x8 (dimensional) 96 × 11.25 × 1.5, $20
- **Expected:** everything is made, $59, 5 boards. Checks: four 2x8 and one 2x10.
- **Catches:** Joint limit breaks the cheapest recipe
- **Why:** Cut 36.5 > 36.25. One 2x10 in place of a 2x8: 38.25 for 59. Four 2x10=37 for 60. One 2x12 + others with 4 boards: 11.25+7.25x3=33 (53), 11.25+9.25+14.5=35 (57), too narrow. Six 2x8 would exceed the joint limit.
- **At other cut margins:** 0 → $55; 0.25 → $55; 1 → $59.
- **Status:** cost confirmed. Source: O-170.

### SC-443: Picture frame from one strip

- **Pieces:** 2 × Long 19.5 × 1.5 × 0.75, no glue; 2 × Short 15.5 × 1.5 × 0.75, no glue
- **Stock:** 1x2x6 (dimensional) 72.375 × 2 × 0.75, $4; 1x2x4 (dimensional) 48 × 2 × 0.75, $3
- **Expected:** everything is made, $4, 1 board. Checks: all four on one 72.375 in board.
- **Catches:** Small parts, thin stock
- **Why:** 2x20+2x16+3x0.125=72.375 exactly. One 48 in board (3) is too short.
- **At other cut margins:** 0 → $4; 0.25 → $4; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-171.

### SC-444: Floating shelves, thick wide slab or glue-up

- **Pieces:** 2 × Floating shelf 35.5 × 11.5 × 2
- **Stock:** Slab (hardwood) 74 × 12 × 2, $9/bf, 1 available; 8/4 strip (hardwood) 74 × 6 × 2, $8/bf
- **Expected:** everything is made, $98.6667, 2 boards. Checks: cost about 98.67; each shelf from two 6 in strips.
- **Catches:** Hardwood slab against strips
- **Why:** Cut 36x12. Two strips boards 74x6x2/144=6.1667 bf x 8=49.33 each; each holds two 36 in strips (72.125). 4 strips = 2 boards = 98.67. Slab 12.333 bf x 9 = 111.
- **If joints use up wood:** $111.00 instead.
- **At other cut margins:** 0 → $98.67; 0.25 → $98.67; 1 → $148.
- **Status:** cost confirmed. Source: O-173.

### SC-445: Breadboard table: field and ends run different ways

- **Pieces:** 1 × Field 40 × 20 × 0.75, grain locked; 2 × End cap 20.5 × 3 × 0.75, no glue, grain locked
- **Stock:** 1x6x8 (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $24, 3 boards. Checks: Field strips 40.5 long; End caps solid, length along the board.
- **Catches:** Treating the end cap as a strip of the field
- **Why:** Field 20.5 needs 4 strips of 40.5, 2 per board (81.125), so 2 boards. Beyond them 14.75 is left, too short for a cap (21), and beside them under 3.5. A third board holds both caps (42.125).
- **At other cut margins:** 0 → $24; 0.25 → $24; 1 → $24.
- **Status:** cost confirmed. Source: O-174.

### SC-446: Workbench top from seven 2x4s

- **Pieces:** 1 × Bench top 60 × 24 × 1.5
- **Stock:** 2x4x8 (dimensional) 96 × 3.5 × 1.5, $4
- **Settings:** maximum joints 6
- **Expected:** everything is made, $28, 7 boards. Checks: 7 strips, 6 joints.
- **Catches:** Large joint setting and exact sum
- **Why:** Cut 60.5x24.5; 24.5=7x3.5; one strip per 96 in board.
- **If joints use up wood:** not everything can be made instead.
- **At other cut margins:** 0 → $28; 0.25 → $28; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-258, S-200.

### SC-447: Workbench top with the default joint limit

- **Pieces:** 1 × Bench top 60 × 24 × 1.5
- **Stock:** 2x4x8 (dimensional) 96 × 3.5 × 1.5, $4
- **Expected:** nothing can be made, $0, 0 boards. Checks: Bench top unassigned; message names the joint limit.
- **Catches:** Breaking the joint limit for a common project
- **Why:** 5 strips give 17.5 of 24.5.
- **At other cut margins:** 0 → nothing can be made; 0.25 → nothing can be made; 1 → nothing can be made.
- **Question:** Real bench tops use many more than 5 strips. Is a default of 4 joints too low?
- **Status:** cost confirmed. Source: O-259, S-199.

### SC-448: Same bookcase with every 1x width available

- **Pieces:** 2 × side 72 × 10.75 × 0.75; 5 × shelf 30 × 10.75 × 0.75
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made. Checks: cost &lt;= 72; all 7 parts; no strip under 2.
- **Catches:** More stock choices produce a dearer answer
- **Why:** The 1x12-only solution costs 72 and is still available.
- **If joints use up wood:** $64.00 instead.
- **Status:** outcome matches. Source: S-185.

### SC-449: Farmhouse dining table

- **Pieces:** 1 × top 72 × 36 × 1.5; 4 × leg 29 × 3.5 × 1.5, no glue; 2 × apron 62 × 3.5 × 1.5, no glue; 2 × end apron 28 × 3.5 × 1.5, no glue
- **Stock:** 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4; 2x6 8ft (dimensional) 96 × 5.5 × 1.5, $6.5; 2x8 8ft (dimensional) 96 × 7.25 × 1.5, $9; 2x10 8ft (dimensional) 96 × 9.25 × 1.5, $12; 2x12 8ft (dimensional) 96 × 11.25 × 1.5, $16
- **Expected:** everything is made. Checks: top is at least 36.5 wide before trimming, with at most 4 joints; 3.5 wide legs and rails may come from a 2x4 as it is; no strip under 2; cost is at most 61.50.
- **Catches:** 2x lumber glue-up top plus legs
- **Why:** The 3.5 wide parts match the 2x4 width. The separate search found a complete plan at $61.50; a cheaper one was not ruled out.
- **Status:** outcome matches, updated for the board-size rule. Source: S-187.

### SC-450: Queen bed frame

- **Pieces:** 2 × side rail 80 × 5.5 × 1.5, no glue; 14 × slat 60 × 3 × 0.75, no glue; 2 × headboard leg 48 × 3 × 1.5, no glue
- **Stock:** 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4; 2x6 8ft (dimensional) 96 × 5.5 × 1.5, $6.5; 2x8 8ft (dimensional) 96 × 7.25 × 1.5, $9; 2x10 8ft (dimensional) 96 × 9.25 × 1.5, $12; 2x12 8ft (dimensional) 96 × 11.25 × 1.5, $16; 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made. Checks: 5.5 wide rails may come from a 2x6 as it is; all 14 slats are made; no part is longer than its board; cost is at most 98.00.
- **Catches:** Long rails exceeding stock
- **Why:** The rails match the 2x6 width, so two 2x6 cost $13 instead of two 2x8 at $18. The separate search found a complete plan at $98; a cheaper one was not ruled out.
- **Status:** outcome matches, updated for the board-size rule. Source: S-188.

### SC-451: Fourteen bed slats across all 1x widths

- **Pieces:** 14 × slat 60 × 3 × 0.75, no glue
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x3 8ft (dimensional) 96 × 2.5 × 0.75, $4.5; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14; 1x12 8ft (dimensional) 96 × 11.25 × 0.75, $18
- **Expected:** everything is made, $77. Checks: cost 77.
- **Catches:** Picks the board with most rips instead of lowest cost per slat
- **Why:** Cut 60.5x3.5, one per board length. Cost per slat: 1x4 5.50, 1x6 8, 1x8 5.50 (two rips), 1x10 7 (two rips, 2.0 leftover), 1x12 6 (three). Gluing two 2.0 leftovers from 1x10s gives 5 slats for $28 (5.60). Nothing is below 5.50, so 77.
- **At other cut margins:** 0 → $67; 0.25 → $77; 1 → $98.
- **Status:** cost confirmed. Source: S-189.

### SC-452: Five drawers of half inch stock

- **Pieces:** 10 × front/back 18 × 5 × 0.5, no glue; 10 × side 20 × 5 × 0.5, no glue; 5 × bottom 18 × 19 × 0.25, no glue
- **Stock:** 1/2x6 poplar (dimensional) 96 × 5.5 × 0.5, $9; 0.25 ply 4x8 (sheet) 96 × 48 × 0.25, $25
- **Expected:** everything is made, $70, 6 boards. Checks: 5 poplar boards and 1 sheet; all 25 parts.
- **Catches:** Many small parts, two thicknesses
- **Why:** Fronts 18.5, sides 20.5, both exactly 5.5 wide. Total 390 plus kerfs exceeds 4 boards (384); 5 boards work (5 fronts, 5 fronts, 4 sides, 4 sides, 2 sides). Bottoms 18.5x19.5: five fit across one sheet. 45+25.
- **At other cut margins:** 0 → $70; 0.25 → $70; 1 → 20 of 25 not made, $25.
- **Status:** cost confirmed. Source: S-191.

### SC-453: Small hardwood glue-up cutting board

- **Pieces:** 1 × board 18 × 12 × 1, grain locked
- **Stock:** maple (hardwood) 48 × 6 × 1, $8/bf, 1 available; walnut (hardwood) 48 × 4 × 1, $12/bf, 1 available; cherry (hardwood) 48 × 3 × 1, $9/bf, 1 available
- **Expected:** everything is made, $25, 2 boards. Checks: two maple strips plus a cherry strip, cost 25.
- **Catches:** Small glue-up of hardwood strips
- **Why:** Need 18.5x12.5. Two strips fit per 48 length. One board gives at most 12 of width. Maple+cherry: 16+9=25; walnut+cherry 16+9=25; maple+walnut 32.
- **At other cut margins:** 0 → $16; 0.25 → $25; 1 → $25.
- **Status:** cost confirmed. Source: S-192.

### SC-454: Frame rails as wide as a 1x2 come from one 1x2

- **Pieces:** 2 × long rail 24 × 1.5 × 0.75, no glue; 2 × short rail 18 × 1.5 × 0.75, no glue
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Expected:** everything is made, $3, 1 board. Checks: one 1x2 is used, not the 1x4.
- **Catches:** Rejecting the 1x2 because cut margin was added to a full-width part
- **Why:** The rails are 1.5 wide, the same as the 1x2. 2 x 24.5 + 2 x 18.5 + 3 kerfs = 86.375, under 96.
- **At other cut margins:** 0 → $3; 0.25 → $3; 1 → $3.
- **Status:** cost confirmed, updated for the board-size rule. Source: S-193.

### SC-455: Picture frame with cut margin 0 from 1x2

- **Pieces:** 2 × long rail 24 × 1.5 × 0.75, no glue; 2 × short rail 18 × 1.5 × 0.75, no glue
- **Stock:** 1x2 8ft (dimensional) 96 × 1.5 × 0.75, $3; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5
- **Settings:** cut margin 0
- **Expected:** everything is made, $3, 1 board. Checks: one 1x2.
- **Catches:** Exact-width narrow stock
- **Why:** 24x2+18x2+3x.125=84.375.
- **Status:** cost confirmed. Source: S-194.

### SC-456: Toy train blocks from scraps

- **Pieces:** 3 × body 5 × 2 × 1.5, no glue; 3 × cab 2 × 2 × 1.5, no glue; 12 × wheel blank 1.5 × 1.5 × 1.5, no glue
- **Stock:** 2x4 scrap (dimensional) 30 × 3.5 × 1.5, $0, 1 available, 1 owned; 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4
- **Expected:** everything is made, $4. Checks: one 2x4 bought or only a 2x4 used.
- **Catches:** Tiny parts from scraps only
- **Why:** Area: cut sizes 5.5x2.5, 2.5x2.5, 2x2; only one row of 3.5 for body; lengths 3x5.5+3x2.5+12x2+17x.125=50.1>30 so needs one bought 2x4 unless rows of wheels (2+.125+... 2x2=4.125>3.5). cost 4.
- **At other cut margins:** 0 → $4; 0.25 → $4; 1 → $4.
- **Status:** cost confirmed. Source: S-195.

### SC-457: Fence pickets and rails at full board size

- **Pieces:** 40 × picket 72 × 5.5 × 0.75, no glue; 6 × rail 96 × 3.5 × 1.5, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4
- **Expected:** everything is made, $344, 46 boards. Checks: 40 picket boards and 6 rail boards; the rails are not cut at all.
- **Catches:** Rejecting parts that match the boards exactly
- **Why:** Pickets match the 1x6 width; 72.5 long gives one per board, 40 x $8 = $320. Rails match the 2x4 in width and length, 6 x $4 = $24.
- **At other cut margins:** 0 → $344; 0.25 → $344; 1 → $344.
- **Status:** cost confirmed, updated for the board-size rule. Source: S-196.

### SC-458: Fence with cut margin 0

- **Pieces:** 40 × picket 72 × 5.5 × 0.75, no glue; 6 × rail 96 × 3.5 × 1.5, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4
- **Settings:** cut margin 0
- **Expected:** everything is made, $344, 46 boards. Checks: 40 1x6 and 6 2x4.
- **Catches:** Same job becomes trivial
- **Why:** 40x8+6x4=344.
- **Status:** cost confirmed. Source: S-197.

### SC-459: Deck boards match the stock width, joists do not

- **Pieces:** 12 × deck board 120 × 5.5 × 1.5, no glue; 5 × joist 93 × 7 × 1.5, no glue
- **Stock:** 2x6 12ft (dimensional) 144 × 5.5 × 1.5, $11; 2x6 8ft (dimensional) 96 × 5.5 × 1.5, $6.5; 2x8 8ft (dimensional) 96 × 7.25 × 1.5, $9
- **Expected:** only part can be made, $132, 12 boards. Checks: all 12 deck boards are made, one per 12 ft 2x6; all 5 joists are unassigned.
- **Catches:** Treating a nearly full-width part like a full-width one, or dropping the parts that can be made
- **Why:** Deck boards are 5.5 wide, same as the 2x6: 12 x $11 = $132. Joists are 7.0 wide, need 7.5, and the 2x8 is 7.25. Gluing is off.
- **At other cut margins:** 0 → $177; 0.25 → $177; 1 → 5 of 17 not made, $132.
- **Question:** A 7.25 joist would fit the 7.25 board but a 7.0 joist does not. Should a part slightly narrower than the board also be allowed?
- **Status:** cost confirmed, updated for the board-size rule. Source: S-198.

### SC-460: Door stiles and rails: three rips fit a 1x10 exactly

- **Pieces:** 8 × stile 30 × 2.5 × 0.75, no glue; 8 × rail 12 × 2.5 × 0.75, no glue
- **Stock:** 1x8 8ft (dimensional) 96 × 7.25 × 0.75, $11; 1x4 8ft (dimensional) 96 × 3.5 × 0.75, $5.5; 1x10 8ft (dimensional) 96 × 9.25 × 0.75, $14
- **Expected:** everything is made, $19.5, 2 boards. Checks: one 1x10 (three rips) plus one 1x4; all 16 parts.
- **Catches:** Misses the exact three-rip layout and overpays
- **Why:** Cut 30.5x3 and 12.5x3. 1x10: 3x3+2x0.125=9.25 exactly. Total row length 346 needs 4 rows. Cheapest 4 rows: 1x10+1x4=19.50 (rows: 3 stiles, 3 stiles, 2 stiles+2 rails, 6 rails).
- **At other cut margins:** 0 → $19.5; 0.25 → $19.5; 1 → $22.
- **Status:** cost confirmed. Source: S-201.

### SC-461: Coffee table from hardwood dealer random widths

- **Pieces:** 1 × top 42 × 22 × 0.75; 8 × leg 16 × 2.5 × 0.75, no glue; 2 × apron 36 × 3 × 0.75, no glue; 2 × end apron 16 × 3 × 0.75, no glue
- **Stock:** a (hardwood) 96 × 7.5 × 0.75, $9/bf, 2 available; b (hardwood) 96 × 6.25 × 0.75, $9/bf, 2 available; c (hardwood) 96 × 5 × 0.75, $9/bf, 3 available
- **Expected:** everything is made. Checks: all made; no board used beyond quantity; top strips sum >=22.5 with &lt;=4 joints.
- **Catches:** Realistic hardwood job
- **Why:** Invariants.
- **Status:** outcome matches. Source: S-321.

### SC-462: Nightstand pair in walnut 4/4 priced by bf

- **Pieces:** 2 × top 18 × 16 × 1; 4 × side 22 × 14 × 1; 2 × shelf 15 × 13 × 1
- **Stock:** w6 (hardwood) 96 × 6 × 1, $11/bf; w8 (hardwood) 96 × 8 × 1, $12/bf
- **Expected:** everything is made. Checks: all 8 made; cost equals sum of whole boards by bf.
- **Catches:** Doubles pieces, hardwood
- **Why:** Invariants.
- **Status:** outcome matches. Source: S-322.

### SC-463: Loft bed in 2x lumber with exact shop inventory

- **Pieces:** 4 × post 65 × 3 × 1.5, no glue; 4 × rail 77 × 5 × 1.5, no glue; 13 × slat 40 × 3 × 1.5, no glue
- **Stock:** 2x4 8ft (dimensional) 96 × 3.5 × 1.5, $4, 5 owned; 2x6 8ft (dimensional) 96 × 5.5 × 1.5, $6.5
- **Expected:** everything is made, $50, 15 boards. Checks: rails on 2x6 (cut 5.5); owned 2x4 free; 13 slats placed.
- **Catches:** Inventory plus purchase
- **Why:** Rails 77.5x5.5: one per 2x6, $26. Posts 65.5: one per 2x4 (4). Slats 40.5: two per 2x4 (7). 11 2x4, 5 owned, 6 bought $24. Rail offcuts (18.4) and post offcuts (30.4) are too short for slats.
- **At other cut margins:** 0 → $50; 0.25 → $50; 1 → 4 of 21 not made, $71.5.
- **Status:** cost confirmed. Source: S-323.

### SC-464: Planter boxes from cedar fence boards

- **Pieces:** 12 × side 24 × 5 × 0.625, no glue; 12 × end 10 × 5 × 0.625, no glue
- **Stock:** cedar picket (dimensional) 72 × 5.5 × 0.625, $3.5
- **Expected:** everything is made, $21, 6 boards. Checks: all 24; 6 pickets $21.
- **Catches:** Thin actual stock 5/8
- **Why:** Cut 24.5 and 10.5, width 5.5. Total 420 plus kerfs needs at least 6 pickets of 72 (5 = 360). Per picket: 2x24.5+2x10.5+3x.125=70.375. 6 pickets.
- **At other cut margins:** 0 → $21; 0.25 → $21; 1 → nothing can be made.
- **Status:** cost confirmed. Source: S-324.

### SC-465: Shop owner stocks every thickness

- **Pieces:** 1 × top 30 × 11 × 0.75; 4 × leg 28 × 2 × 2, no glue; 4 × drawer side 18 × 4 × 0.5, no glue; 2 × drawer bottom 18 × 14 × 0.25, no glue
- **Stock:** 4/4 maple (hardwood) 96 × 7 × 1, $7/bf; 3/4 maple (hardwood) 96 × 7 × 0.75, $7/bf; 8/4 maple (hardwood) 96 × 6 × 2, $8/bf; 1/2 maple (hardwood) 96 × 6 × 0.5, $7/bf; 0.25 ply 4x8 (sheet) 96 × 48 × 0.25, $25; 0.75 ply 4x8 (sheet) 96 × 48 × 0.75, $45
- **Expected:** everything is made. Checks: each piece on stock of its exact thickness; no 1 inch stock used; all made.
- **Catches:** Wrong row picked among many near-identical
- **Why:** Invariant.
- **Status:** outcome matches. Source: S-332.

## Other

### SC-466: Stock order reversed gives the same cost

- **Pieces:** 4 × Stile 27.25 × 5 × 0.75; 2 × Rail 39.5 × 5 × 0.75
- **Stock:** 1x6 10ft (dimensional) 120 × 5.5 × 0.75, $11; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: same cost when pieces or stock are listed in the other order.
- **Catches:** Result depending on input order
- **Why:** Two 8ft as 40+27.75+27.75. 191 total needs 2 boards, and 8+8 is the cheapest pair.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $24.
- **Status:** cost confirmed. Source: F-175, O-220.

### SC-467: Useless expensive stock changes nothing

- **Pieces:** 1 × Panel 45 × 14 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8; Exotic 3.25 (dimensional) 96 × 3.25 × 0.75, $500; Exotic 4 (dimensional) 96 × 4 × 0.75, $500; Exotic 4.5 (dimensional) 96 × 4.5 × 0.75, $500; Exotic 5 (dimensional) 96 × 5 × 0.75, $500; Exotic 6 (dimensional) 96 × 6 × 0.75, $500; Exotic 6.25 (dimensional) 96 × 6.25 × 0.75, $500; Exotic 7 (dimensional) 96 × 7 × 0.75, $500; Exotic 8 (dimensional) 96 × 8 × 0.75, $500; Exotic 9 (dimensional) 96 × 9 × 0.75, $500; Exotic 10 (dimensional) 96 × 10 × 0.75, $500; Exotic 11 (dimensional) 96 × 11 × 0.75, $500; Exotic 12 (dimensional) 96 × 12 × 0.75, $500; Exotic 13 (dimensional) 96 × 13 × 0.75, $500
- **Expected:** everything is made, $16, 2 boards. Checks: only 1x6 boards bought.
- **Catches:** Extra stock rows pushing out the good plan
- **Why:** Same as without the exotic rows: 3 strips, 2 boards, 16.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: F-176.

### SC-468: Board priced at 0 but not owned

- **Pieces:** 1 × Shelf 90 × 5 × 0.75
- **Stock:** Free pickup (dimensional) 96 × 5.5 × 0.75, $0; 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $0, 1 board. Checks: Free pickup is on the list to get; not marked as owned.
- **Catches:** Calling a free board already owned
- **Why:** 0 is the lowest price; onHand is 0.
- **At other cut margins:** 0 → $0; 0.25 → $0; 1 → $0.
- **Status:** cost confirmed. Source: F-177, S-013, O-229, H-088, S-123.

### SC-469: Board length shorter than its width

- **Pieces:** 1 × Cleat 10 × 20 × 0.75, no glue, grain locked
- **Stock:** Offcut (dimensional) 12 × 24 × 0.75, $3
- **Expected:** everything is made, $3, 1 board. Checks: Cleat is not rotated.
- **Catches:** Swapping stock dimensions
- **Why:** 10.5 along 12, 20.5 across 24.
- **At other cut margins:** 0 → $3; 0.25 → $3; 1 → $3.
- **Status:** cost confirmed. Source: F-178, S-286.

### SC-470: Solid boards and glue strips in one plan: counts must agree

- **Pieces:** 1 × Top 60 × 9 × 0.75; 2 × Rail 30 × 5 × 0.75
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: boards drawn equal boards bought; sum of prices equals the total; 2 Rail and 2 Top strips are on the drawings.
- **Catches:** Shopping list, board drawings and totals disagreeing
- **Why:** Each board: 60.5 strip + 30.5 rail = 91.125. Two 60.5 strips need 2 boards.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $24.
- **Status:** cost confirmed. Source: F-179.

### SC-471: Leftover never lowers the cost

- **Pieces:** 1 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6x4 (dimensional) 48 × 5.5 × 0.75, $6; 1x6x16 (dimensional) 192 × 5.5 × 0.75, $6.5
- **Expected:** everything is made, $6, 1 board. Checks: 48 in board used.
- **Catches:** Crediting the offcut
- **Why:** 6 &lt; 6.5, whatever the leftover is worth.
- **At other cut margins:** 0 → $6; 0.25 → $6; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-230.

### SC-472: Extra boards that add nothing

- **Pieces:** 2 × Shelf 24 × 5 × 0.75, no glue
- **Stock:** 1x6x6 (dimensional) 72 × 5.5 × 0.75, $8; 1x6 30in (dimensional) 30 × 5.5 × 0.75, $0.5, 1 owned
- **Expected:** everything is made, $0.5, 2 boards. Checks: every listed board has at least one cut.
- **Catches:** Unused boards in the shopping list
- **Why:** Owned 30 in board holds one, a second at 0.50 holds the other. Less than 0.50 means only the owned board, which holds one.
- **At other cut margins:** 0 → $0.5; 0.25 → $0.5; 1 → nothing can be made.
- **Status:** cost confirmed. Source: O-231.

### SC-473: Mixed job: glue, sheet, hardwood and owned at once

- **Pieces:** 1 × Panel 24 × 10.5 × 0.75; 1 × Base 40 × 40 × 0.5, no glue; 1 × Knob rail 24 × 5 × 1, no glue
- **Stock:** 1x6 30in (dimensional) 30 × 5.5 × 0.75, $4, 1 owned; Half ply (sheet) 48 × 48 × 0.5, $25; Oak (hardwood) 30 × 6 × 1, $8/bf
- **Expected:** everything is made, $39, 4 boards. Checks: 1x6: one owned, one bought (4); sheet 25; oak 10.
- **Catches:** Cost parts added up wrongly
- **Why:** Thickness splits it into three jobs: 4, 25 and 1.25 bf x 8=10.
- **If joints use up wood:** $43.00 instead.
- **At other cut margins:** 0 → $39; 0.25 → $39; 1 → $43.
- **Status:** cost confirmed. Source: O-232.

### SC-474: Layout stays in bounds when small parts overflow onto a fourth board

- **Pieces:** 3 × a 50 × 5 × 0.75, no glue; 3 × b 40 × 5 × 0.75, no glue; 10 × c 3 × 3 × 0.75, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $32, 4 boards. Checks: 4 boards; all inside bounds.
- **Catches:** Layout coordinates off-board
- **Why:** Three boards with a+b leave 4.75 each: room for one c (3.5) per board, no side-by-side (5.5 width takes 1). 7 c left -> 4th board.
- **At other cut margins:** 0 → $32; 0.25 → $32; 1 → 6 of 16 not made, $8.
- **Status:** cost confirmed. Source: S-259.

### SC-475: Offcut from glue strips reused for small parts

- **Pieces:** 1 × top 40 × 10 × 0.75; 4 × cleat 10 × 3 × 0.75, no glue
- **Stock:** 1x6 8ft (dimensional) 96 × 5.5 × 0.75, $8
- **Expected:** everything is made, $16, 2 boards. Checks: 2 boards.
- **Catches:** Glue boards not reused
- **Why:** strips 40.5x2+.125=81.125; remaining 14.75 x5.5: one cleat 10.5 x 3.5 only.
- **At other cut margins:** 0 → $16; 0.25 → $16; 1 → $16.
- **Status:** cost confirmed. Source: S-260.
