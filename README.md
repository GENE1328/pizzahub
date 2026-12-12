# Pizza Hub Boroko

A lightweight multi-page static restaurant website for Pizza Hub, Okari Street, Boroko, Port Moresby, Papua New Guinea.

## Local preview

The project has no build step or package dependencies. Serve the project root with any static server, for example:

```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

Then open the local preview and check `/`, `/menu.html`, `/about.html`, and `/location.html`.

## Cloudflare Pages deployment

Create a Cloudflare Pages project and connect this repository (or upload the project directory). Use `bash build.sh` as the build command and `dist` as the output directory. The build is dependency-free and copies all HTML, CSS, JavaScript, JSON, XML, TXT, favicon, and image assets into the publish directory.

## TV menu boards

Walking into the shop on the home page ends at a counter, then the camera looks up at five TV menu boards. The boards are built from `assets/js/menu-data.js`. To add food, open that file and add lines such as `{ name: 'Cheese Pizza', price: 'K35' }` inside a category's `items` list. Each category is one TV, and a TV flips to a new page when it has more than 5 items. The comments at the top of the file explain photos, notes and adding a new TV.

## Content notes

The menu intentionally remains category-level until Pizza Hub provides a confirmed itemised menu and pricing. Food imagery uses the supplied Pizza Hub photos. Fonts (Fraunces, Manrope) are self-hosted in `assets/fonts`.

Verified contact destinations included in the site:

- Address: Okari Street, Boroko, Port Moresby, Papua New Guinea.
- Facebook: https://www.facebook.com/61595371568100/
- Map search: Google Maps search for the verified address.
