# Bugs found by the scenarios

Of 512 scenarios, 242 came back correct, 155 are incorrect, and 115 have the right plan but wrong display or options. They fall into 12 groups, one Trello card each. A scenario can be in more than one group. Every answer is in [results.md](results.md).

Causes were checked by changing one rule at a time in a private copy of the solver and seeing which change gave the expected answer. For leftover glue strips and missed layouts no small change fixes them, so those were told apart with the independent search.

Nothing has been fixed yet.

## CW18 When one piece cannot be made, the whole job is refused

Group `no-partial-plan` · [Trello card](https://trello.com/c/HKLYfizg)

### Problem
If a single piece is too big, has no matching stock, or the boards run out, the site makes nothing. It shows $0.00 and lists every piece as "Could not fit", including the ones it could cut.

Found in **17** of 512 scenarios. In 14 of them it is the only bug.

### Cause
Every piece is a hard requirement in the solver (`solveILP` in `js/ilp-optimizer.js`), so one impossible piece makes the whole problem unsolvable.

### Scope
Make as many pieces as possible, then find the lowest cost for those. List only the pieces that really could not be made.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-301 One impossible piece must not block the others | $8, 1 board, part of the job | $0, 0 boards, 2 not made |
| SC-302 Wrong-thickness piece beside a good one | $8, 1 board, part of the job | $0, 0 boards, 2 not made |
| SC-263 Too few boards for all pieces | $24, 3 boards, part of the job | $0, 0 boards, 5 not made |
| SC-278 Huge piece quantity against five boards | $40, 5 boards, part of the job | $0, 0 boards, 1000000 not made |
| SC-459 Deck boards match the stock width, joists do not | $132, 12 boards, part of the job | $0, 0 boards, 17 not made |

All scenarios: SC-145, SC-194, SC-258, SC-263, SC-266, SC-270, SC-271, SC-278, SC-281, SC-288, SC-301, SC-302, SC-306, SC-368, SC-459, SC-502, SC-503

Also seen in 47 runs at other cut margins (0, 0.25, 1).

## CW19 The last cut on a board is charged for saw width it does not use

Group `kerf-at-end` · [Trello card](https://trello.com/c/04v3elGI)

### Problem
Pieces that exactly fill a board are rejected, so the site buys an extra board or says the job cannot be done. Example: two pieces and one cut that add up to exactly 96" do not fit a 96" board.

Found in **33** of 512 scenarios. In 16 of them it is the only bug.

### Cause
Each piece length includes one kerf (`piece.length + cutMargin + kerfWidth`, `js/ilp-optimizer.js:123` and `:141`), but the board length does not get one back. N pieces are charged N kerfs instead of N-1.

### Scope
Charge kerf only between pieces. Widths are already handled this way.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-058 Two pieces and one kerf fill the board exactly | $8, 1 board | $16, 2 boards |
| SC-041 Four quarters exact | $5.5, 1 board | $11, 2 boards |
| SC-052 3x3 grid of squares exact with kerf | $10, 1 board | $20, 2 boards |
| SC-077 Full sheet as a part with zero cut margin | $45, 1 board | $0, 0 boards, 1 not made |
| SC-228 Sheet part of 47.5 uses the full width | $50, 1 board | $0, 0 boards, 1 not made |
| SC-495 Hardwood board matched exactly with the margin | $13.5, 1 board | $16.88, 1 board |

All scenarios: SC-015, SC-037, SC-039, SC-041, SC-042, SC-052, SC-057, SC-058, SC-064, SC-067, SC-075, SC-077, SC-078, SC-079, SC-080, SC-083, SC-228, SC-338, SC-349, SC-352, SC-354, SC-357, SC-358, SC-443, SC-457, SC-458, SC-482, SC-485, SC-495, SC-497, SC-499, SC-506, SC-507

Also seen in 17 runs at other cut margins (0, 0.25, 1).

## CW20 A part the same size as the board still gets the cut margin added

Group `board-size` · [Trello card](https://trello.com/c/SGJ7jeor)

### Problem
A 3.5" wide part is not cut from a 1x4. The site buys a wider board or says it cannot be done. The same happens with full-length parts and full sheets.

Found in **12** of 512 scenarios. In 7 of them it is the only bug.

### Cause
The cut margin is always added to both length and width (`js/ilp-optimizer.js:122-123` and `:140-141`).

### Scope
Skip the margin in a dimension that equals the board's own size. Judge length and width separately. Glued panels always keep the margin. A 3.25" part still needs the margin, so it does not fit a 1x4 at 0.5".

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-014 A 3.5 wide part comes from a 1x4 as it is | $5.5, 1 board | $8, 1 board |
| SC-454 Frame rails as wide as a 1x2 come from one 1x2 | $3, 1 board | $5.5, 1 board |
| SC-078 A full sheet as a part uses the sheet as it is | $45, 1 board | $0, 0 boards, 1 not made |
| SC-480 A turned part as long as the board is wide | $5.5, 1 board | $0, 0 boards, 1 not made |
| SC-457 Fence pickets and rails at full board size | $344, 46 boards | $0, 0 boards, 46 not made |
| SC-477 A full-width part still needs the margin in length | $11, 2 boards | $0, 0 boards, 2 not made |

All scenarios: SC-014, SC-015, SC-078, SC-436, SC-449, SC-450, SC-454, SC-457, SC-459, SC-477, SC-480, SC-493

Also seen in 17 runs at other cut margins (0, 0.25, 1).

## CW21 Glued panels lose width at every joint

Group `glue-joint-kerf` · [Trello card](https://trello.com/c/ONj0A5jf)

### Problem
Two 5.5" strips are counted as 10.875" wide instead of 11". Panels that just fit get an extra strip, a wider board, or are refused.

Found in **35** of 512 scenarios. In 21 of them it is the only bug.

### Cause
`enumerateGlueRecipes` subtracts one kerf per joint from the glued width (`js/ilp-optimizer.js:50`). Gluing removes no wood.

### Scope
Use the full sum of the strip widths. Rule used: a glue joint uses no wood.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-071 Cut margin is added once per glued panel, not per strip | $8, 2 boards | $12, 3 boards |
| SC-113 Whole panel from one long board | $8, 1 board | $16, 2 boards |
| SC-112 Five strips, exactly the joint limit | $15, 5 boards | $0, 0 boards, 1 not made |
| SC-135 Two wood species in one panel | $17.75, 2 boards | $0, 0 boards, 1 not made |
| SC-191 Strip exactly min width | $7, 2 boards | $18, 1 board |
| SC-290 Three owned narrow boards cost nothing | $0, 3 boards | $2, 1 board · $2, 4 boards |
| SC-419 Fifty panels at full strip width | $272, 34 boards | $400, 50 boards |

All scenarios: SC-071, SC-075, SC-076, SC-112, SC-113, SC-116, SC-117, SC-132, SC-133, SC-134, SC-135, SC-141, SC-142, SC-163, SC-188, SC-191, SC-193, SC-206, SC-210, SC-270, SC-290, SC-317, SC-327, SC-337, SC-338, SC-351, SC-359, SC-419, SC-440, SC-441, SC-444, SC-446, SC-449, SC-473, SC-488

Also seen in 53 runs at other cut margins (0, 0.25, 1).

## CW22 Leftover wood is never used as a glue strip

Group `glue-offcuts` · [Trello card](https://trello.com/c/1zuDPxHR)

### Problem
After a board is cut, its leftover side strip or end could complete another panel. The site ignores it and buys another board.

Found in **24** of 512 scenarios. In 15 of them it is the only bug.

### Cause
Glue strips are only tried at the full width of a stock board. Strips cut narrower, or taken from an offcut, are never considered.

### Scope
Allow strips of any width from the minimum strip width up, including strips ripped from offcuts.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-124 Two 60 inch wide tops from one sheet | $45, 1 board | $90, 2 boards |
| SC-109 Three panels from four boards with chained offcuts | $20, 4 boards | $30, 6 boards |
| SC-125 Third piece glued from two offcuts | $19, 2 boards | $28.5, 3 boards |
| SC-108 Two panels share the third board exactly | $15, 3 boards | $20, 4 boards |
| SC-127 Offcut of a direct board completes another panel | $23, 2 boards | $30, 2 boards |
| SC-138 End offcut and side offcut in one panel | $19, 2 boards | $0, 0 boards, 3 not made |
| SC-123 Two panels share one ripped board | $36, 3 boards | $48, 4 boards |

All scenarios: SC-108, SC-109, SC-110, SC-123, SC-124, SC-125, SC-126, SC-127, SC-128, SC-136, SC-138, SC-154, SC-155, SC-168, SC-169, SC-184, SC-316, SC-319, SC-329, SC-335, SC-448, SC-461, SC-462, SC-508

Also seen in 88 runs at other cut margins (0, 0.25, 1). Many of those have more than one cause, so this is the least certain count.

## CW23 Cheaper layouts are never tried

Group `missed-layouts` · [Trello card](https://trello.com/c/QdvbBC19)

### Problem
Some mixes that fit on one board are not found, so the site buys up to twice the wood.

Found in **12** of 512 scenarios. In 2 of them it is the only bug.

### Cause
`generatePatterns` builds layouts with at most two different column widths, always packs in a fixed sort order, and stops near 200 layouts per board. `enumerateGlueRecipes` keeps only the first 32 glue combinations, sorted by strip count and not by price, so a cheap one can be dropped (SC-179, SC-467).

### Scope
Try mixes of three or more widths and lengths, and do not drop glue combinations without looking at their price.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-021 Three different full-length widths side by side on one sheet | $45, 1 board | $90, 2 boards |
| SC-019 The same 40+28+28 mix inside one ripped wide board | $18, 1 board | $36, 2 boards |
| SC-020 Six different lengths that longest-first cannot pack in two boards | $16, 2 boards | $24, 3 boards |
| SC-418 Many sheets, each holding a mixed set | $450, 10 boards | $540, 12 boards |
| SC-179 Cheapest recipe hidden behind many two-board recipes | $8, 4 boards | $29, 2 boards |
| SC-467 Useless expensive stock changes nothing | $16, 2 boards | $500, 1 board · $500, 1 board |

All scenarios: SC-019, SC-020, SC-021, SC-022, SC-023, SC-025, SC-179, SC-347, SC-417, SC-418, SC-425, SC-467

Also seen in 25 runs at other cut margins (0, 0.25, 1).

## CW24 Stock with similar names is treated as one board

Group `name-mixups` · [Trello card](https://trello.com/c/e5oQKd5p)

### Problem
Two boards with the same name but different sizes share one stock limit, so the job is refused even with enough wood. Names that differ only in punctuation collide too, and so do Persian names of equal length. The shopping list also merges them into one line (SC-366 shows "2× Pine" for two different boards).

Found in **6** of 512 scenarios. In 5 of them it is the only bug.

### Cause
Limits are keyed by board name with every non-English character replaced by `_` (`js/ilp-optimizer.js:466-472`). Purchases are keyed by name and price (`:512`).

### Scope
Key both by the stock id. Show the size on each shopping line.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-363 Same name, two lengths, separate limits | $28, 5 boards | $0, 0 boards, 5 not made |
| SC-364 Names that differ only in punctuation | $29, 4 boards | $0, 0 boards, 4 not made |
| SC-365 Two Persian names of equal length | $23, 3 boards | $0, 0 boards, 3 not made |
| SC-372 Same name, both owned, different lengths | $0, 3 boards | $0, 0 boards, 3 not made |
| SC-366 Same name and price, different sizes | $16, 2 boards | $16, 2 boards |

All scenarios: SC-145, SC-363, SC-364, SC-365, SC-366, SC-372

Also seen in 12 runs at other cut margins (0, 0.25, 1).

## CW25 The options offered are wrong or missing

Group `option-list` · [Trello card](https://trello.com/c/8XAmKlHd)

### Problem
Three problems: "Fewer boards" can use more boards than the cheapest plan at the same price (SC-287 uses 10 boards where 1 is enough). A real alternative is not offered, such as one board for $1 more (SC-308, SC-314) or a no-glue plan (SC-309). And the cheapest plan glues a part even when a solid plan costs the same.

Found in **33** of 512 scenarios. In 13 of them it is the only bug.

### Cause
"Fewer boards" gives a small bonus for each item packed, which rewards more items and so more boards. It is also only a tiebreak, so it never finds a dearer plan with fewer boards. The no-glue option is lost when a solid part has the same size as a glue strip. Nothing prefers solid over glued at equal cost.

### Scope
Make "Fewer boards" count boards. Keep the no-glue option whenever one exists. At equal cost prefer fewer boards, then no glue. That last rule is my assumption, not something you decided.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-287 Free boards do not lead to extra pieces | exactly 1 Panel assigned; 1 board used, not more | Optimal: $0, 1 board, glued · Fewer boards: $0, 10 boards, glued |
| SC-308 Cheapest uses three boards, one board costs a dollar more | first option 9 with 3 boards; another option 10 with 1 board | Optimal: $9, 3 boards, no glue |
| SC-314 All three options differ | cheapest: 16 with 4 boards; fewer boards: 20 with 1 board; no glue-ups: 30 with 2 boards | Optimal: $16, 4 boards, glued · No glue-ups: $30, 2 boards, no glue |
| SC-309 No-glue option when a rail has the size of a glue strip | cheapest 16 with the panel glued; a no-glue option at 18 with one 1x12; Rail is never shown as a glue strip | Optimal: $16, 2 boards, glued |
| SC-322 Equal cost, glue or solid | first option is the solid 1x12 | Optimal: $18, 1 board, glued |
| SC-290 Three owned narrow boards cost nothing | three owned strips; a fewer-boards option with one 1x12 at 2 may be offered | Optimal: $2, 1 board, no glue · Fewer boards: $2, 4 boards, glued |

All scenarios: SC-003, SC-017, SC-064, SC-070, SC-127, SC-139, SC-141, SC-148, SC-153, SC-167, SC-184, SC-185, SC-215, SC-242, SC-284, SC-287, SC-290, SC-291, SC-295, SC-296, SC-299, SC-308, SC-309, SC-314, SC-316, SC-317, SC-322, SC-326, SC-336, SC-345, SC-456, SC-508, SC-509

## CW26 Cutting diagrams show pieces nobody asked for

Group `extra-pieces` · [Trello card](https://trello.com/c/iGRRwKZH)

### Problem
The board drawing and the cut count include extra pieces. Ask for 1 shelf and 2 are drawn. Two different parts of the same size are all drawn with the first name: SC-367 shows "Left side" three times and never "Right side". The cost is right, but the drawing cannot be followed.

Found in **113** of 512 scenarios. In 67 of them it is the only bug.

### Cause
The solver fills each board as full as it can, up to the number asked for, and the drawing shows that full board instead of the pieces actually assigned (`formatSolution`).

### Scope
Draw and count only the pieces that were assigned, each with its own name. Show the rest as leftover.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-001 One shelf from one board, width exactly used | 1 piece drawn | 2 drawn: 2 Shelf |
| SC-367 Two parts of identical size with different names | 2 pieces drawn, one Left side and one Right side | 3 drawn: 3 Left side |
| SC-510 Blank cut margin uses the default | 4 pieces drawn | 6 drawn: 6 Rail |
| SC-052 3x3 grid of squares exact with kerf | 9 pieces drawn | 12 drawn: 12 sq |
| SC-379 Identical pieces entered as two rows | 4 pieces drawn | 6 drawn: 6 leg |
| SC-420 Forty lines that are all the same size | 40 pieces drawn | 42 drawn: 42 Part 1 |

All scenarios: SC-001, SC-017, SC-019, SC-020, SC-021, SC-022, SC-023, SC-025, SC-028, SC-039, SC-040, SC-041, SC-042, SC-044, SC-045, SC-047, SC-049, SC-050, SC-052, SC-053, SC-054, SC-063, SC-066, SC-067, SC-068, SC-069, SC-072, SC-082, SC-083, SC-087, SC-092, SC-094, SC-097, SC-100, SC-101, SC-113, SC-114, SC-116, SC-117, SC-119, SC-120, SC-124, SC-141, SC-151, SC-160, SC-165, SC-178, SC-201, SC-211, SC-220, SC-224, SC-225, SC-231, SC-238, SC-241, SC-242, SC-245, SC-249, SC-251, SC-254, SC-284, SC-287, SC-290, SC-291, SC-295, SC-296, SC-299, SC-309, SC-310, SC-313, SC-317, SC-319, SC-324, SC-325, SC-326, SC-332, SC-339, SC-340, SC-349, SC-350, SC-354, SC-367, SC-379, SC-415, SC-416, SC-417, SC-418, SC-420, SC-425, SC-428, SC-430, SC-435, SC-438, SC-445, SC-448, SC-449, SC-452, SC-456, SC-460, SC-462, SC-463, SC-465, SC-467, SC-474, SC-475, SC-482, SC-483, SC-484, SC-487, SC-497, SC-498, SC-504, SC-510

## CW27 Hardwood lines show the price per board-foot as the price of the board

Group `hardwood-price` · [Trello card](https://trello.com/c/me7j564y)

### Problem
For hardwood the total is right, but the shopping list and diagram show the board-foot price. The difference is added as a "Rounding adjustment" line. SC-196 shows $8.00 for an oak board plus $24.00 "Rounding adjustment", total $32.00.

Found in **31** of 512 scenarios. In 20 of them it is the only bug.

### Cause
The list multiplies `stock.price` by the count (`renderResults` in `js/ui.js`) and the diagram prints `stock.price` (`js/diagram.js`). Hardwood needs price × board-feet, which `js/cost.js` already works out.

### Scope
Use the real board cost in both places and remove the "Rounding adjustment" line.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-196 Hardwood is charged by the board-foot | every line shows the real board price | 1× Oak 4/4 $8.00 Rounding adjustment $24.00 Total $32.00 |
| SC-198 Fractional board-feet on three boards | every line shows the real board price | 3× Cherry $22.05 Rounding adjustment $0.26 Total $22.31 |
| SC-213 Fractional price times fraction | every line shows the real board price | 7× ash $41.93 Rounding adjustment $13.98 Total $55.91 |
| SC-473 Mixed job: glue, sheet, hardwood and owned at once | every line shows the real board price | 1× 1x6 30in ★ $0.00 2× 1x6 30in $8.00 1× Half ply $25.00 1× Oak $8.00 Rounding adjustment $2.00 Total $43.00 |

All scenarios: SC-196, SC-197, SC-198, SC-200, SC-201, SC-202, SC-203, SC-204, SC-205, SC-206, SC-207, SC-208, SC-209, SC-210, SC-211, SC-212, SC-213, SC-214, SC-215, SC-216, SC-217, SC-286, SC-437, SC-444, SC-453, SC-461, SC-462, SC-465, SC-473, SC-495, SC-496

## CW28 Bad input is misread or accepted without a warning

Group `bad-input` · [Trello card](https://trello.com/c/XoE0AEim)

### Problem
Some typed or pasted values silently turn into other numbers: "3 1/2" becomes 312, "12,5" becomes 125, "1/4" cut margin becomes 14, 2.7 pieces becomes 2. Zero and negative sizes, quantities and settings are accepted and give a plan. Rows with a missing size are skipped without a word. Pasting a first row with a blank name shifts every column by one.

Found in **21** of 512 scenarios. In 21 of them it is the only bug.

### Cause
Number fields drop characters they do not accept, and nothing checks the values before calculating. The paste code trims the leading tab (`parsePastedPieces`, `js/ui.js:461`).

### Scope
Refuse values that are not valid numbers in range and mark the field. Never change a number silently. Name any row that was skipped. Keep blank first columns when pasting.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-397 Fraction typed as text | refused with a message | $0, 0 boards, 1 not made |
| SC-404 Decimal comma from a locale is read as a whole number | refused with a message | $0, 0 boards, 1 not made |
| SC-511 Cut margin typed as a fraction | refused with a message | $0, 0 boards, 1 not made |
| SC-402 Blank width cell in one of three piece rows | refused with a message | $28, 1 board |
| SC-380 Negative piece length | refused with a message | $8, 1 board |
| SC-407 Piece quantity typed as zero | refused with a message | $8, 1 board |
| SC-389 Zero-width stock | refused with a message | $0, 0 boards, 1 not made |
| SC-377 Empty and non-English names | $8, 1 board | $0, 0 boards, 2 not made |

All scenarios: SC-342, SC-369, SC-377, SC-380, SC-381, SC-387, SC-388, SC-389, SC-393, SC-394, SC-397, SC-399, SC-401, SC-402, SC-403, SC-404, SC-406, SC-407, SC-408, SC-409, SC-511

Also seen in 5 runs at other cut margins (0, 0.25, 1).

## CW29 Large jobs freeze the page

Group `too-slow` · [Trello card](https://trello.com/c/SLbmZvJS)

### Problem
30 panels of different widths, or 25 stock rows, give no answer within 60 seconds, and the page is frozen meanwhile. Two smaller jobs took 27 and 39 seconds.

Found in **5** of 512 scenarios. In 3 of them it is the only bug.

### Cause
In SC-417, SC-427 and SC-430 the time goes into the exact solve (`solveILP`). One solve took 5, 74 and 23 seconds when timed outside the page, and each job runs up to three. It runs on the page itself with no time limit. SC-396 freezes earlier, because a billion pieces are expanded one by one. SC-426 was not timed to the end.

### Scope
Stop after a few seconds with the best plan found, run it off the main page so the screen keeps working, and refuse absurd quantities with a message.

### Test cases
| Scenario | Expected | Website returned |
|---|---|---|
| SC-426 30 glued panels of differing widths | see checks | No answer after 60 s |
| SC-427 Big inventory of 25 stock rows | see checks | No answer after 60 s |
| SC-430 Tiny pieces counted with kerf in both directions | $16, 2 boards | $16, 2 boards |
| SC-417 Twenty different parts on sheets and boards | $167 or less | $212, 6 boards |
| SC-396 Quantity beyond reason | refused with a message | No answer after 60 s |

All scenarios: SC-396, SC-417, SC-426, SC-427, SC-430
