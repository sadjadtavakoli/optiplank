# OptiPlank

Lumber purchase optimizer. Takes your project's bill of materials and available stock, then tells you what to buy and how to cut it to minimize total cost.

## How It Works

1. Enter the pieces you need (dimensions, quantity, whether they can be glued)
2. Enter available stock (or load presets for common lumber sizes)
3. Click **Optimize**
4. Get solutions ranked by price, each showing a purchase list and cut assignments

## Features

- **2D guillotine cutting** — boards can be ripped and crosscut
- **Edge glue-up support** — combines narrower boards to make wider panels
- **Multiple stock types** — dimensional lumber, hardwood (board-foot pricing), sheet goods
- **ILP solver** — integer linear programming for provably optimal results
- **Visual cut diagrams** — SVG per-board layouts with hover highlighting
- **Label scanner** — snap a lumber-yard tag to pre-fill a stock row (Tesseract OCR)
- **Local-first storage** — projects, stock lists, and settings save to `localStorage` the moment you click Save. The app works with no server and no sign-in, right in your browser.
- **Optional cloud sync** — sign in with Google to mirror your data to Firestore. On sign-in, local and cloud reconcile bidirectionally (local wins on name conflicts). Writes land locally first and mirror to the cloud best-effort.
- **Rotation + mixed-width glue-ups** — the ILP considers rotated placement for non-grain-sensitive pieces and enumerates glue-up recipes across available stock widths.
- **Inventory (on-hand)** — mark boards you already own; the solver treats the first N as free.

## Usage

Serve with any HTTP server (ES modules require it):

```bash
cd optiplank
python3 -m http.server 8070
# Open http://localhost:8070
```

## Settings

- **Kerf width** — blade waste per cut (default 0.125")
- **Min glue strip width** — narrowest strip allowed in a glue-up (default 2")
- **Max glue joints** — maximum joints per glued panel (default 4)
- **Cut margin** — extra length and width added to every piece, so it can be trimmed or sanded to final size (default 0.5")

Set the cut margin to 0 to cut pieces at exactly the size you type.

## Running Tests

```bash
npm test
```

(Equivalent to `node --test tests/*.js`.)

## Tech Stack

Vanilla HTML + CSS + JS. No framework, no build step. Uses [javascript-lp-solver](https://github.com/nickmccurdy/javascript-lp-solver) for the ILP engine, [Firebase](https://firebase.google.com/) for optional cloud save, and [Tesseract.js](https://tesseract.projectnaptha.com/) for the label scanner.

## Cloudflare staging

The `optiplank-staging` Worker serves only the generated static assets in `dist/` and is deployed from the `main` branch using Cloudflare Workers Builds.

Staging URL: https://optiplank-staging.sadjadtavakoli.workers.dev

- Build command: `npm test && npm run build`
- Deploy command: `npm run deploy:staging`
- Root directory: repository root

For a manual deployment with Wrangler installed via npm on demand:

```bash
npm ci
npm test
npm run build
npm run deploy:staging
```

The staging site uses the existing Firebase project for Google sign-in and cloud sync, so the exact staging hostname must be listed in Firebase Authentication's authorized domains. This is a hosting migration, not a separate test data environment. Local-only data is specific to the browser origin: use **Export All Data** on the previous GitHub Pages site and **Import Data** on the new site to transfer it, or sign in on both sites to sync saved data through Firestore.
