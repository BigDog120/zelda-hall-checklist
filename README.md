# Hall of Fallen Foes — Pocket Journal

A phone-friendly Ocarina of Time checklist with all 84 statues in the six Hall sections, real enemy reference images, large checkboxes, per-section progress, search, missing/found filters, and three separate boss gauntlets.

Progress is stored in `localStorage` in the current browser. It is not synced to GitHub or another device. Journal tools can export a JSON backup and merge a backup into the current journal. The site can be added to a phone's home screen and works offline after its application files and images have been cached successfully.

## Run locally

No dependencies or build step are required.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/ in a browser. Tests require Node.js 20 or later: `npm test`.

## Publish with GitHub Pages

1. Create a public repository named `zelda-hall-checklist` under your GitHub account.
2. Push these files to `main`.
3. Under **Settings → Pages**, select **Deploy from a branch**, then **main / (root)** and save.
4. Use the URL GitHub supplies. The expected project URL for BigDog120 is `https://bigdog120.github.io/zelda-hall-checklist/`.

Relative paths, manifest scope, and service-worker scope support GitHub Pages project subdirectories. There are no analytics, accounts, API keys, paid services, or backend requirements.

## Update

Edit `data.js` to update the checklist; keep enemy IDs stable to preserve saved progress. When changing cached site files, bump the cache version in `sw.js`. Update `precache.json` when adding or removing offline assets.

## Image credits and guide sources

Enemy models and game screenshots are Nintendo artwork, provided as a noncommercial fan reference through [Zelda Wiki](https://zeldawiki.wiki/). Per-image source URLs and editions are in `image-credits.json`; each image detail view links to its source file. Remake images are used where available, with explicitly labeled Ocarina of Time 3D and original-game reference models otherwise. The large Green Bubble and False Door entries identify separate statues even where their reference image is shared. This project is unaffiliated with Nintendo.

Statue grouping and order: [Hall of Fallen Foes — Zelda Wiki](https://zeldawiki.wiki/wiki/Hall_of_Fallen_Foes). Total and variants were cross-checked with [Hyrule Atlas](https://hyruleatlas.com/ocarina-of-time-switch-2/hall-of-fallen-foes/).
