# Pizza Hub Boroko

A lightweight multi-page static restaurant website for Pizza Hub, Okari Street, Boroko, Port Moresby, Papua New Guinea.

## Local preview

The project has no build step or package dependencies. Serve the project root with any static server, for example:

```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

Then open the local preview and check `/`, `/menu.html`, `/about.html`, and `/location.html`.

## Cloudflare Pages deployment

Create a Cloudflare Pages project and connect this repository (or upload the project directory). Use the project root as the build output directory. There is no build command; all HTML, CSS, JavaScript, JSON, XML, TXT, and asset files are already production-ready.

If Cloudflare Pages asks for a build command, use `exit 0` and set the output directory to `/` or the repository root.

## Content notes

The menu intentionally remains category-level until Pizza Hub provides a confirmed itemised menu and pricing. Food imagery is illustrative neutral photography; replace the image paths in the page markup with Pizza Hub's own photos when available.

Verified contact destinations included in the site:

- Address: Okari Street, Boroko, Port Moresby, Papua New Guinea.
- Facebook: https://www.facebook.com/61595371568100/
- Map search: Google Maps search for the verified address.
